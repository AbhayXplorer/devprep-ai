import React from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../utils/api.js';

const ProtectedRoute = ({ children }) => {
  const user = api.auth.getCurrentUser();
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

export default ProtectedRoute;
