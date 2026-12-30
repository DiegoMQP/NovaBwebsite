import { createRoot } from 'react-dom/client';
import '@fontsource-variable/exo-2/wght.css';
import '../styles/base.css';
import './editor.css';
import Editor from './Editor.jsx';

createRoot(document.getElementById('root')).render(<Editor />);
