import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import App from './App'; 
import MembreTasksPage from './pages/MembreTasksPage';
import TeamTasksPage from './pages/TeamTasksPage';
import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function MainRouterContent() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return <div className="loading">Chargement...</div>;
  }

  return (
    <>
    <Routes>
      {/* Public home page or redirect authenticated users */}
      <Route 
        path="/" 
        element={isAuthenticated ? (
          user?.role === 'admin' ? (
            <Navigate to="/dashboard" replace />
          ) : user?.role === 'membre' ? (
            <Navigate to={`/tasks/${user?.memberId}`} replace />
          ) : (
            <Navigate to="/" replace />
          )
        ) : <HomePage /> } 
      />
      
      <Route 
        path="/login" 
        element={
          isAuthenticated ? (
            user?.role === 'admin' ? (
              <Navigate to="/dashboard" replace />
            ) : user?.role === 'membre' ? (
              <Navigate to={`/tasks/${user?.memberId}`} replace />
            ) : (
              <Navigate to="/unauthorized" replace />
            )
          ) : (
            <LoginPage />
          )
        }

      />
      
      <Route 
        path="/tasks/:membreId" 
        element={isAuthenticated ? <MembreTasksPage /> : <Navigate to="/login" replace />} 
      />
      
      <Route 
        path="/team-tasks" 
        element={isAuthenticated && user?.role === 'admin' ? <TeamTasksPage /> : <Navigate to="/login" replace />} 
      />
      
      {/* legacy /app/* -> redirect to new app path */}
      <Route path="/app/*" element={<Navigate to="/commandes" replace />} />

      {/* mount application routes at root so URLs are /page-name */}
      <Route 
        path="/*" 
        element={isAuthenticated ? <App /> : <Navigate to="/login" replace />} 
      />
    </Routes>


      {/* Notifications visibles partout */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        pauseOnHover
        draggable
      />
    
    </>
  );
}

function MainRouter() {
  return (
    <Router>
      <MainRouterContent />
    </Router>
  );
}


export default MainRouter;
