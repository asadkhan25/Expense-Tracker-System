import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiBell, FiSend } from 'react-icons/fi';
import { remindersAPI, transactionsAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    reminder_date: '',
    reminder_time: '',
    notification_type: 'email',
    transaction_id: '',
  });
  const { formatCurrency, formatDate, showNotification } = useApp();

  useEffect(() => {
    fetchData();

    // Auto-refresh every 30 seconds to update status
    const interval = setInterval(() => {
      fetchData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, []);

  const fetchData = async () => {
    try {
      const [remindersRes, transactionsRes] = await Promise.all([
        remindersAPI.getAll({ upcoming_only: false }),
        transactionsAPI.getAll({ limit: 100 }),
      ]);
      setReminders(remindersRes.data.data.reminders || []);
      setTransactions(transactionsRes.data.data.transactions || []);
    } catch (err) {
      showNotification('Failed to fetch reminders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReminder) {
        await remindersAPI.update(editingReminder.id, formData);
        showNotification('Reminder updated successfully', 'success');
      } else {
        await remindersAPI.create(formData);
        showNotification('Reminder created successfully', 'success');
      }
      setShowModal(false);
      setEditingReminder(null);
      setFormData({
        title: '',
        description: '',
        reminder_date: '',
        reminder_time: '',
        notification_type: 'email',
        transaction_id: '',
      });
      fetchData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save reminder', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reminder?')) return;
    try {
      await remindersAPI.delete(id);
      showNotification('Reminder deleted successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to delete reminder', 'error');
    }
  };

  const handleSend = async (id) => {
    try {
      await remindersAPI.send(id);
      showNotification('Reminder sent successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to send reminder', 'error');
    }
  };

  const openModal = (reminder = null) => {
    if (reminder) {
      setEditingReminder(reminder);
      setFormData({
        title: reminder.title,
        description: reminder.description || '',
        reminder_date: reminder.reminder_date,
        reminder_time: reminder.reminder_time || '',
        notification_type: reminder.notification_type,
        transaction_id: reminder.transaction_id || '',
      });
    } else {
      setEditingReminder(null);
      setFormData({
        title: '',
        description: '',
        reminder_date: '',
        reminder_time: '',
        notification_type: 'email',
        transaction_id: '',
      });
    }
    setShowModal(true);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      {/* Enhanced Header Card with Outline */}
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
          <FiBell size={32} style={{ color: 'var(--primary)' }} />
          Bill Reminders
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
          <FiPlus size={20} /> Add Reminder
        </button>
      </div>

      {/* Enhanced Table Card with Outline Border */}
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
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>TITLE</th>
              <th style={{
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>DATE</th>
              <th style={{
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>TIME</th>
              <th style={{
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>TYPE</th>
              <th style={{
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>STATUS</th>
              <th style={{
                padding: '1rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                color: 'var(--text-secondary)'
              }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {reminders.length === 0 ? (
              <tr>
                <td colSpan="6" style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem'
                }}>
                  <FiBell size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No reminders found</p>
                </td>
              </tr>
            ) : (
              reminders.map((reminder) => (
                <tr key={reminder.id} style={{
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.2s ease'
                }}>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)'
                  }}>{reminder.title}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>{formatDate(reminder.reminder_date)}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)',
                    fontFamily: 'monospace'
                  }}>{reminder.reminder_time || 'N/A'}</td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'lowercase'
                  }}>{reminder.notification_type}</td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <span style={{
                      padding: '0.375rem 0.875rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      background: reminder.is_sent ? 'rgba(34, 197, 94, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                      color: reminder.is_sent ? '#22c55e' : '#fbbf24',
                      border: `1px solid ${reminder.is_sent ? 'rgba(34, 197, 94, 0.2)' : 'rgba(251, 191, 36, 0.2)'}`,
                      boxShadow: reminder.is_sent ? '0 0 10px rgba(34, 197, 94, 0.1)' : '0 0 10px rgba(251, 191, 36, 0.1)'
                    }}>
                      {reminder.is_sent ? 'Sent' : 'Pending'}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center'
                    }}>
                      {!reminder.is_sent && (
                        <button
                          onClick={() => handleSend(reminder.id)}
                          title="Send Now"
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
                          <FiSend size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => openModal(reminder)}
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
                        onClick={() => handleDelete(reminder.id)}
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
        title={editingReminder ? 'Edit Reminder' : 'Add Reminder'}
        style={{ maxWidth: '900px' }} // Landscape width
      >
        <form onSubmit={handleSubmit}>
          {/* Top Row: Subject and Body */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Subject (Email Title) *
              </label>
              <input
                type="text"
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Electricity Bill Payment"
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
                Body (Email Message)
              </label>
              <textarea
                className="form-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
                placeholder="Reminder details..."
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

          {/* Middle Row: Date and Time */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Reminder Date *
              </label>
              <input
                type="date"
                className="form-input"
                value={formData.reminder_date}
                onChange={(e) => setFormData({ ...formData, reminder_date: e.target.value })}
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
                Reminder Time
              </label>
              <input
                type="time"
                className="form-input"
                value={formData.reminder_time}
                onChange={(e) => setFormData({ ...formData, reminder_time: e.target.value })}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Notification Type - Neon Selector */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '1rem', display: 'block', fontSize: '1rem' }}>
              Notification Type
            </label>
            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center'
            }}>
              {/* Email Option */}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, notification_type: 'email' })}
                style={{
                  flex: 1,
                  padding: '1rem',
                  borderRadius: '12px',
                  border: formData.notification_type === 'email'
                    ? '3px solid #00E5FF'
                    : '2px solid var(--border)',
                  background: formData.notification_type === 'email'
                    ? 'linear-gradient(135deg, rgba(0, 229, 255, 0.1), rgba(0, 229, 255, 0.05))'
                    : 'var(--bg-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: formData.notification_type === 'email'
                    ? '0 0 20px rgba(0, 229, 255, 0.3)'
                    : 'none'
                }}
              >
                <span style={{ fontSize: '2rem' }}>📧</span>
                <span style={{
                  fontWeight: 600,
                  color: formData.notification_type === 'email' ? '#00E5FF' : 'var(--text-primary)'
                }}>Email</span>
              </button>

              {/* SMS Option */}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, notification_type: 'sms' })}
                style={{
                  flex: 1,
                  padding: '1rem',
                  borderRadius: '12px',
                  border: formData.notification_type === 'sms'
                    ? '3px solid #D500F9'
                    : '2px solid var(--border)',
                  background: formData.notification_type === 'sms'
                    ? 'linear-gradient(135deg, rgba(213, 0, 249, 0.1), rgba(213, 0, 249, 0.05))'
                    : 'var(--bg-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: formData.notification_type === 'sms'
                    ? '0 0 20px rgba(213, 0, 249, 0.3)'
                    : 'none'
                }}
              >
                <span style={{ fontSize: '2rem' }}>💬</span>
                <span style={{
                  fontWeight: 600,
                  color: formData.notification_type === 'sms' ? '#D500F9' : 'var(--text-primary)'
                }}>SMS</span>
              </button>

              {/* Push Option */}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, notification_type: 'push' })}
                style={{
                  flex: 1,
                  padding: '1rem',
                  borderRadius: '12px',
                  border: formData.notification_type === 'push'
                    ? '3px solid #00E676'
                    : '2px solid var(--border)',
                  background: formData.notification_type === 'push'
                    ? 'linear-gradient(135deg, rgba(0, 230, 118, 0.1), rgba(0, 230, 118, 0.05))'
                    : 'var(--bg-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: formData.notification_type === 'push'
                    ? '0 0 20px rgba(0, 230, 118, 0.3)'
                    : 'none'
                }}
              >
                <span style={{ fontSize: '2rem' }}>🔔</span>
                <span style={{
                  fontWeight: 600,
                  color: formData.notification_type === 'push' ? '#00E676' : 'var(--text-primary)'
                }}>Push</span>
              </button>
            </div>
          </div>

          {/* Transaction Link */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Link to Transaction (Optional)
            </label>
            <select
              className="form-select"
              value={formData.transaction_id}
              onChange={(e) => setFormData({ ...formData, transaction_id: e.target.value })}
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%'
              }}
            >
              <option value="">None</option>
              {transactions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.description} - {formatCurrency(t.amount)}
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
              {editingReminder ? 'Update Reminder' : 'Create Reminder'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Reminders;

