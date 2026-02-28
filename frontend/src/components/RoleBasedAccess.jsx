import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

// Mock user roles and permissions
const userRoles = {
  admin: {
    name: 'Administrator',
    permissions: [
      'view_all_data',
      'edit_any_data',
      'delete_any_data',
      'manage_users',
      'export_data',
      'access_settings',
      'view_financials',
      'manage_roles'
    ],
    accessLevel: 5
  },
  manager: {
    name: 'Manager',
    permissions: [
      'view_team_data',
      'edit_team_data',
      'export_data',
      'view_financials',
      'manage_team_members'
    ],
    accessLevel: 4
  },
  supervisor: {
    name: 'Supervisor',
    permissions: [
      'view_assigned_data',
      'edit_assigned_data',
      'export_assigned_data',
      'view_reports'
    ],
    accessLevel: 3
  },
  member: {
    name: 'Team Member',
    permissions: [
      'view_assigned_data',
      'edit_own_data',
      'view_personal_reports'
    ],
    accessLevel: 2
  },
  guest: {
    name: 'Guest',
    permissions: [
      'view_public_data'
    ],
    accessLevel: 1
  }
};

// Time-based access rules
const timeBasedRules = {
  businessHours: {
    start: '09:00',
    end: '18:00',
    days: [1, 2, 3, 4, 5], // Monday to Friday
    allowedRoles: ['admin', 'manager', 'supervisor', 'member']
  },
  afterHours: {
    start: '18:01',
    end: '08:59',
    allowedRoles: ['admin', 'manager']
  },
  weekend: {
    days: [0, 6], // Sunday, Saturday
    allowedRoles: ['admin']
  }
};

function RoleBasedAccess({ children, requiredPermission, requiredRole, timeRestricted = false }) {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userRole, setUserRole] = useState('guest');

  // Simulate user role based on auth context (in real app, this would come from backend)
  useEffect(() => {
    // This would normally come from your authentication system
    // For demo purposes, we'll simulate different roles
    const simulatedRoles = ['admin', 'manager', 'supervisor', 'member', 'guest'];
    const randomRole = simulatedRoles[Math.floor(Math.random() * simulatedRoles.length)];
    setUserRole(user?.role || randomRole);
  }, [user]);

  // Update time for time-based access control
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute
    
    return () => clearInterval(timer);
  }, []);

  // Check if user has required permission
  const hasPermission = (permission) => {
    if (!permission) return true;
    const role = userRoles[userRole];
    return role?.permissions.includes(permission) || false;
  };

  // Check if user has required role level
  const hasRole = (role) => {
    if (!role) return true;
    const userRoleLevel = userRoles[userRole]?.accessLevel || 0;
    const requiredRoleLevel = userRoles[role]?.accessLevel || 0;
    return userRoleLevel >= requiredRoleLevel;
  };

  // Check time-based access
  const checkTimeAccess = () => {
    if (!timeRestricted) return true;
    
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentDay = currentTime.getDay();
    const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    
    // Check weekend restrictions
    if (timeBasedRules.weekend.days.includes(currentDay)) {
      return timeBasedRules.weekend.allowedRoles.includes(userRole);
    }
    
    // Check business hours
    const businessStart = timeBasedRules.businessHours.start;
    const businessEnd = timeBasedRules.businessHours.end;
    
    if (currentTimeString >= businessStart && currentTimeString <= businessEnd) {
      return timeBasedRules.businessHours.allowedRoles.includes(userRole);
    }
    
    // Check after hours
    return timeBasedRules.afterHours.allowedRoles.includes(userRole);
  };

  // Check all access conditions
  const hasAccess = hasPermission(requiredPermission) && 
                   hasRole(requiredRole) && 
                   checkTimeAccess();

  // Access denied component
  const AccessDenied = () => (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-8 text-center">
      <div className="text-5xl mb-4">🔒</div>
      <h3 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">Access Denied</h3>
      <p className="text-red-700 dark:text-red-300 mb-4">
        You don't have permission to view this content.
      </p>
      <div className="text-sm text-red-600 dark:text-red-400">
        <p>Current Role: {userRoles[userRole]?.name || 'Unknown'}</p>
        {requiredPermission && <p>Required Permission: {requiredPermission}</p>}
        {requiredRole && <p>Required Role: {userRoles[requiredRole]?.name || requiredRole}</p>}
        {timeRestricted && <p>Time-based restrictions may apply</p>}
      </div>
    </div>
  );

  // Loading state
  if (!userRole) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-main"></div>
      </div>
    );
  }

  return hasAccess ? children : <AccessDenied />;
}

// Hook for checking permissions
export const useAccessControl = () => {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState('guest');

  useEffect(() => {
    const simulatedRoles = ['admin', 'manager', 'supervisor', 'member', 'guest'];
    const randomRole = simulatedRoles[Math.floor(Math.random() * simulatedRoles.length)];
    setUserRole(user?.role || randomRole);
  }, [user]);

  const hasPermission = (permission) => {
    if (!permission) return true;
    const role = userRoles[userRole];
    return role?.permissions.includes(permission) || false;
  };

  const hasRole = (role) => {
    if (!role) return true;
    const userRoleLevel = userRoles[userRole]?.accessLevel || 0;
    const requiredRoleLevel = userRoles[role]?.accessLevel || 0;
    return userRoleLevel >= requiredRoleLevel;
  };

  const getUserRole = () => userRoles[userRole];

  return {
    hasPermission,
    hasRole,
    userRole,
    getUserRole,
    roleInfo: userRoles[userRole]
  };
};

// Component for displaying user access info
export const AccessInfo = () => {
  const { userRole, roleInfo } = useAccessControl();
  
  return (
    <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-main to-purple-dark rounded-full flex items-center justify-center">
          <i className="ri-shield-user-line text-white"></i>
        </div>
        <div>
          <h4 className="font-medium text-gray-900 dark:text-white">Access Level</h4>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {roleInfo?.name} (Level {roleInfo?.accessLevel || 0})
          </p>
        </div>
      </div>
      {roleInfo?.permissions && (
        <div className="mt-3">
          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Permissions:</p>
          <div className="flex flex-wrap gap-1">
            {roleInfo.permissions.slice(0, 5).map((permission, index) => (
              <span 
                key={index}
                className="px-2 py-1 bg-white dark:bg-gray-700 text-xs rounded-full text-gray-700 dark:text-gray-300 border border-purple-200 dark:border-purple-700"
              >
                {permission.replace(/_/g, ' ')}
              </span>
            ))}
            {roleInfo.permissions.length > 5 && (
              <span className="px-2 py-1 bg-purple-100 dark:bg-purple-800 text-xs rounded-full text-purple-800 dark:text-purple-200">
                +{roleInfo.permissions.length - 5} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleBasedAccess;