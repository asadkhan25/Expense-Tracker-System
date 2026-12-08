import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiCreditCard,
  FiDollarSign,
  FiFolder,
  FiPieChart,
  FiTarget,
  FiBarChart2,
  FiBell,
  FiRepeat,
  FiTrendingUp,
  FiFileText,
  FiGlobe,
  FiZap,
  FiX,
} from 'react-icons/fi';
import { BsArrowBarLeft, BsArrowBarRight } from "react-icons/bs";
import { RiMoneyDollarCircleFill } from "react-icons/ri";

const Sidebar = ({ isOpen, onClose, isCollapsed, toggleCollapse }) => {
  const navItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/transactions', icon: FiDollarSign, label: 'Transactions' },
    { path: '/accounts', icon: FiCreditCard, label: 'Accounts' },
    { path: '/categories', icon: FiFolder, label: 'Categories' },
    { path: '/budgets', icon: FiPieChart, label: 'Budgets' },
    { path: '/goals', icon: FiTarget, label: 'Goals' },
    { path: '/reports', icon: FiBarChart2, label: 'Reports' },
    { path: '/reminders', icon: FiBell, label: 'Reminders' },
    { path: '/subscriptions', icon: FiRepeat, label: 'Subscriptions' },
    { path: '/investments', icon: FiTrendingUp, label: 'Investments' },
    { path: '/tax', icon: FiFileText, label: 'Tax' },
    { path: '/currency', icon: FiGlobe, label: 'Currency' },
    { path: '/insights', icon: FiZap, label: 'Insights' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Clickable Header for Toggle */}
      <div className="sidebar-header" onClick={toggleCollapse} title="Toggle Sidebar">
        {!isCollapsed ? (
          // Expanded state - show full logo and text centered
          <div className="logo-content-expanded">
            <div className="logo-container">
              <RiMoneyDollarCircleFill size={32} className="logo-icon" />
            </div>
            <h1 className="logo-text">Expense Tracker</h1>
          </div>
        ) : (
          // Collapsed state - show only centered icon
          <div className="logo-content-collapsed">
            <div className="logo-container">
              <RiMoneyDollarCircleFill size={32} className="logo-icon" />
            </div>
          </div>
        )}

        <button className="mobile-menu-btn" onClick={(e) => { e.stopPropagation(); onClose(); }} style={{ marginLeft: 'auto' }}>
          <FiX />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
            title={isCollapsed ? label : ''}
          >
            <div className="nav-icon"><Icon /></div>
            <span className="nav-text">{label}</span>
          </NavLink>
        ))}
      </nav>
      {/* Bottom toggle removed as requested to be moved top */}
    </aside>
  );
};

export default Sidebar;
