import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth.js'
import '../css/sidebar.css'

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  function toggleSidebar() {
    setIsOpen(!isOpen)
  }

  return (
    <>
      <button className='hamburger' onClick={toggleSidebar}>
        <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
          <line x1='3' y1='6' x2='21' y2='6'/>
          <line x1='3' y1='12' x2='21' y2='12'/>
          <line x1='3' y1='18' x2='21' y2='18'/>
        </svg>
      </button>

      <div className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>

        <div className='sidebar-header'>
          <div className='sidebar-logo'>
            <div className='logo-icon-wrapper'>
              <svg width='22' height='22' viewBox='0 0 24 24' fill='none'>
                <circle cx='12' cy='12' r='10' fill='white' fillOpacity='0.2'/>
                <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z' fill='white'/>
                <path d='M7 10l5-5 5 5M7 15l5-5 5 5' stroke='white' strokeWidth='1.5' strokeLinecap='round'/>
              </svg>
            </div>
            <span className='logo-text'>FinTracker</span>
          </div>
        </div>

        <div className='sidebar-user'>
          <div className='user-avatar'>
            {user && user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className='user-info'>
            <p className='user-name'>{user ? user.fullName : 'User'}</p>
            <p className='user-email'>{user ? user.email : ''}</p>
          </div>
        </div>

        <nav className='sidebar-nav'>
          <NavLink
            to='/dashboard'
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            onClick={() => setIsOpen(false)}
          >
            <span className='nav-icon'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <rect x='3' y='3' width='7' height='7' rx='1'/>
                <rect x='14' y='3' width='7' height='7' rx='1'/>
                <rect x='3' y='14' width='7' height='7' rx='1'/>
                <rect x='14' y='14' width='7' height='7' rx='1'/>
              </svg>
            </span>
            <span className='nav-label'>Dashboard</span>
          </NavLink>

          <NavLink
            to='/transactions'
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            onClick={() => setIsOpen(false)}
          >
            <span className='nav-icon'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6'/>
              </svg>
            </span>
            <span className='nav-label'>Transactions</span>
          </NavLink>

          <NavLink
            to='/categories'
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            onClick={() => setIsOpen(false)}
          >
            <span className='nav-icon'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z'/>
                <line x1='7' y1='7' x2='7.01' y2='7'/>
              </svg>
            </span>
            <span className='nav-label'>Categories</span>
          </NavLink>

          <NavLink
            to='/budget'
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
            onClick={() => setIsOpen(false)}
          >
            <span className='nav-icon'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <circle cx='12' cy='12' r='10'/>
                <path d='M12 6v6l4 2'/>
              </svg>
            </span>
            <span className='nav-label'>Budget</span>
          </NavLink>
        </nav>

        <div className='sidebar-footer'>
          <button className='logout-btn' onClick={handleLogout}>
            <span className='nav-icon'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4'/>
                <polyline points='16 17 21 12 16 7'/>
                <line x1='21' y1='12' x2='9' y2='12'/>
              </svg>
            </span>
            <span className='nav-label'>Logout</span>
          </button>
        </div>
      </div>

      {isOpen && <div className='sidebar-overlay' onClick={toggleSidebar}></div>}
    </>
  )
}

export default Sidebar