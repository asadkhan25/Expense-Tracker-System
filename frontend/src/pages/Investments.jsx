import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTrendingUp, FiRefreshCw } from 'react-icons/fi';
import { investmentsAPI, accountsAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Investments = () => {
  const [investments, setInvestments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInvestment, setEditingInvestment] = useState(null);
  const [formData, setFormData] = useState({
    account_id: '',
    symbol: '',
    name: '',
    type: 'stock',
    quantity: '',
    purchase_price: '',
    current_price: '',
    purchase_date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    notes: '',
  });
  const { formatCurrency, formatDate, showNotification } = useApp();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [investmentsRes, accountsRes] = await Promise.all([
        investmentsAPI.getAll(),
        accountsAPI.getAll(),
      ]);
      setInvestments(investmentsRes.data.data.investments || []);
      setSummary(investmentsRes.data.data.summary);
      setAccounts(accountsRes.data.data.accounts.filter(acc => acc.type === 'investment') || []);
    } catch (err) {
      showNotification('Failed to fetch investments', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingInvestment) {
        await investmentsAPI.update(editingInvestment.id, formData);
        showNotification('Investment updated successfully', 'success');
      } else {
        await investmentsAPI.create(formData);
        showNotification('Investment created successfully', 'success');
      }
      setShowModal(false);
      setEditingInvestment(null);
      resetForm();
      fetchData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save investment', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this investment?')) return;
    try {
      await investmentsAPI.delete(id);
      showNotification('Investment deleted successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to delete investment', 'error');
    }
  };

  const handleUpdatePrices = async () => {
    try {
      await investmentsAPI.updatePrices();
      showNotification('Prices updated successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to update prices', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      account_id: '',
      symbol: '',
      name: '',
      type: 'stock',
      quantity: '',
      purchase_price: '',
      current_price: '',
      purchase_date: new Date().toISOString().split('T')[0],
      currency: 'USD',
      notes: '',
    });
  };

  const openModal = (investment = null) => {
    if (investment) {
      setEditingInvestment(investment);
      setFormData({
        account_id: investment.account_id,
        symbol: investment.symbol || '',
        name: investment.name,
        type: investment.type,
        quantity: investment.quantity,
        purchase_price: investment.purchase_price,
        current_price: investment.current_price || '',
        purchase_date: investment.purchase_date,
        currency: investment.currency,
        notes: investment.notes || '',
      });
    } else {
      setEditingInvestment(null);
      resetForm();
    }
    setShowModal(true);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      {/* Header Card with Outline */}
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: '16px',
        padding: '1.25rem 1.5rem',
        marginBottom: '1.5rem',
        border: '3px solid #7209b7',
        boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.05), 0 0 15px rgba(114, 9, 183, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h1 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '2rem',
          fontWeight: 700,
          margin: 0
        }}>
          <FiTrendingUp size={32} style={{ color: 'var(--primary)' }} />
          Investments
        </h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            className="btn btn-secondary"
            onClick={handleUpdatePrices}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: 600,
              borderRadius: '12px'
            }}
          >
            <FiRefreshCw size={20} /> Update Prices
          </button>
          <button
            className="btn btn-primary"
            onClick={() => openModal()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '12px',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              transition: 'all 0.3s ease'
            }}
          >
            <FiPlus size={20} /> Add Investment
          </button>
        </div>
      </div>

      {/* Summary Stats - 3 Cards in Row */}
      {summary && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          {/* Total Value Card */}
          <div className="card" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1.5rem'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem'
            }}>
              💰
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.25rem',
                fontWeight: 600
              }}>
                Total Value
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                {formatCurrency(summary.total_current_value)}
              </div>
            </div>
          </div>

          {/* Total Invested Card */}
          <div className="card" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1.5rem'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #00E5FF 0%, #00B8D4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem'
            }}>
              📊
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.25rem',
                fontWeight: 600
              }}>
                Total Invested
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                {formatCurrency(summary.total_purchase_value)}
              </div>
            </div>
          </div>

          {/* Gain/Loss Card */}
          <div className="card" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1.5rem'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '12px',
              background: summary.total_gain_loss >= 0
                ? 'linear-gradient(135deg, #00E676 0%, #00C853 100%)'
                : 'linear-gradient(135deg, #FF5252 0%, #F44336 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem'
            }}>
              {summary.total_gain_loss >= 0 ? '📈' : '📉'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.25rem',
                fontWeight: 600
              }}>
                Gain/Loss
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: summary.total_gain_loss >= 0 ? '#00E676' : '#FF5252'
              }}>
                {formatCurrency(summary.total_gain_loss)} ({summary.total_gain_loss_percent.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table Card with Outline */}
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: '16px',
        padding: '0',
        border: '3px solid #7209b7',
        boxShadow: '0 10px 30px -10px rgba(0, 0, 0, 0.05), 0 0 15px rgba(114, 9, 183, 0.2)',
        overflow: 'hidden'
      }}>
        <table className="table" style={{ margin: 0 }}>
          <thead>
            <tr style={{
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))',
              borderBottom: '2px solid var(--border)'
            }}>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>NAME</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>TYPE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>QUANTITY</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>PURCHASE PRICE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>CURRENT PRICE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>VALUE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>GAIN/LOSS</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {investments.length === 0 ? (
              <tr>
                <td colSpan="8" style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem'
                }}>
                  <FiTrendingUp size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No investments found</p>
                </td>
              </tr>
            ) : (
              investments.map((investment) => (
                <tr key={investment.id} style={{
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.2s ease'
                }}>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)'
                  }}>
                    {investment.name} {investment.symbol && `(${investment.symbol})`}
                  </td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'capitalize'
                  }}>{investment.type.replace('_', ' ')}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>{investment.quantity}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>{formatCurrency(investment.purchase_price, investment.currency)}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>{formatCurrency(investment.current_price, investment.currency)}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)'
                  }}>{formatCurrency(investment.current_value, investment.currency)}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem'
                  }}>
                    <span style={{
                      fontWeight: 600,
                      color: investment.gain_loss >= 0 ? '#00E676' : '#FF5252'
                    }}>
                      {formatCurrency(investment.gain_loss, investment.currency)} ({investment.gain_loss_percent.toFixed(2)}%)
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        onClick={() => openModal(investment)}
                        title="Edit"
                        style={{
                          padding: '0.5rem',
                          background: 'var(--bg-secondary)',
                          border: '2px solid var(--border)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                          color: 'var(--text-primary)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--bg-hover)';
                          e.currentTarget.style.borderColor = 'var(--primary)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-secondary)';
                          e.currentTarget.style.borderColor = 'var(--border)';
                        }}
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(investment.id)}
                        title="Delete"
                        style={{
                          padding: '0.5rem',
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '2px solid rgba(239, 68, 68, 0.2)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                          color: '#ef4444'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#ef4444';
                          e.currentTarget.style.borderColor = '#ef4444';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                          e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)';
                          e.currentTarget.style.color = '#ef4444';
                        }}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingInvestment ? 'Edit Investment' : 'Add Investment'}
        style={{ maxWidth: '900px' }}
      >
        <form onSubmit={handleSubmit}>
          {/* Row 1: Account (full width) */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Investment Account *
            </label>
            <select
              className="form-select"
              value={formData.account_id}
              onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
              required
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%'
              }}
            >
              <option value="">Select Investment Account</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Row 2: Name and Symbol */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Investment Name *
              </label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Apple Inc."
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Symbol (Optional)
              </label>
              <input
                type="text"
                className="form-input"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                placeholder="e.g., AAPL"
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Row 3: Type and Currency */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Investment Type *
              </label>
              <select
                className="form-select"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              >
                <option value="stock">Stock</option>
                <option value="bond">Bond</option>
                <option value="mutual_fund">Mutual Fund</option>
                <option value="etf">ETF</option>
                <option value="crypto">Crypto</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Currency
              </label>
              <input
                type="text"
                className="form-input"
                maxLength="3"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value.toUpperCase() })}
                placeholder="USD"
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Row 4: Quantity, Purchase Price, Current Price */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Quantity *
              </label>
              <input
                type="number"
                className="form-input"
                step="0.000001"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="0.00"
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Purchase Price *
              </label>
              <input
                type="number"
                className="form-input"
                step="0.01"
                value={formData.purchase_price}
                onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                placeholder="0.00"
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Current Price (Optional)
              </label>
              <input
                type="number"
                className="form-input"
                step="0.01"
                value={formData.current_price || ''}
                onChange={(e) => setFormData({ ...formData, current_price: e.target.value })}
                placeholder="Auto-updated"
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Row 5: Purchase Date */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Purchase Date *
            </label>
            <input
              type="date"
              className="form-input"
              value={formData.purchase_date}
              onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
              required
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%'
              }}
            />
          </div>

          {/* Row 6: Notes */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Notes (Optional)
            </label>
            <textarea
              className="form-input"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows="3"
              placeholder="Additional information..."
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Info Note */}
          <div style={{
            padding: '1rem',
            background: 'rgba(0, 229, 255, 0.1)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            fontSize: '0.875rem',
            color: 'var(--text-secondary)'
          }}>
            💡 <strong>Tip:</strong> Current Price is auto-updated when you click "Update Prices" button. You can also manually set it here.
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)'
          }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '10px'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '10px',
                background: 'linear-gradient(90deg, #00E5FF, #D500F9)',
                border: 'none',
                color: 'white',
                fontWeight: 600
              }}
            >
              {editingInvestment ? 'Update Investment' : 'Create Investment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Investments;

