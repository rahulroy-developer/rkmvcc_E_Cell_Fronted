import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import TeamPortalApp from './team-portal/TeamPortalApp.jsx'

import VerifyApp from './team-portal/VerifyApp.jsx'
import { portalPath } from './team-portal/portalConfig.js';

// Route gate: mounts hidden Team Portal or QR verification if requested, preserving existing public site 100%
const isPortalRoute = () => {
  return window.location.pathname.startsWith(portalPath);
};

const isVerifyRoute = () => {
  return window.location.pathname.startsWith('/verify');
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isPortalRoute() ? <TeamPortalApp /> : isVerifyRoute() ? <VerifyApp /> : <App />}
  </StrictMode>,
)
