import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { restaurantConfig as config } from '../config/restaurant.config.js';
import menuData from '../config/menu.json';
import { cobertura as calcularCobertura } from '../lib/cobertura.js';
import { calcularCambio, calcularEnvio, claveLinea, detallarLineas } from '../lib/pedido.js';

const PedidoContext = createContext(null);
export const usePedido = () => useContext(PedidoContext);

const CLAVE = `pedido:${config.slug}`;
const inicial = {
  lineas: [],
  colonia: null, // elegida de la lista { id, nombre, cp }
  punto: null, // casa marcada en el mapa [lat, lng]
  datos: { nombre: '', colonia: '', direccion: '', metodoPago: config.metodosPago[0].id, pagaCon: '' },
};

function leerGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE));
    return guardado
      ? { ...inicial, ...guardado, datos: { ...inicial.datos, ...guardado.datos } }
      : inicial;
  } catch {
    return inicial;
  }
}

function reductor(estado, accion) {
  switch (accion.tipo) {
    case 'agregar': {
      const { productoId, seleccion, cantidad } = accion;
      const clave = claveLinea(productoId, seleccion);
      const existe = estado.lineas.some((l) => l.clave === clave);
      return {
        ...estado,
        lineas: existe
          ? estado.lineas.map((l) =>
              l.clave === clave ? { ...l, cantidad: l.cantidad + cantidad } : l,
            )
          : [...estado.lineas, { clave, productoId, seleccion, cantidad }],
      };
    }
    case 'cantidad':
      return {
        ...estado,
        lineas: estado.lineas
          .map((l) => (l.clave === accion.clave ? { ...l, cantidad: accion.cantidad } : l))
          .filter((l) => l.cantidad > 0),
      };
    case 'colonia':
      return {
        ...estado,
        colonia: accion.colonia,
        punto: null,
        datos: { ...estado.datos, colonia: accion.colonia.nombre },
      };
    case 'textoColonia':
      return {
        ...estado,
        colonia: null,
        punto: null,
        datos: { ...estado.datos, colonia: accion.valor },
      };
    case 'punto': {
      // Tocar el mapa también elige la colonia.
      const zona = calcularCobertura(accion.punto, null).zona;
      return {
        ...estado,
        punto: accion.punto,
        colonia: zona ? { id: zona.id, nombre: zona.nombre, cp: zona.cp } : null,
        datos: { ...estado.datos, colonia: zona?.nombre ?? '' },
      };
    }
    case 'dato':
      return { ...estado, datos: { ...estado.datos, [accion.campo]: accion.valor } };
    case 'vaciar':
      return { ...estado, lineas: [], datos: { ...estado.datos, pagaCon: '' } };
    default:
      return estado;
  }
}

export function PedidoProvider({ children }) {
  const [estado, despachar] = useReducer(reductor, undefined, leerGuardado);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      // Sin almacenamiento (modo privado): el pedido vive solo en memoria.
    }
  }, [estado]);

  const valor = useMemo(() => {
    const lineas = detallarLineas(estado.lineas, menuData);
    const subtotal = lineas.reduce((suma, l) => suma + l.importe, 0);
    const { gratisDesde } = config.envio;
    const cobertura = calcularCobertura(estado.punto, estado.colonia);
    const envio = calcularEnvio(cobertura?.zona, subtotal, gratisDesde);
    const total = subtotal + envio;
    return {
      ...estado,
      lineas,
      articulos: lineas.reduce((suma, l) => suma + l.cantidad, 0),
      subtotal,
      cobertura,
      envio,
      total,
      faltaParaGratis: Math.max(0, gratisDesde - subtotal),
      cambio:
        estado.datos.metodoPago === 'efectivo' ? calcularCambio(estado.datos.pagaCon, total) : null,
      despachar,
      carritoAbierto,
      setCarritoAbierto,
    };
  }, [estado, carritoAbierto]);

  return <PedidoContext.Provider value={valor}>{children}</PedidoContext.Provider>;
}
