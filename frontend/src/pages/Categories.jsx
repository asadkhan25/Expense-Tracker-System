import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiFolder, FiBriefcase, FiTrendingUp, FiSmartphone, FiCoffee, FiShoppingCart, FiHome, FiCreditCard, FiActivity, FiMapPin, FiGift, FiMonitor, FiCpu, FiBook, FiFilm, FiHeart, FiMusic } from 'react-icons/fi';
import * as FeatherIcons from 'react-icons/fi';
import { categoriesAPI } from '../services/api';
import Modal from '../components/Modal';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [filterType, setFilterType] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    type: 'expense',
    icon: 'FiFolder',
    color: '#00E5FF',
  });

  // Available icons for selection
  const availableIcons = [
    'FiFolder', 'FiBriefcase', 'FiTrendingUp', 'FiHome', 'FiShoppingCart',
    'FiCoffee', 'FiSmartphone', 'FiCreditCard', 'FiActivity', 'FiMapPin',
    'FiGift', 'FiMonitor', 'FiCpu', 'FiBook', 'FiFilm', 'FiHeart', 'FiMusic'
  ];

  // Neon colors palette
  const colors = [
    '#00E5FF', // Cyan
    '#D500F9', // Purple
    '#FF4081', // Pink
    '#1DE9B6', // Teal
    '#FFD740', // Amber
    '#7C4DFF', // Deep Purple
    '#FF6E40', // Deep Orange
    '#69F0AE'  // Light Green
  ];

  useEffect(() => {
    fetchCategories();
  }, [filterType]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await categoriesAPI.getAll(filterType || undefined);
      setCategories(response.data.data.categories || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoriesAPI.update(editingCategory.id, formData);
      } else {
        await categoriesAPI.create(formData);
      }
      fetchCategories();
      closeModal();
    } catch (err) {
      console.error('Failed to save category:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await categoriesAPI.delete(id);
      fetchCategories();
    } catch (err) {
      console.error('Failed to delete category:', err);
    }
  };

  const openModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        name: category.name,
        type: category.type,
        icon: category.icon || 'FiFolder',
        color: category.color || '#00E5FF',
      });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        type: 'expense',
        icon: 'FiFolder',
        color: '#00E5FF',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCategory(null);
  };

  // Helper to render dynamic icon
  const renderIcon = (iconName) => {
    // Handle raw names like 'laptop' -> 'FiMonitor' mapping or direct Fi names
    // If the data has raw names, we try to map them or default to Folder
    let IconComponent = FeatherIcons[iconName];

    // Fallback mappings for legacy data if needed
    if (!IconComponent) {
      const mapping = {
        'laptop': FeatherIcons.FiMonitor,
        'trending-up': FeatherIcons.FiTrendingUp,
        'briefcase': FeatherIcons.FiBriefcase,
        'file-text': FeatherIcons.FiFileText,
        'book': FeatherIcons.FiBook,
        'film': FeatherIcons.FiFilm,
        'utensils': FeatherIcons.FiCoffee, // or generic food
        'heart': FeatherIcons.FiHeart,
        'home': FeatherIcons.FiHome
      };
      IconComponent = mapping[iconName] || FeatherIcons.FiFolder;
    }

    return <IconComponent />;
  };

  const incomeCategories = categories.filter((c) => c.type === 'income');
  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const CategoryList = ({ items, title }) => (
    <div className="card" style={{
      borderRadius: '16px',
      padding: '0',
      overflow: 'hidden',
      background: 'var(--bg-card)'
    }}>
      <div style={{
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-secondary)'
      }}>
        <h3 style={{
          margin: 0,
          fontSize: '1.1rem',
          fontWeight: 700,
          color: 'var(--text-primary)'
        }}>{title} ({items.length})</h3>
      </div>

      {items.length > 0 ? (
        <div style={{ padding: '0.5rem 0' }}>
          {items.map((category, index) => (
            <div
              key={category.id}
              className="category-item"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.5rem',
                borderBottom: index !== items.length - 1 ? '1px solid var(--border)' : 'none',
                transition: 'background 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: `${category.color || '#00E5FF'}15`,
                    color: category.color || '#00E5FF',
                    fontSize: '1.4rem',
                    boxShadow: `0 4px 10px ${category.color}20`
                  }}
                >
                  {renderIcon(category.icon)}
                </div>
                <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>{category.name}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => openModal(category)}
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
                  <FiEdit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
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
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          No {title.toLowerCase()} found
        </div>
      )}
    </div>
  );

  return (
    <div>
      {/* Header with Filter */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '4px', borderRadius: '12px' }}>
            {['', 'income', 'expense'].map((type) => (
              <button
                key={type || 'all'}
                className={`btn`}
                style={{
                  background: filterType === type ? '#fff' : 'transparent',
                  color: filterType === type ? '#0f172a' : '#64748b',
                  boxShadow: filterType === type ? '0 2px 5px rgba(0,0,0,0.05)' : 'none',
                  borderRadius: '10px',
                  padding: '0.5rem 1.25rem',
                  fontWeight: 600,
                  border: 'none',
                  textTransform: 'capitalize'
                }}
                onClick={() => setFilterType(type)}
              >
                {type || 'All'}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <FiPlus style={{ marginRight: '0.5rem' }} /> Add Category
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: '2rem' }}>
          {(filterType === '' || filterType === 'income') && (
            <CategoryList items={incomeCategories} title="Income Categories" />
          )}
          {(filterType === '' || filterType === 'expense') && (
            <CategoryList items={expenseCategories} title="Expense Categories" />
          )}
        </div>
      )}

      {/* Category Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        size="large"
        footer={
          <>
            <button className="btn" style={{ background: '#f1f5f9', color: '#64748b', border: 'none' }} onClick={closeModal}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingCategory ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block', color: '#1e293b', fontWeight: 500 }}>Category Name</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Freelance"
              required
              style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}
            />
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block', color: '#1e293b', fontWeight: 500 }}>Type</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block', color: '#1e293b', fontWeight: 500 }}>Icon</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))', gap: '0.75rem' }}>
              {availableIcons.map((iconName) => {
                const Icon = FeatherIcons[iconName];
                const isSelected = formData.icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    style={{
                      width: '48px',
                      height: '48px',
                      border: isSelected ? `2px solid ${formData.color}` : '1px solid #e2e8f0',
                      borderRadius: '12px',
                      background: isSelected ? `${formData.color}15` : '#fff',
                      color: isSelected ? formData.color : '#64748b',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => setFormData({ ...formData, icon: iconName })}
                  >
                    <Icon />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block', color: '#1e293b', fontWeight: 500 }}>Color</label>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: color,
                    border: formData.color === color ? '3px solid #fff' : '3px solid transparent',
                    boxShadow: formData.color === color ? `0 0 0 2px ${color}` : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Categories;
