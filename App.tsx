import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomeView } from './components/HomeView';
import { LoginModal } from './components/LoginModal';
import { DashboardView } from './components/DashboardView';
import { AgencyDashboard } from './components/dashboard/AgencyDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

export default function App() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogin = () => {
    setIsLoginModalOpen(true);
  };

  const handleCloseLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const handleBookDemo = () => {
    // TODO: Implement demo booking logic
    console.log('Book demo clicked');
  };

  return (
    <BrowserRouter>
      <main className="bg-charcoal min-h-screen text-white selection:bg-banana selection:text-charcoal">
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={<HomeView onLogin={handleLogin} onBookDemo={handleBookDemo} />}
          />

          {/* Protected Routes */}
          <Route
            path="/agency"
            element={
              <ProtectedRoute>
                <AgencyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/:clientId"
            element={
              <ProtectedRoute>
                <DashboardView />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Login Modal - Global */}
        <LoginModal isOpen={isLoginModalOpen} onClose={handleCloseLoginModal} />
      </main>
    </BrowserRouter>
  );
}