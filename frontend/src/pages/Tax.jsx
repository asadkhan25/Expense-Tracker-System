import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiPercent } from 'react-icons/fi';
import { taxAPI, categoriesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const Tax = () => {
  const [taxCategories, setTaxCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [estimatedTax, setEstimatedTax] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [taxYear, setTaxYear] = useState(new Date().getFullYear());
  const [editingTaxCategory, setEditingTaxCategory] = useState(null);
  const [formData, setFormData] = useState({
    category_id: '',
    tax_year: new Date().getFullYear(),
    tax_deductible: false,
    deduction_type: '',
    deduction_percentage: '',
  });
  const { formatCurrency, showNotification } = useApp();

  useEffect(() => {
    fetchData();
  }, [taxYear]);

  const fetchData = async () => {
    try {
      const [taxCategoriesRes, summaryRes, categoriesRes, estimatedRes] = await Promise.all([
        taxAPI.getCategories({ tax_year: taxYear }),
        taxAPI.getSummary({ tax_year: taxYear }),
        categoriesAPI.getAll(),
        taxAPI.calculateEstimated({ tax_year: taxYear }),
      ]);
      setTaxCategories(taxCategoriesRes.data.data.taxCategories || []);
      setSummary(summaryRes.data.data);
      setCategories(categoriesRes.data.data.categories || []);
      setEstimatedTax(estimatedRes.data.data);
    } catch (err) {
      showNotification('Failed to fetch tax data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTaxCategory) {
        await taxAPI.updateCategory(editingTaxCategory.id, formData);
        showNotification('Tax category updated successfully', 'success');
      } else {
        await taxAPI.createCategory(formData);
        showNotification('Tax category created successfully', 'success');
      }
      setShowModal(false);
      setEditingTaxCategory(null);
      resetForm();
      fetchData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save tax category', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this tax category?')) return;
    try {
      await taxAPI.deleteCategory(id);
      showNotification('Tax category deleted successfully', 'success');
      fetchData();
    } catch (err) {
      showNotification('Failed to delete tax category', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      category_id: '',
      tax_year: taxYear,
      tax_deductible: false,
      deduction_type: '',
      deduction_percentage: '',
    });
  };

  const openModal = (taxCategory = null) => {
    if (taxCategory) {
      setEditingTaxCategory(taxCategory);
      setFormData({
        category_id: taxCategory.category_id,
        tax_year: taxCategory.tax_year,
        tax_deductible: taxCategory.tax_deductible,
        deduction_type: taxCategory.deduction_type || '',
        deduction_percentage: taxCategory.deduction_percentage || '',
      });
    } else {
      setEditingTaxCategory(null);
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
          <FiDollarSign size={32} style={{ color: 'var(--primary)' }} />
          Tax Management
        </h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            value={taxYear}
            onChange={(e) => setTaxYear(parseInt(e.target.value))}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              border: '2px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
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
            <FiPlus size={20} /> Add Tax Category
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
          {/* Total Income Card */}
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
              background: 'linear-gradient(135deg, #00E676 0%, #00C853 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem'
            }}>
              💵
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.25rem',
                fontWeight: 600
              }}>
                Total Income
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                {formatCurrency(summary.total_income)}
              </div>
            </div>
          </div>

          {/* Deductible Expenses Card */}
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
              📝
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                marginBottom: '0.25rem',
                fontWeight: 600
              }}>
                Deductible Expenses
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                {formatCurrency(summary.total_deductible_expenses)}
              </div>
            </div>
          </div>

          {/* Taxable Income Card */}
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
                Taxable Income
              </div>
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                {formatCurrency(summary.taxable_income)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Estimated Tax Card */}
      {estimatedTax && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <FiPercent size={24} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
              Estimated Tax ({estimatedTax.tax_year})
            </h3>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1.5rem',
            marginBottom: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Tax Rate
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {(estimatedTax.tax_rate * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Estimated Tax
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
                {formatCurrency(estimatedTax.estimated_tax)}
              </div>
            </div>
          </div>
          <div style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            fontStyle: 'italic',
            padding: '0.75rem',
            background: 'rgba(102, 126, 234, 0.1)',
            borderRadius: '8px'
          }}>
            {estimatedTax.note}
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
        <div style={{ padding: '1.5rem 1.5rem 1rem 1.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Tax Categories</h3>
        </div>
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
              }}>CATEGORY</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>DEDUCTIBLE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>DEDUCTION TYPE</th>
              <th style={{
                padding: '1.25rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-secondary)'
              }}>PERCENTAGE</th>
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
            {taxCategories.length === 0 ? (
              <tr>
                <td colSpan="5" style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'var(--text-secondary)',
                  fontSize: '1rem'
                }}>
                  <FiDollarSign size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                  <p>No tax categories found</p>
                </td>
              </tr>
            ) : (
              taxCategories.map((taxCat) => (
                <tr key={taxCat.id} style={{
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.2s ease'
                }}>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)'
                  }}>
                    {taxCat.category_name}
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <span style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      background: taxCat.tax_deductible
                        ? 'rgba(0, 230, 118, 0.1)'
                        : 'rgba(156, 163, 175, 0.1)',
                      color: taxCat.tax_deductible ? '#00E676' : 'var(--text-secondary)'
                    }}>
                      {taxCat.tax_deductible ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)',
                    textTransform: 'capitalize'
                  }}>
                    {taxCat.deduction_type || 'N/A'}
                  </td>
                  <td style={{
                    padding: '1.25rem 1.5rem',
                    color: 'var(--text-secondary)'
                  }}>
                    {taxCat.deduction_percentage ? `${taxCat.deduction_percentage}%` : 'N/A'}
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button
                        onClick={() => openModal(taxCat)}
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
                        onClick={() => handleDelete(taxCat.id)}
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
        title={editingTaxCategory ? 'Edit Tax Category' : 'Add Tax Category'}
        style={{ maxWidth: '750px' }}
      >
        <form onSubmit={handleSubmit}>
          {/* Row 1: Category and Tax Year */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Category *
              </label>
              <select
                className="form-select"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                required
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
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                Tax Year *
              </label>
              <input
                type="number"
                className="form-input"
                value={formData.tax_year}
                onChange={(e) => setFormData({ ...formData, tax_year: parseInt(e.target.value) })}
                required
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%'
                }}
              />
            </div>
          </div>

          {/* Row 2: Tax Deductible Checkbox */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer',
              padding: '1rem',
              background: 'var(--bg-secondary)',
              borderRadius: '8px',
              border: '2px solid var(--border)',
              transition: 'all 0.2s ease'
            }}>
              <input
                type="checkbox"
                checked={formData.tax_deductible}
                onChange={(e) => setFormData({ ...formData, tax_deductible: e.target.checked })}
                style={{
                  width: '20px',
                  height: '20px',
                  cursor: 'pointer'
                }}
              />
              <span style={{ fontWeight: 600, fontSize: '1rem' }}>
                Tax Deductible
              </span>
            </label>
          </div>

          {/* Conditional: Deduction Fields */}
          {formData.tax_deductible && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div className="form-group">
                <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                  Deduction Type
                </label>
                <select
                  className="form-select"
                  value={formData.deduction_type}
                  onChange={(e) => setFormData({ ...formData, deduction_type: e.target.value })}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '2px solid var(--border)',
                    width: '100%'
                  }}
                >
                  <option value="">Select Type</option>
                  <option value="standard">Standard</option>
                  <option value="itemized">Itemized</option>
                  <option value="business">Business</option>
                  <option value="medical">Medical</option>
                  <option value="charitable">Charitable</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                  Deduction Percentage
                </label>
                <input
                  type="number"
                  className="form-input"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.deduction_percentage}
                  onChange={(e) => setFormData({ ...formData, deduction_percentage: e.target.value })}
                  placeholder="e.g., 100"
                  style={{
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '2px solid var(--border)',
                    width: '100%'
                  }}
                />
              </div>
            </div>
          )}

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
              {editingTaxCategory ? 'Update Tax Category' : 'Create Tax Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Tax;

