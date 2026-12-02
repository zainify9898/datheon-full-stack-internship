import React, { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { clearSession, getSavedUser, getToken } from './api.js';

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? getSavedUser() : null));

  useEffect(() => {
    // If the token was cleared elsewhere, drop back to the login screen.
    if (user && !getToken()) setUser(null);
  }, [user]);

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  if (!user) {
    return <Login onAuth={setUser} />;
  }
  return <Dashboard user={user} onLogout={handleLogout} />;
}
