import { useState } from 'react';
import { PedidoProvider } from './context/PedidoContext.jsx';
import Encabezado from './components/Encabezado.jsx';
import Portada from './components/Portada.jsx';
import Menu from './components/Menu.jsx';
import Cobertura from './components/Cobertura.jsx';
import Cierre from './components/Cierre.jsx';
import ProductoModal from './components/ProductoModal.jsx';
import Carrito from './components/Carrito.jsx';

export default function App() {
  const [producto, setProducto] = useState(null);

  return (
    <PedidoProvider>
      <Encabezado />
      <main>
        <Portada />
        <Menu onElegir={setProducto} />
        <Cobertura />
      </main>
      <Cierre />
      <Carrito />
      {producto && <ProductoModal producto={producto} onCerrar={() => setProducto(null)} />}
    </PedidoProvider>
  );
}
