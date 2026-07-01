import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import './NavBar.css';

function NavBar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authApi.logout();
    navigate('/login');
  };

  return (
    <nav className="app-nav">
      <div className="brand">Retail Inventory</div>
      <div className="links">
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/suppliers">Suppliers</NavLink>
        <NavLink to="/sales">Sales</NavLink>
        <NavLink to="/reports">Reports</NavLink>
      </div>
      <button className="logout-button" onClick={handleLogout}>Logout</button>
    </nav>
  );
}

export default NavBar;
