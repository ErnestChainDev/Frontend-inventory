import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FaShoppingCart,
  FaUsers, // ← supplier icon
  FaHome,
  FaBars,
  FaTimes,
  FaBox,          // ← product icon    
  FaClipboardList, // ← order icon
} from 'react-icons/fa';
import './Navigation.css';

const Navigation = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleMenu = () => setMobileOpen(!mobileOpen);
  const handleLinkClick = () => setMobileOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Brand / Logo */}
        <div className="nav-brand">
          <FaShoppingCart className="nav-icon" />
          <span className="nav-title">Inventory Management</span>
        </div>

        {/* Navigation Links */}
        <div className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          {/* Dashboard */}
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={handleLinkClick}
          >
            <FaHome className="nav-link-icon" />
            <span>Dashboard</span>
          </NavLink>

          {/* -------------------------------------------------
              NEW SECTION – Products, Suppliers, Orders
          ------------------------------------------------- */}

          {/* Products */}
          <NavLink
            to="/products"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={handleLinkClick}
          >
            <FaBox className="nav-link-icon" />
            <span>Products</span>
          </NavLink>

          {/* Suppliers */}
          <NavLink
            to="/suppliers"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={handleLinkClick}
          >
            <FaUsers className="nav-link-icon" />
            <span>Suppliers</span>
          </NavLink>

          {/* Orders */}
          <NavLink
            to="/orders"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            onClick={handleLinkClick}
          >
            <FaClipboardList className="nav-link-icon" />
            <span>Orders</span>
          </NavLink>
        </div>

        {/* Hamburger Menu Button (mobile only) */}
        <button
          className="mobile-menu-btn"
          onClick={toggleMenu}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
