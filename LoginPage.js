import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';

function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authApi.login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.error || 'Login failed');
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <h1>Admin Login</h1>
        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <div className="error-message">{error}</div>}
          <button type="submit">Sign In</button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
