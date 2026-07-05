import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import { getConfirmState, handleConfirm, handleCancel } from './utils/confirm';
import { getToastState, hideToast } from './utils/toast';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Characters from './pages/Characters';
import Profile from './pages/Profile';
import AdminRegister from './pages/AdminRegister';
import Messages from './pages/Messages';

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();
  const [confirmModal, setConfirmModal] = useState(getConfirmState());
  const [toast, setToast] = useState(getToastState());

  useEffect(() => {
    window.updateConfirmModal = setConfirmModal;
    window.updateToast = setToast;
    return () => {
      window.updateConfirmModal = null;
      window.updateToast = null;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to="/characters" replace /> : <Login />} 
        />
        <Route 
          path="/register" 
          element={isAuthenticated ? <Navigate to="/characters" replace /> : <Register />} 
        />
        <Route 
          path="/characters" 
          element={
            <ProtectedRoute>
              <Characters />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile/:userName" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/register" 
          element={
            <ProtectedRoute>
              <AdminRegister />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/messages" 
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;