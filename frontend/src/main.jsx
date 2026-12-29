import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import WakeGate from "./components/WakeGate.jsx";
import './index.css'

const healthUrl = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/api/districts`;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <WakeGate name="Baadh Mitra" healthUrl={healthUrl}>
      <App />
    </WakeGate>
  </React.StrictMode>,
)
