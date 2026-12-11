import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { WerkbankApp } from './WerkbankApp';

const root = document.getElementById('root');
if (!root) throw new Error('Element #root fehlt in werkbank/index.html');

createRoot(root).render(
  <StrictMode>
    <WerkbankApp />
  </StrictMode>,
);
