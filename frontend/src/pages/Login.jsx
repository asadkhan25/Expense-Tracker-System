import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiMail, FiLock, FiDollarSign, FiEye, FiEyeOff, FiSun, FiMoon } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleDemoLogin = async () => {
    const demoEmail = 'user1@exp.com';
    const demoPassword = 'user';
    setFormData({ email: demoEmail, password: demoPassword });
    setLoading(true);
    setError('');

    const result = await login(demoEmail, demoPassword);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  // Theme-aware icon color
  const iconColor = isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.4)';

  return (
    <div className="neon-auth-container">
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          border: `2px solid ${isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)'}`,
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          zIndex: 1000,
          boxShadow: isDark ? '0 4px 15px rgba(102, 126, 234, 0.3)' : '0 4px 15px rgba(0, 0, 0, 0.1)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.1)';
          e.currentTarget.style.boxShadow = isDark ? '0 6px 20px rgba(102, 126, 234, 0.5)' : '0 6px 20px rgba(0, 0, 0, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = isDark ? '0 4px 15px rgba(102, 126, 234, 0.3)' : '0 4px 15px rgba(0, 0, 0, 0.1)';
        }}
      >
        {isDark ? <FiSun size={24} color="#fbbf24" /> : <FiMoon size={24} color="#6366f1" />}
      </button>

      <div className="neon-auth-card login-card">
        <div className="auth-header">
          <FiDollarSign size={56} color="#00E5FF" style={{ filter: 'drop-shadow(0 0 12px rgba(0, 229, 255, 0.6))' }} />
          <h1 className="neon-title">ExpenseTrack</h1>
          <p className="neon-subtitle">Sign in to your account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="neon-input-group">
            <label className="neon-input-label">Email</label>
            <div style={{ position: 'relative' }}>
              <FiMail style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: iconColor,
                zIndex: 10
              }} size={20} />
              <input
                type="email"
                name="email"
                className="neon-input"
                style={{ paddingLeft: '40px' }}
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="neon-input-group">
            <label className="neon-input-label">Password</label>
            <div style={{ position: 'relative' }}>
              <FiLock style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: iconColor,
                zIndex: 10
              }} size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                className="neon-input"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: iconColor,
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0,
                  zIndex: 10
                }}
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </div>

          <div style={{
            textAlign: 'right',
            marginTop: '-8px',
            marginBottom: '16px'
          }}>
            <Link
              to="/forgot-password"
              className="neon-link"
              style={{
                fontSize: '14px',
                textDecoration: 'none'
              }}
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="neon-btn-primary"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.85rem',
              marginTop: '0.75rem',
              borderRadius: '12px',
              border: `1.5px solid ${isDark ? 'rgba(0, 229, 255, 0.45)' : 'rgba(99, 102, 241, 0.45)'}`,
              background: isDark ? 'rgba(0, 229, 255, 0.08)' : 'rgba(99, 102, 241, 0.08)',
              color: isDark ? '#00E5FF' : '#4f46e5',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.25s ease',
            }}
          >
            Try Demo Account (1-Click Login)
          </button>
        </form>

        <div className="neon-footer">
          Don't have an account? <Link to="/register" className="neon-link">Sign up</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
