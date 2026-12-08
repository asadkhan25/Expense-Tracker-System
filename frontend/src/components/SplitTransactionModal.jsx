import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';
import { splitTransactionsAPI } from '../services/api';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

const SplitTransactionModal = ({ show, onClose, transaction, onUpdate }) => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(false);
  const { formatCurrency, showNotification } = useApp();

  useEffect(() => {
    if (show && transaction) {
      fetchSplitData();
    }
  }, [show, transaction]);

  const fetchSplitData = async () => {
    try {
      const res = await splitTransactionsAPI.getByTransaction(transaction.id);
      setParticipants(res.data.data.participants || []);
    } catch (err) {
      // No split exists yet
      setParticipants([]);
    }
  };

  const handleAddParticipant = () => {
    setParticipants([
      ...participants,
      { name: '', email: '', amount: '', is_paid: false },
    ]);
  };

  const handleRemoveParticipant = (index) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const handleParticipantChange = (index, field, value) => {
    const updated = [...participants];
    updated[index][field] = value;
    setParticipants(updated);
  };

  const handleSave = async () => {
    const totalSplit = participants.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
    const transactionAmount = parseFloat(transaction.amount);

    if (Math.abs(totalSplit - transactionAmount) > 0.01) {
      showNotification(`Split amounts (${totalSplit}) must equal transaction amount (${transactionAmount})`, 'error');
      return;
    }

    try {
      await splitTransactionsAPI.create(transaction.id, {
        participants: participants.map(p => ({
          name: p.name,
          email: p.email,
          amount: parseFloat(p.amount),
        })),
      });
      showNotification('Split transaction saved successfully', 'success');
      onUpdate();
      onClose();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save split transaction', 'error');
    }
  };

  const handleMarkPaid = async (participantId) => {
    try {
      await splitTransactionsAPI.markPaid(transaction.id, participantId);
      showNotification('Marked as paid', 'success');
      fetchSplitData();
      onUpdate();
    } catch (err) {
      showNotification('Failed to update', 'error');
    }
  };

  const remainingAmount = parseFloat(transaction.amount) - participants.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

  return (
    <Modal isOpen={show} onClose={onClose} title="Split Transaction">
      <div style={{ marginBottom: '16px' }}>
        <strong>Transaction Amount:</strong> {formatCurrency(transaction.amount)}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <button className="btn btn-secondary" onClick={handleAddParticipant}>
          <FiPlus /> Add Participant
        </button>
      </div>

      <div style={{ marginBottom: '16px', maxHeight: '300px', overflowY: 'auto' }}>
        {participants.map((participant, index) => (
          <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Name"
              value={participant.name}
              onChange={(e) => handleParticipantChange(index, 'name', e.target.value)}
              style={{ flex: 2 }}
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={participant.email || ''}
              onChange={(e) => handleParticipantChange(index, 'email', e.target.value)}
              style={{ flex: 2 }}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Amount"
              value={participant.amount}
              onChange={(e) => handleParticipantChange(index, 'amount', e.target.value)}
              style={{ flex: 1 }}
            />
            {participant.id && (
              <button
                className={`btn-icon ${participant.is_paid ? 'btn-success' : ''}`}
                onClick={() => !participant.is_paid && handleMarkPaid(participant.id)}
                title={participant.is_paid ? 'Paid' : 'Mark as Paid'}
              >
                <FiCheck />
              </button>
            )}
            <button
              className="btn-icon btn-danger"
              onClick={() => handleRemoveParticipant(index)}
            >
              <FiTrash2 />
            </button>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
        <div><strong>Remaining:</strong> {formatCurrency(remainingAmount)}</div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Save Split
        </button>
      </div>
    </Modal>
  );
};

export default SplitTransactionModal;

