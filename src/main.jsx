import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import TeamPortalApp from './team-portal/TeamPortalApp.jsx'

// Route gate: mounts hidden Team Portal or QR verification if requested, preserving existing public site 100%
const isPortalRoute = () => {
  const path = window.location.pathname;
  return path.startsWith('/team-portal') || path.startsWith('/verify');
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isPortalRoute() ? <TeamPortalApp /> : <App />}
  </StrictMode>,
)
