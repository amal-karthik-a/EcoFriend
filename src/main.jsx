import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { EcoProvider } from './context/EcoContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <EcoProvider>
        <App />
      </EcoProvider>
    </AuthProvider>
  </StrictMode>,
)
