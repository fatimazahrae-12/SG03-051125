import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import MembreTasksPage from './pages/MembreTasksPage';
import MembreTaskAccess from './components/MembreTaskAccess';
import EquipePage from "./pages/EquipePage";
import ClientsPage from "./pages/ClientsPage";
import CommandePage from "./pages/CommandePage";

import AddCommandeFSPage from "./pages/AddCommandeFSPage";
import AddCommandeSSPage from "./pages/AddCommandeSSPage";
import FacturePage from "./pages/FacturePage";
import ServicesPage from "./pages/ServicesPage";
import CataloguePage from "./pages/CataloguePage";  
import NotFound from "./pages/NotFound"; 
import Unauthorized from "./pages/Unauthorized";
import CommandeStepper from './CommandeStepper.jsx'
import { useAuth } from './context/AuthContext.jsx';
import VideoAnimationPage from "./pages/VideoAnimationPage.jsx";
import ImpressionPage from "./pages/ImpressionPage.jsx";
import DevWebPage from "./pages/DevWebPage.jsx"
import Design3DPage  from "./pages/Design3DPage.jsx"
import DesignGraphiquePage  from "./pages/DesignGraphiquePage.jsx"
import MarketingDigitalPage  from "./pages/MarketingDigitalPage.jsx"

import HistoriqueDevisPage from "./pages/HistoriqueDevisPage.jsx";
import DevisPage from "./pages/DevisPage.jsx";
import SmartDashboard from "./components/SmartDashboard.jsx";


const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  // Remove console logs in production
  // console.log("fonction ProtectedRoute : ",user);
  if (!user || !allowedRoles.includes(user.role)) {
    // console.log("Protected Route in App.jsx");
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Redirect default app route to dashboard */}
      <Route path="/" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Navigate to="/dashboard" replace />
        </ProtectedRoute>
      } />
      
      {/* Development route - remove protection for testing */}
      <Route path="/dashboard" element={<SmartDashboard />} />
      
      {/* Production route with protection */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <SmartDashboard />
        </ProtectedRoute>
      } />
      <Route path="/equipe" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <EquipePage />
        </ProtectedRoute>
      } />
      <Route path="/clients" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ClientsPage />
        </ProtectedRoute>
      } />
      <Route path="/commandes" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <CommandePage />
        </ProtectedRoute>
      } />

      {/* Etapes de commande : protégées + partagent le même contexte */}
      <Route element={
        <ProtectedRoute allowedRoles={['admin']}>
          <CommandeStepper />
        </ProtectedRoute>
      }>
        <Route path="/commande/étape-1" element={<AddCommandeFSPage />} />
        <Route path="/commande/étape-2" element={<AddCommandeSSPage />} />
      </Route>

      <Route path="/facture" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <FacturePage />
        </ProtectedRoute>
      } />
      <Route path="/services" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ServicesPage />
        </ProtectedRoute>
      } />
      <Route path="/devis" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DevisPage />
        </ProtectedRoute>
      } />
      <Route path="/team/member/:membreId" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <MembreTasksPage isAdminViewing={true} />
        </ProtectedRoute>
      } />
      
      {/* ✅ Nouvelle Route Catalogue */}
      <Route path="/catalogue" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <CataloguePage />
        </ProtectedRoute>
      } />
      <Route path="/catalogue/video-animation" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <VideoAnimationPage />
        </ProtectedRoute>
      } />
      <Route path="/catalogue/MarketingDigital" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <MarketingDigitalPage/>
        </ProtectedRoute>
      } />
      <Route path="/catalogue/Impression" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <ImpressionPage />
        </ProtectedRoute>
      } />
      <Route path="/catalogue/DevWeb" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DevWebPage />
        </ProtectedRoute>
      } />
      <Route path="/catalogue/Design3D" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Design3DPage />
        </ProtectedRoute>
      } />
      <Route path="/catalogue/DesignGraphique" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <DesignGraphiquePage />
        </ProtectedRoute>
      } />
      {/* Route accessible uniquement par le membre spécifique */}
      <Route path="/tasks/:membreId" element={<MembreTaskAccess />} />

      {/* Routes pour erreurs */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
      
    </Routes>
  );
}

export default App;