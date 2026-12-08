import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTarget, FiDollarSign } from 'react-icons/fi';
import { goalsAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [contributionAmount, setContributionAmount] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    target_amount: '',
    current_amount: '',
    deadline: '',
    icon: '🎯',
    color: '#6366f1',
  });
  const { formatCurrency, formatDate } = useApp();

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const response = await goalsAPI.getAll();
      setGoals(response.data.data.goals || []);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        await goalsAPI.update(editingGoal.id, formData);
      } else {
        await goalsAPI.create(formData);
      }
      fetchGoals();
      closeModal();
    } catch (err) {
      console.error('Failed to save goal:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    try {
      await goalsAPI.delete(id);
      fetchGoals();
    } catch (err) {
      console.error('Failed to delete goal:', err);
    }
  };

  const handleContribute = async () => {
    if (!selectedGoal || !contributionAmount) return;
    try {
      await goalsAPI.addContribution(selectedGoal.id, Number(contributionAmount));
      fetchGoals();
      closeContributeModal();
    } catch (err) {
      console.error('Failed to add contribution:', err);
    }
  };

  const openModal = (goal = null) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        title: goal.title || goal.name,
        target_amount: goal.target_amount,
        current_amount: goal.current_amount || 0,
        deadline: goal.deadline?.split('T')[0] || '',
        icon: goal.icon || '🎯',
        color: goal.color || '#6366f1',
      });
    } else {
      setEditingGoal(null);
      setFormData({
        title: '',
        target_amount: '',
        current_amount: '',
        deadline: '',
        icon: '🎯',
        color: '#6366f1',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingGoal(null);
  };

  const openContributeModal = (goal) => {
    setSelectedGoal(goal);
    setContributionAmount('');
    setShowContributeModal(true);
  };

  const closeContributeModal = () => {
    setShowContributeModal(false);
    setSelectedGoal(null);
    setContributionAmount('');
  };

  const totalSaved = goals.reduce((sum, g) => sum + Number(g.current_amount || 0), 0);
  const totalTarget = goals.reduce((sum, g) => sum + Number(g.target_amount || 0), 0);

  return (
    <div>
      {/* Summary */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-icon savings">
            <FiTarget />
          </div>
          <div className="stat-info">
            <h3>{goals.length}</h3>
            <p>Active Goals</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon income">
            <FiDollarSign />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(totalSaved)}</h3>
            <p>Total Saved</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon balance">
            <FiTarget />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(totalTarget)}</h3>
            <p>Total Target</p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <FiPlus /> Add Goal
          </button>
        </div>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : goals.length > 0 ? (
        <div className="grid-2">
          {goals.map((goal) => {
            const percentage = (goal.current_amount / goal.target_amount) * 100;
            const remaining = goal.target_amount - goal.current_amount;
            const isCompleted = percentage >= 100;

            return (
              <div key={goal.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{goal.title || goal.name}</h3>
                    {goal.deadline && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Target: {formatDate(goal.deadline)}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => openModal(goal)}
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
                      <FiEdit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(goal.id)}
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
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '1.25rem' }}>
                      {formatCurrency(goal.current_amount)}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      of {formatCurrency(goal.target_amount)}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: '12px' }}>
                    <div
                      className={`progress-fill ${isCompleted ? 'success' : 'primary'}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {percentage.toFixed(0)}% complete
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {isCompleted ? '🎉 Goal reached!' : `${formatCurrency(remaining)} to go`}
                    </span>
                  </div>
                </div>

                {!isCompleted && (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', background: 'linear-gradient(90deg, #00E5FF, #22c55e)', border: 'none' }}
                    onClick={() => openContributeModal(goal)}
                  >
                    <FiDollarSign /> Add Contribution
                  </button>
                )}
                {isCompleted && (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '0.75rem',
                      background: 'rgba(34, 197, 94, 0.1)',
                      borderRadius: '0.5rem',
                      color: 'var(--success)',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Goal Completed!
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <FiTarget size={48} />
            <p>No savings goals yet. Create your first goal!</p>
          </div>
        </div>
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingGoal ? 'Edit Goal' : 'Add Goal'}
        size="large"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingGoal ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Left Column */}
            <div>
              <div className="form-group">
                <label className="form-label">Goal Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Emergency Fund"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Target Amount</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.target_amount}
                    onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Amount</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.current_amount}
                    onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Target Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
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
                  {['🎯', '💰', '🏠', '🚗', '✈️', '🎓', '💍', '🏖️', '💎', '🎁', '🌟', '⚡', '🔥', '💫', '🚀', '🎨', '🎭', '🎪', '🎬', '🎮'].map((icon) => (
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

      {/* Contribute Modal */}
      <Modal
        isOpen={showContributeModal}
        onClose={closeContributeModal}
        title={`Contribute to ${selectedGoal?.title || selectedGoal?.name}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeContributeModal}>Cancel</button>
            <button className="btn btn-success" onClick={handleContribute}>
              Add Contribution
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Contribution Amount</label>
          <input
            type="number"
            className="form-input"
            value={contributionAmount}
            onChange={(e) => setContributionAmount(e.target.value)}
            step="0.01"
            min="0"
            placeholder="0.00"
            autoFocus
          />
        </div>
        {selectedGoal && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Current: {formatCurrency(selectedGoal.current_amount)} / {formatCurrency(selectedGoal.target_amount)}
          </p>
        )}
      </Modal>
    </div>
  );
};

export default Goals;
