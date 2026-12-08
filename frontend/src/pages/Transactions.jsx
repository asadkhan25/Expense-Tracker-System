import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiFilter, FiCamera } from 'react-icons/fi';
import { transactionsAPI, accountsAPI, categoriesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import ReceiptScanner from '../components/ReceiptScanner';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showReceiptScanner, setShowReceiptScanner] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    category_id: '',
    account_id: '',
    start_date: '',
    end_date: '',
  });
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category_id: '',
    account_id: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });
  const { formatCurrency, formatDate } = useApp();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const fetchData = async () => {
    try {
      const [accountsRes, categoriesRes] = await Promise.all([
        accountsAPI.getAll(),
        categoriesAPI.getAll(),
      ]);
      setAccounts(accountsRes.data.data.accounts || []);
      setCategories(categoriesRes.data.data.categories || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params[key] = value;
      });
      const response = await transactionsAPI.getAll(params);
      setTransactions(response.data.data.transactions || []);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTransaction) {
        await transactionsAPI.update(editingTransaction.id, formData);
      } else {
        await transactionsAPI.create(formData);
      }
      fetchTransactions();
      closeModal();
    } catch (err) {
      console.error('Failed to save transaction:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await transactionsAPI.delete(id);
      fetchTransactions();
    } catch (err) {
      console.error('Failed to delete transaction:', err);
    }
  };

  const openModal = (transaction = null) => {
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        type: transaction.type,
        amount: transaction.amount,
        category_id: transaction.category_id || '',
        account_id: transaction.account_id || '',
        date: transaction.date.split('T')[0],
        description: transaction.description || '',
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        type: 'expense',
        amount: '',
        category_id: '',
        account_id: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTransaction(null);
  };

  const filteredCategories = categories.filter(
    (cat) => !formData.type || cat.type === formData.type
  );

  // Helper to group transactions by date
  const groupTransactionsByDate = (transactions) => {
    const groups = {};
    transactions.forEach(tx => {
      const date = tx.date.split('T')[0];
      if (!groups[date]) groups[date] = [];
      groups[date].push(tx);
    });
    return groups;
  };

  const getFriendlyDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';

    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const groupedTransactions = groupTransactionsByDate(transactions);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '2rem' }}>
      {/* Header Section */}
      <div style={{
        marginBottom: '2rem',
        display: 'flex',
        justifyContent: 'flex-end', // Align buttons to the right
        alignItems: 'center'
      }}>
        {/* Title removed to avoid duplication with Main Header */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => setShowReceiptScanner(true)} style={{ borderRadius: '12px', padding: '0.75rem 1.25rem' }}>
            <FiCamera style={{ marginRight: '8px' }} /> Scan Receipt
          </button>
          <button className="btn btn-primary" onClick={() => openModal()} style={{
            borderRadius: '12px',
            padding: '0.75rem 1.25rem',
            // background handled by class
            border: 'none',
            // shadow handled by class or kept if specific
          }}>
            <FiPlus style={{ marginRight: '8px' }} /> Add Transaction
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card" style={{
        marginBottom: '2rem',
        padding: '1rem',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
        // border handled by .card class
        display: 'flex',
        gap: '1rem',
        flexWrap: 'wrap',
        alignItems: 'center',
        // background handled by .card class
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            style={{
              padding: '0.75rem 1.25rem',
              borderRadius: '12px',
              border: '2px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: '0.95rem',
              fontWeight: 500,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={filters.account_id}
            onChange={(e) => setFilters({ ...filters, account_id: e.target.value })}
            style={{
              padding: '0.75rem 1.25rem',
              borderRadius: '12px',
              border: '2px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: '0.95rem',
              fontWeight: 500,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
          <span style={{ fontSize: '0.9rem', color: '#888', fontWeight: 500 }}>Date Range:</span>
          <input
            type="date"
            className="form-input"
            value={filters.start_date}
            onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
            style={{ borderRadius: '10px', border: '1px solid #eee', padding: '0.5rem', width: 'auto' }}
          />
          <span style={{ color: '#ccc' }}>—</span>
          <input
            type="date"
            className="form-input"
            value={filters.end_date}
            onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
            style={{ borderRadius: '10px', border: '1px solid #eee', padding: '0.5rem', width: 'auto' }}
          />
        </div>
      </div>

      {/* Transactions List */}
      <div className="transaction-list">
        {loading ? (
          <div className="loading" style={{ minHeight: '300px' }}>
            <div className="spinner"></div>
          </div>
        ) : Object.keys(groupedTransactions).length > 0 ? (
          Object.entries(groupedTransactions)
            .sort((a, b) => new Date(b[0]) - new Date(a[0])) // Sort by date desc
            .map(([date, txs]) => (

              <div key={date} className="card" style={{ marginBottom: '2.5rem', padding: '0', overflow: 'hidden' }}>

                {/* Centered Date Header */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginBottom: '1.5rem',
                  marginTop: '1.5rem', /* Space from card outline */
                  position: 'relative'
                }}>
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: '50%',
                    height: '1px',
                    background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.05), transparent)',
                    zIndex: 0
                  }}></div>
                  <span style={{
                    background: 'linear-gradient(90deg, #00E5FF 0%, #00B8D4 100%)',
                    padding: '1rem 2.5rem', /* More padding for better spacing */
                    borderRadius: '50px',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    color: '#000000',
                    boxShadow: '0 4px 15px rgba(0, 229, 255, 0.3)',
                    border: 'none',
                    zIndex: 1,
                    minWidth: '150px',
                    textAlign: 'center'
                  }}>
                    {getFriendlyDate(date)}
                  </span>
                </div>

                {/* Transaction Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                  {txs.map((tx, index) => (
                    <div
                      key={tx.id}
                      className="transaction-item"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '1.25rem 1.5rem',
                        borderBottom: index !== txs.length - 1 ? '1px solid var(--border)' : 'none',
                        transition: 'background 0.2s ease',
                        cursor: 'default',
                        position: 'relative' // For hover effect
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-secondary)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'var(--bg-card)';
                      }}
                    >
                      {/* Category Icon */}
                      <div style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.25rem',
                        fontWeight: 700,
                        marginRight: '1.25rem',
                        background: tx.type === 'income' ? 'rgba(29, 233, 182, 0.1)' : 'rgba(255, 64, 129, 0.1)',
                        color: tx.type === 'income' ? '#1DE9B6' : '#FF4081',
                        flexShrink: 0
                      }}>
                        {tx.category_name ? tx.category_name.charAt(0).toUpperCase() : '?'}
                      </div>

                      {/* Details */}
                      <div style={{ flex: 1, marginRight: '1rem' }}>
                        <h4 style={{
                          margin: '0 0 4px 0',
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)' /* Theme-aware */
                        }}>
                          {tx.description || tx.category_name || 'Untitled Transaction'}
                        </h4>
                        <div style={{ display: 'flex', gap: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)' /* Theme-aware */ }}>
                          <span style={{
                            background: 'var(--bg-secondary)',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontWeight: 500,
                            color: 'var(--text-primary)'
                          }}>
                            {tx.category_name || 'Uncategorized'}
                          </span>
                          <span>•</span>
                          <span>{tx.account_name || 'Unknown Account'}</span>
                        </div>
                      </div>

                      {/* Amount & Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <span style={{
                          fontSize: '1.1rem',
                          fontWeight: 700,
                          letterSpacing: '0.5px',
                          color: tx.type === 'income' ? '#00C853' : '#D50000' // Darker green/red for better contrast on white
                        }}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => openModal(tx)}
                            style={{
                              background: 'transparent',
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
                              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)';
                              e.currentTarget.style.color = 'var(--text-primary)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent';
                              e.currentTarget.style.color = 'var(--text-secondary)';
                            }}
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(tx.id)}
                            style={{
                              background: 'transparent',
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
                              e.currentTarget.style.background = 'rgba(244, 67, 54, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'transparent';
                            }}
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
        ) : (
          <div className="empty-state" style={{
            background: '#fff',
            borderRadius: '16px',
            padding: '4rem',
            border: '1px dashed #eee'
          }}>
            <div style={{
              background: 'rgba(0, 229, 255, 0.1)',
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto',
              color: '#00B0FF'
            }}>
              <FiFilter size={32} />
            </div>
            <h3 style={{ color: '#333', marginBottom: '0.5rem' }}>No transactions found</h3>
            <p style={{ color: '#888' }}>Try adjusting your filters or add a new transaction.</p>
          </div>
        )}
      </div>

      {/* Transaction Modal & Receipt Scanner (Keep existing) */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        size="large"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingTransaction ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Left Column */}
            <div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value, category_id: '' })}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Account</label>
                  <select
                    className="form-select"
                    value={formData.account_id}
                    onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                  >
                    <option value="">Select Account</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>{acc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional description"
                />
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <ReceiptScanner
        show={showReceiptScanner}
        onClose={() => setShowReceiptScanner(false)}
        onTransactionCreated={() => {
          setShowReceiptScanner(false);
          fetchTransactions();
        }}
      />
    </div>
  );
};

export default Transactions;
