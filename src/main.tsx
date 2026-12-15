import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

const contenedor = document.getElementById("root");

// Comprobación explícita en lugar de la aserción `!`:
// si el elemento no existe, el error es claro en lugar de un fallo posterior.
if (contenedor === null) {
  throw new Error('No se encontró el elemento #root en index.html');
}

createRoot(contenedor).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
