import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AgencyDashboard } from './pages/AgencyDashboard';
import { ClientDashboard } from './pages/ClientDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Root redirects to agency dashboard */}
        <Route path="/" element={<Navigate to="/agency" replace />} />

        {/* Agency Dashboard - View all clients */}
        <Route path="/agency" element={<AgencyDashboard />} />

        {/* Client Dashboard - View specific client data */}
        <Route path="/client/:id" element={<ClientDashboard />} />

        {/* Catch all - redirect to agency */}
        <Route path="*" element={<Navigate to="/agency" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
