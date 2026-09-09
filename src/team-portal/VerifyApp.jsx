import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicVerifyPage } from './pages/shared/PublicVerifyPage';

export default function VerifyApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/verify/:memberId" element={<PublicVerifyPage />} />
      </Routes>
    </BrowserRouter>
  );
}
