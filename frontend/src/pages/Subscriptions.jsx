import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiCreditCard, FiCalendar } from 'react-icons/fi';
import { subscriptionsAPI, accountsAPI, categoriesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    amount: '',
    currency: 'USD',
    frequency: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    next_billing_date: new Date().toISOString().split('T')[0], // Set to today by default
    account_id: '',
    category_id: '',
    icon: '',
    color: '#3B82F6',
    is_active: true,
  });
  const { formatCurrency, formatDate, showNotification } = useApp();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [subscriptionsRes, accountsRes, categoriesRes] = await Promise.all([
        subscriptionsAPI.getAll(),
        accountsAPI.getAll(),
        categoriesAPI.getAll('expense'),
      ]);
      setSubscriptions(subscriptionsRes.data.data.subscriptions || []);
      setAccounts(accountsRes.data.data.accounts || []);
      setCategories(categoriesRes.data.data.categories || []);
    } catch (err) {
      showNotification('Failed to fetch subscriptions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Prepare data - ensure account_id is integer and handle empty strings
      const submitData = {
        ...formData,
        account_id: parseInt(formData.account_id),
        category_id: formData.category_id ? parseInt(formData.category_id) : null,
        amount: parseFloat(formData.amount),
        end_date: formData.end_date || null,
        description: formData.description || null,
        icon: formData.icon || null,
      };

      if (editingSubscription) {
        await subscriptionsAPI.update(editingSubscription.id, submitData);
        showNotification('Subscription updated successfully', 'success');
      } else {
        await subscriptionsAPI.create(submitData);
        showNotification('Subscription created successfully', 'success');
      }
      setShowModal(false);
      setEditingSubscription(null);
      resetForm();
      fetchData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save subscription', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;
    try {
      await subscriptionsAPI.delete(id);
      showNotification('Subscription deleted successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to delete subscription', 'error');
    }
  };

  const handleProcessBilling = async (id) => {
    if (!window.confirm('Process billing for this subscription?')) return;
    try {
      await subscriptionsAPI.processBilling(id);
      showNotification('Billing processed successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to process billing', 'error');
    }
  };

  const resetForm = () => {
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      name: '',
      description: '',
      amount: '',
      currency: 'USD',
      frequency: 'monthly',
      start_date: today,
      end_date: '',
      next_billing_date: today, // Set to today by default
      account_id: '',
      category_id: '',
      icon: '',
      color: '#3B82F6',
      is_active: true,
    });
  };

  const openModal = (subscription = null) => {
    if (subscription) {
      setEditingSubscription(subscription);
      setFormData({
        name: subscription.name,
        description: subscription.description || '',
        amount: subscription.amount,
        currency: subscription.currency,
        frequency: subscription.frequency,
        start_date: subscription.start_date,
        end_date: subscription.end_date || '',
        next_billing_date: subscription.next_billing_date,
        account_id: subscription.account_id,
        category_id: subscription.category_id || '',
        icon: subscription.icon || '',
        color: subscription.color || '#3B82F6',
        is_active: subscription.is_active,
      });
    } else {
      setEditingSubscription(null);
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
          <FiCreditCard size={32} style={{ color: 'var(--primary)' }} />
          Subscriptions
        </h1>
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
          <FiPlus size={20} /> Add Subscription
        </button>
      </div>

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
              }}>AMOUNT</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>FREQUENCY</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>NEXT BILLING</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>STATUS</th>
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
            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan="6" style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem'
                }}>
                  <FiCreditCard size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No subscriptions found</p>
                </td>
              </tr>
            ) : (
              subscriptions.map((subscription) => (
                <tr key={subscription.id} style={{
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.2s ease'
                }}>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {subscription.icon && <span>{subscription.icon}</span>}
                      {subscription.name}
                    </div>
                  </td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>{formatCurrency(subscription.amount, subscription.currency)}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'capitalize'
                  }}>{subscription.frequency}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <FiCalendar />
                      {formatDate(subscription.next_billing_date)}
                    </div>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <span style={{
                      padding: '0.375rem 0.875rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      background: subscription.is_active ? 'rgba(34, 197, 94, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                      color: subscription.is_active ? '#22c55e' : '#9ca3af',
                      border: subscription.is_active ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(156, 163, 175, 0.2)'
                    }}>
                      {subscription.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {subscription.is_active && (
                        <button
                          onClick={() => handleProcessBilling(subscription.id)}
                          title="Process Billing"
                          style={{
                            padding: '0.5rem 0.75rem',
                            background: 'var(--bg-secondary)',
                            border: '2px solid var(--border)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease',
                            color: 'var(--text-primary)',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--primary)';
                            e.currentTarget.style.borderColor = 'var(--primary)';
                            e.currentTarget.style.color = 'white';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--bg-secondary)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                        >
                          Process
                        </button>
                      )}
                      <button
                        onClick={() => openModal(subscription)}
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
                        onClick={() => handleDelete(subscription.id)}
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
        title={editingSubscription ? 'Edit Subscription' : 'Add Subscription'}
        style={{ maxWidth: '900px' }}
      >
        <form onSubmit={handleSubmit}>
          {/* Row 1: Name and Description */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Subscription Name *
              </label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Netflix, Spotify"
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
                Description
              </label>
              <textarea
                className="form-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                placeholder="Optional details..."
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>

          {/* Row 2: Amount, Currency, Frequency, Account */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Amount *
              </label>
              <input
                type="number"
                className="form-input"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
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
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Frequency *
              </label>
              <select
                className="form-select"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Account *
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
                <option value="">Select Account</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 3: Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Start Date *
              </label>
              <input
                type="date"
                className="form-input"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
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
                Next Billing Date *
              </label>
              <input
                type="date"
                className="form-input"
                value={formData.next_billing_date}
                onChange={(e) => setFormData({ ...formData, next_billing_date: e.target.value })}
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
                End Date (Optional)
              </label>
              <input
                type="date"
                className="form-input"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Row 4: Category */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Category (Optional)
            </label>
            <select
              className="form-select"
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%'
              }}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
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
              {editingSubscription ? 'Update Subscription' : 'Create Subscription'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Subscriptions;

