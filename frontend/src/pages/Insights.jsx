import { useState, useEffect } from 'react';
import { FiRefreshCw, FiAlertCircle, FiInfo, FiCheckCircle, FiX, FiTrendingUp } from 'react-icons/fi';
import { insightsAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const Insights = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const { formatDate, showNotification } = useApp();

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      const res = await insightsAPI.getAll({ unread_only: false });
      setInsights(res.data.data.insights || []);
    } catch (err) {
      showNotification('Failed to fetch insights', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      showNotification('Generating insights...', 'info');
      const res = await insightsAPI.generate();
      showNotification('Insights generated successfully', 'success');
      setInsights(res.data.data.insights || []);
      fetchInsights();
    } catch (err) {
      showNotification('Failed to generate insights', 'error');
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await insightsAPI.markRead(id);
      fetchInsights();
      showNotification('Marked as read', 'success');
    } catch (err) {
      showNotification('Failed to update insight', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await insightsAPI.delete(id);
      showNotification('Insight deleted', 'success');
      fetchInsights();
    } catch (err) {
      showNotification('Failed to delete insight', 'error');
    }
  };

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 'high':
        return {
          icon: <FiAlertCircle size={24} />,
          color: '#ef4444',
          bgGradient: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.1))',
          borderColor: 'rgba(239, 68, 68, 0.3)',
          label: 'High Priority'
        };
      case 'medium':
        return {
          icon: <FiInfo size={24} />,
          color: '#f59e0b',
          bgGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(217, 119, 6, 0.1))',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          label: 'Medium Priority'
        };
      default:
        return {
          icon: <FiCheckCircle size={24} />,
          color: '#10b981',
          bgGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1))',
          borderColor: 'rgba(16, 185, 129, 0.3)',
          label: 'Low Priority'
        };
    }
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
          Financial Insights
        </h1>
        <button
          className="btn btn-primary"
          onClick={handleGenerate}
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
          <FiRefreshCw size={20} /> Generate Insights
        </button>
      </div>

      {/* Insights Container */}
      <div>
        {insights.length === 0 ? (
          <div className="card" style={{
            padding: '4rem 2rem',
            textAlign: 'center'
          }}>
            <FiTrendingUp size={64} style={{
              color: 'var(--text-secondary)',
              opacity: 0.3,
              marginBottom: '1.5rem'
            }} />
            <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>
              No Insights Available
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Click "Generate Insights" to create personalized financial insights based on your spending patterns.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {insights.map((insight) => {
              const priorityConfig = getPriorityConfig(insight.priority);

              return (
                <div
                  key={insight.id}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    background: priorityConfig.bgGradient,
                    border: `2px solid ${priorityConfig.borderColor}`,
                    borderLeft: `6px solid ${priorityConfig.color}`,
                    position: 'relative'
                  }}
                >
                  {/* Unread Indicator */}
                  {!insight.is_read && (
                    <div style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: priorityConfig.color,
                      boxShadow: `0 0 10px ${priorityConfig.color}`
                    }} />
                  )}

                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                      <div style={{ color: priorityConfig.color }}>
                        {priorityConfig.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{
                          margin: 0,
                          marginBottom: '0.5rem',
                          fontSize: '1.25rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)'
                        }}>
                          {insight.title}
                        </h3>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: priorityConfig.color,
                            color: 'white'
                          }}>
                            {priorityConfig.label}
                          </span>
                          {insight.category && (
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              background: 'var(--bg-secondary)',
                              color: 'var(--text-secondary)',
                              border: '1px solid var(--border)'
                            }}>
                              {insight.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                      {!insight.is_read && (
                        <button
                          onClick={() => handleMarkRead(insight.id)}
                          title="Mark as Read"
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
                            e.currentTarget.style.borderColor = '#10b981';
                            e.currentTarget.style.color = '#10b981';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--bg-secondary)';
                            e.currentTarget.style.borderColor = 'var(--border)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                          }}
                        >
                          <FiCheckCircle size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(insight.id)}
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
                        <FiX size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Message */}
                  <p style={{
                    margin: '0 0 1rem 0',
                    color: 'var(--text-secondary)',
                    fontSize: '1rem',
                    lineHeight: '1.6',
                    paddingLeft: '2.5rem'
                  }}>
                    {insight.message}
                  </p>

                  {/* Footer */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingLeft: '2.5rem'
                  }}>
                    <div style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      fontStyle: 'italic'
                    }}>
                      {formatDate(insight.created_at)}
                    </div>
                    {insight.action_url && (
                      <a
                        href={insight.action_url}
                        style={{
                          padding: '0.5rem 1rem',
                          borderRadius: '8px',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          background: priorityConfig.color,
                          color: 'white',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        View Details
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Insights;

