import { useState, useEffect } from 'react';
import { FiUpload, FiCamera, FiCheck } from 'react-icons/fi';
import { ocrAPI, transactionsAPI, accountsAPI, categoriesAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

const ReceiptScanner = ({ show, onClose, onTransactionCreated }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    account_id: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    amount: '',
  });
  const { showNotification } = useApp();

  useEffect(() => {
    if (show) {
      fetchData();
    }
  }, [show]);

  const fetchData = async () => {
    try {
      const [accountsRes, categoriesRes] = await Promise.all([
        accountsAPI.getAll(),
        categoriesAPI.getAll('expense'),
      ]);
      setAccounts(accountsRes.data.data.accounts || []);
      setCategories(categoriesRes.data.data.categories || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleProcess = async () => {
    if (!file) return;

    setProcessing(true);
    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const res = await ocrAPI.processReceipt(formData);
      const data = res.data.data.receipt_data;
      setExtractedData(data);

      // Pre-fill form with extracted data
      setFormData({
        account_id: '',
        category_id: '',
        date: data.date || new Date().toISOString().split('T')[0],
        description: data.merchant || '',
        amount: data.total || '',
      });

      showNotification('Receipt processed successfully', 'success');
    } catch (err) {
      showNotification('Failed to process receipt', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleCreateTransaction = async () => {
    if (!formData.account_id || !formData.amount) {
      showNotification('Please fill in required fields', 'error');
      return;
    }

    try {
      const transactionFormData = new FormData();
      transactionFormData.append('receipt', file);
      transactionFormData.append('account_id', formData.account_id);
      transactionFormData.append('category_id', formData.category_id);
      transactionFormData.append('date', formData.date);
      transactionFormData.append('description', formData.description);
      transactionFormData.append('amount', formData.amount);
      transactionFormData.append('type', 'expense');

      await ocrAPI.processAndCreate(transactionFormData);
      showNotification('Transaction created successfully', 'success');
      onTransactionCreated();
      onClose();
      resetForm();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to create transaction', 'error');
    }
  };

  const resetForm = () => {
    setFile(null);
    setPreview(null);
    setExtractedData(null);
    setFormData({
      account_id: '',
      category_id: '',
      date: new Date().toISOString().split('T')[0],
      description: '',
      amount: '',
    });
  };

  return (
    <Modal isOpen={show} onClose={onClose} title="Scan Receipt">
      <div>
        <div className="form-group">
          <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>Upload Receipt Image</label>
          <div className="upload-container">
            {preview ? (
              <div>
                <img src={preview} alt="Receipt preview" className="upload-preview-img" />
                <div>
                  <button className="btn btn-secondary" onClick={() => { setFile(null); setPreview(null); }}>
                    Change Image
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{
                  width: '64px',
                  height: '64px',
                  background: 'linear-gradient(135deg, #00E5FF 0%, #00B0FF 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.5rem auto',
                  boxShadow: '0 4px 15px rgba(0, 229, 255, 0.3)'
                }}>
                  <FiUpload size={32} color="white" />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  id="receipt-upload"
                />
                <label htmlFor="receipt-upload" className="btn btn-primary" style={{ cursor: 'pointer', padding: '0.8rem 1.5rem' }}>
                  <FiCamera /> Choose File / Camera
                </label>
                <p style={{ marginTop: '1rem', color: '#999', fontSize: '0.9rem' }}>Supports JPG, PNG</p>
              </div>
            )}
          </div>
        </div>

        {file && !extractedData && (
          <div className="form-group">
            <button
              className="btn btn-primary"
              onClick={handleProcess}
              disabled={processing}
            >
              {processing ? 'Processing...' : 'Process Receipt'}
            </button>
          </div>
        )}

        {extractedData && (
          <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
            <h4>Extracted Data:</h4>
            <p><strong>Merchant:</strong> {extractedData.merchant || 'N/A'}</p>
            <p><strong>Date:</strong> {extractedData.date || 'N/A'}</p>
            <p><strong>Total:</strong> ${extractedData.total || 'N/A'}</p>
            <p><strong>Tax:</strong> ${extractedData.tax || 'N/A'}</p>
          </div>
        )}

        {extractedData && (
          <form onSubmit={(e) => { e.preventDefault(); handleCreateTransaction(); }}>
            <div className="form-group">
              <label>Account *</label>
              <select
                value={formData.account_id}
                onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                required
              >
                <option value="">Select Account</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Amount *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <FiCheck /> Create Transaction
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default ReceiptScanner;

