import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FiMenu, FiSun, FiMoon, FiUser, FiLogOut,
  FiHome, FiDollarSign, FiCreditCard, FiTag,
  FiTrendingUp, FiTarget, FiBarChart2, FiBell,
  FiRepeat, FiRefreshCw, FiFileText
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();

  const getPageInfo = () => {
    const path = location.pathname;
    const pages = {
      '/': { title: 'Dashboard', icon: FiHome },
      '/transactions': { title: 'Transactions', icon: FiDollarSign },
      '/accounts': { title: 'Accounts', icon: FiCreditCard },
      '/categories': { title: 'Categories', icon: FiTag },
      '/budgets': { title: 'Budgets', icon: FiTrendingUp },
      '/goals': { title: 'Goals', icon: FiTarget },
      '/reports': { title: 'Reports', icon: FiBarChart2 },
      '/reminders': { title: 'Reminders', icon: FiBell },
      '/subscriptions': { title: 'Subscriptions', icon: FiRepeat },
      '/investments': { title: 'Investments', icon: FiTrendingUp },
      '/tax': { title: 'Tax', icon: FiFileText },
      '/currency': { title: 'Currency', icon: FiRefreshCw },
      '/insights': { title: 'Insights', icon: FiTrendingUp },
    };
    return pages[path] || { title: 'ExpenseTrack', icon: FiHome };
  };

  const pageInfo = getPageInfo();
  const PageIcon = pageInfo.icon;

  return (
    <header className="header premium-header">
      <div className="header-left">
        <button
          className="mobile-menu-btn"
          onClick={onMenuClick}
        >
          <FiMenu />
        </button>
        <h2 className="header-title" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          color: isDark ? '#000000' : '#ffffff',
          fontSize: '1.5rem',
          fontWeight: 700
        }}>
          <PageIcon size={28} style={{ color: isDark ? '#000000' : '#ffffff' }} />
          {pageInfo.title}
        </h2>
      </div>
      <div className="header-right">
        <button
          className="theme-toggle glass-btn"
          onClick={toggleTheme}
        >
          {isDark ? <FiSun /> : <FiMoon />}
        </button>
        <div className="user-menu">
          <button
            className="user-btn glass-btn"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <FiUser />
            <span>{user?.name || 'User'}</span>
          </button>
          {showDropdown && (
            <div className={`user-dropdown ${isDark ? 'dark' : ''}`}>
              <button onClick={() => { logout(); setShowDropdown(false); }}>
                <FiLogOut style={{ marginRight: '0.5rem' }} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
