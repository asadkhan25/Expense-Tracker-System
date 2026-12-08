import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCreditCard } from 'react-icons/fi';
import { accountsAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank',
    balance: '',
    currency: 'USD',
    icon: '🏦',
    color: '#6366f1',
  });
  const { formatCurrency, showNotification } = useApp();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const response = await accountsAPI.getAll();
      setAccounts(response.data.data.accounts || []);
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ensure balance is a number
      const submitData = {
        ...formData,
        balance: formData.balance === '' ? 0 : parseFloat(formData.balance) || 0,
        currency: formData.currency || 'USD',
      };

      if (editingAccount) {
        await accountsAPI.update(editingAccount.id, submitData);
      } else {
        await accountsAPI.create(submitData);
      }
      fetchAccounts();
      closeModal();
    } catch (err) {
      console.error('Failed to save account:', err);
      showNotification(err.response?.data?.message || 'Failed to save account', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this account?')) return;
    try {
      await accountsAPI.delete(id);
      fetchAccounts();
    } catch (err) {
      console.error('Failed to delete account:', err);
    }
  };

  const openModal = (account = null) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        name: account.name,
        type: account.type,
        balance: account.balance,
        currency: account.currency || 'USD',
        icon: account.icon || '🏦',
        color: account.color || '#6366f1',
      });
    } else {
      setEditingAccount(null);
      setFormData({
        name: '',
        type: 'bank',
        balance: '',
        currency: 'USD',
        icon: '🏦',
        color: '#6366f1',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAccount(null);
  };

  const getAccountIcon = (account) => {
    return account.icon || '🏦';
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);

  return (
    <div>
      {/* Summary Card */}
      <div className="card" style={{ marginBottom: '2rem', padding: '2rem', borderRadius: '1.25rem', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', fontWeight: 500 }}>Total Net Worth</p>
            <h2 style={{
              fontSize: '2.5rem',
              fontWeight: 800,
              color: 'var(--text-primary)' /* Theme-aware */
            }}>{formatCurrency(totalBalance)}</h2>
          </div>
          <button className="btn btn-primary" onClick={() => openModal()} style={{ padding: '0.8rem 1.5rem', borderRadius: '1rem', fontSize: '1rem' }}>
            <FiPlus /> Add New Account
          </button>
        </div>
      </div>

      {/* Accounts Grid */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : accounts.length > 0 ? (
        <div className="grid-3">
          {accounts.map((account) => (
            <div key={account.id} className="card" style={{
              position: 'relative',
              padding: '1.5rem',
              borderRadius: '16px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    fontSize: '2rem',
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '12px',
                    background: 'var(--bg-secondary)'
                  }}>
                    {account.icon || '🏦'}
                  </div>
                  <div>
                    <h3 style={{
                      margin: 0,
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)'
                    }}>
                      {account.name}
                    </h3>
                    <p style={{
                      margin: '0.25rem 0 0 0',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      textTransform: 'capitalize'
                    }}>
                      {account.type?.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => openModal(account)}
                    style={{
                      background: 'rgba(0, 0, 0, 0.05)',
                      color: 'var(--text-secondary)',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(account.id)}
                    style={{
                      background: 'rgba(244, 67, 54, 0.1)',
                      color: '#f44336',
                      border: 'none',
                      padding: '0.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(244, 67, 54, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(244, 67, 54, 0.1)';
                    }}
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem',
                background: 'var(--bg-secondary)',
                borderRadius: '12px'
              }}>
                <span style={{
                  fontSize: '0.95rem',
                  color: 'var(--text-secondary)',
                  fontWeight: 500
                }}>
                  Current Balance
                </span>
                <span style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)'
                }}>
                  {formatCurrency(account.balance)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <FiCreditCard size={48} />
            <p>No accounts yet. Add your first account!</p>
          </div>
        </div>
      )}

      {/* Account Modal */}
      <Modal
        isOpen={showModal}
        title={editingAccount ? 'Edit Account' : 'Add Account'}
        onClose={closeModal}
        size="large"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingAccount ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Left Column */}
            <div>
              <div className="form-group">
                <label className="form-label">Account Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Main Checking"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="bank">Bank</option>
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="investment">Investment</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Initial Balance</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.balance}
                    onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Currency</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.currency}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value.toUpperCase() })}
                    maxLength="3"
                    placeholder="USD"
                  />
                </div>
              </div>
            </div>

            {/* Right Column - Icon Selector */}
            <div>
              <div className="form-group">
                <label className="form-label">Select Icon</label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '0.75rem',
                  maxHeight: '280px',
                  overflowY: 'auto',
                  padding: '0.5rem'
                }}>
                  {['🏦', '💰', '💳', '💵', '💸', '🏧', '💎', '📊', '📈', '🎯', '🔥', '⚡', '✨', '🌟', '💫', '🚀', '🎨', '🎭', '🎪', '🎬'].map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      style={{
                        fontSize: '2rem',
                        padding: '1rem',
                        borderRadius: '12px',
                        border: formData.icon === icon ? '3px solid #00E5FF' : '2px solid var(--border)',
                        background: formData.icon === icon
                          ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.2) 0%, rgba(0, 184, 212, 0.2) 100%)'
                          : 'var(--bg-secondary)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: formData.icon === icon ? '0 0 20px rgba(0, 229, 255, 0.4)' : 'none'
                      }}
                      onMouseEnter={(e) => {
                        if (formData.icon !== icon) {
                          e.currentTarget.style.transform = 'scale(1.1)';
                          e.currentTarget.style.borderColor = '#00E5FF';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (formData.icon !== icon) {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.borderColor = 'var(--border)';
                        }
                      }}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Color</label>
                <input
                  type="color"
                  className="form-input"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  style={{ height: '50px', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Accounts;
