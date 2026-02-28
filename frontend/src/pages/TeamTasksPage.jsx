import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import TeamTaskOverview from '../components/TeamTaskOverview';

function TeamTasksPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Chargement...</div>;
  }

  // Check if user is authenticated and has 'admin' role
  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="px-4 sm:px-6 py-6 bg-white min-h-screen">
      <div className="w-full mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-navy">Vue d'ensemble des tâches de l'équipe</h1>
        </div>
        
        <TeamTaskOverview />
      </div>
    </div>
  );
}

export default TeamTasksPage;