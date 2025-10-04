import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { UserProvider, useUser } from './contexts/UserContext';
import Registration from './pages/Registration';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useUser();
  if (!user) {
    return <Navigate to="/register" replace />;
  }
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  return (
    <>
      <Toaster position="top-right" toastOptions={{
        className: 'bg-white text-gray-900 shadow-lg rounded-lg p-4',
        success: {
          iconTheme: {
            primary: 'green',
            secondary: 'white',
          },
        },
        error: {
          iconTheme: {
            primary: 'red',
            secondary: 'white',
          },
        },
      }} />
      <Routes>
        <Route path="/register" element={<Registration />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <Admin />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </HashRouter>
  );
};

export default App;