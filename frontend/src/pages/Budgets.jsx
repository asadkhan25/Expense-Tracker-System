import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiPieChart } from 'react-icons/fi';
import { budgetsAPI, categoriesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [formData, setFormData] = useState({
    category_id: '',
    amount: '',
    period: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
  });
  const { formatCurrency } = useApp();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [budgetsRes, categoriesRes] = await Promise.all([
        budgetsAPI.getAll(),
        categoriesAPI.getAll('expense'),
      ]);
      setBudgets(budgetsRes.data.data.budgets || []);
      setCategories(categoriesRes.data.data.categories || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBudget) {
        await budgetsAPI.update(editingBudget.id, formData);
      } else {
        await budgetsAPI.create(formData);
      }
      fetchData();
      closeModal();
    } catch (err) {
      console.error('Failed to save budget:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;
    try {
      await budgetsAPI.delete(id);
      fetchData();
    } catch (err) {
      console.error('Failed to delete budget:', err);
    }
  };

  const openModal = (budget = null) => {
    if (budget) {
      setEditingBudget(budget);
      setFormData({
        category_id: budget.category_id,
        amount: budget.amount,
        period: budget.period || 'monthly',
        start_date: budget.start_date?.split('T')[0] || '',
        end_date: budget.end_date?.split('T')[0] || '',
      });
    } else {
      setEditingBudget(null);
      setFormData({
        category_id: '',
        amount: '',
        period: 'monthly',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBudget(null);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent || 0), 0);

  return (
    <div>
      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="card stat-card">
          <div className="stat-icon balance">
            <FiPieChart />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(totalBudget)}</h3>
            <p>Total Budget</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon expense">
            <FiPieChart />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(totalSpent)}</h3>
            <p>Total Spent</p>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon income">
            <FiPieChart />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(totalBudget - totalSpent)}</h3>
            <p>Remaining</p>
          </div>
        </div>
        <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <FiPlus /> Add Budget
          </button>
        </div>
      </div>

      {/* Budgets List */}
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : budgets.length > 0 ? (
        <div className="grid-2">
          {budgets.map((budget) => {
            const percentage = budget.percentage || (budget.spent / budget.amount) * 100;
            const progressClass = budget.status === 'exceeded' ? 'danger' : budget.status === 'warning' ? 'warning' : 'success';
            const remaining = budget.amount - budget.spent;

            return (
              <div key={budget.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                      {budget.category_name || 'Uncategorized'}
                    </h3>
                    <span className="badge badge-primary">{budget.period || 'monthly'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => openModal(budget)}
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
                      onClick={() => handleDelete(budget.id)}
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
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {formatCurrency(budget.spent)} spent
                    </span>
                    <span style={{ fontWeight: 600 }}>
                      {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${progressClass}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {percentage.toFixed(0)}% used
                  </span>
                  <span className={remaining >= 0 ? 'amount income' : 'amount expense'}>
                    {remaining >= 0 ? `${formatCurrency(remaining)} left` : `${formatCurrency(Math.abs(remaining))} over`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <FiPieChart size={48} />
            <p>No budgets yet. Create your first budget!</p>
          </div>
        </div>
      )}

      {/* Budget Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingBudget ? 'Edit Budget' : 'Add Budget'}
        size="large"
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingBudget ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Left Column */}
            <div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Budget Amount</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  step="0.01"
                  min="0"
                  placeholder="e.g. 500.00"
                  required
                />
              </div>
            </div>

            {/* Right Column */}
            <div>
              <div className="form-group">
                <label className="form-label">Period</label>
                <select
                  className="form-select"
                  value={formData.period}
                  onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                >
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Budgets;
