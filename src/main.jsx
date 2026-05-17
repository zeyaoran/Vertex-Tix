import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Toaster
  position="top-right"
  reverseOrder={false}
  toastOptions={{
    duration: 2500,
    style: {
      background: "rgba(17,17,17,0.9)",
      color: "#fff",
      border: "1px solid rgba(255,255,255,0.08)",
      backdropFilter: "blur(12px)",
      borderRadius: "18px",
      padding: "14px 18px",
      boxShadow: "0 0 30px rgba(236,72,153,0.25)",
      fontWeight: "500",
    },
  }}
/>
  </StrictMode>,
)
