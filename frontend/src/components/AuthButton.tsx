import React from 'react';
import { api } from '../services/api';

const AuthButton: React.FC = () => {
  const startAuth = () => {
    // compute backend base url
    const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
    window.location.href = `${backendBase}/auth/youtube`;
  };

  return (
    <button onClick={startAuth} className="btn btn-auth">
      Sign in with Google (YouTube)
    </button>
  );
};

export default AuthButton;
