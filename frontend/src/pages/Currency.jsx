import { useState, useEffect } from 'react';
import { FiRefreshCw, FiDollarSign } from 'react-icons/fi';
import { currencyAPI, accountsAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const Currency = () => {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('PKR');
  const [amount, setAmount] = useState('100');
  const [convertedAmount, setConvertedAmount] = useState(null);
  const [rate, setRate] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [convertedAccounts, setConvertedAccounts] = useState(null);
  const [targetCurrency, setTargetCurrency] = useState('PKR');
  const { formatCurrency, showNotification } = useApp();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await accountsAPI.getAll();
      setAccounts(res.data.data.accounts || []);
    } catch (err) {
      showNotification('Failed to fetch accounts', 'error');
    }
  };

  const handleConvert = async () => {
    try {
      const res = await currencyAPI.convert({
        amount,
        from_currency: fromCurrency,
        to_currency: toCurrency,
      });
      setConvertedAmount(res.data.data.converted_amount);
      setRate(res.data.data.exchange_rate);
    } catch (err) {
      showNotification('Failed to convert currency', 'error');
    }
  };

  const handleConvertAccounts = async () => {
    try {
      const res = await currencyAPI.convertAccounts(targetCurrency);
      setConvertedAccounts(res.data.data);
      showNotification(`All accounts converted to ${targetCurrency}`, 'success');
    } catch (err) {
      showNotification('Failed to convert accounts', 'error');
    }
  };

  // Added PKR to the currencies list
  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'PKR', 'BRL'];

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
          Currency Converter
        </h1>
      </div>

      {/* Converter Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '1.5rem',
        marginBottom: '1.5rem'
      }}>
        {/* Currency Converter Card */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{
            marginBottom: '1.5rem',
            fontSize: '1.25rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            💱 Currency Converter
          </h3>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%',
                fontSize: '1rem'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                From
              </label>
              <select
                value={fromCurrency}
                onChange={(e) => setFromCurrency(e.target.value)}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%',
                  fontSize: '1rem'
                }}
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr}>{curr}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
                To
              </label>
              <select
                value={toCurrency}
                onChange={(e) => setToCurrency(e.target.value)}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '2px solid var(--border)',
                  width: '100%',
                  fontSize: '1rem'
                }}
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr}>{curr}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleConvert}
            style={{
              width: '100%',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <FiRefreshCw size={20} /> Convert
          </button>

          {convertedAmount && rate && (
            <div style={{
              marginTop: '1.5rem',
              padding: '1.25rem',
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
              borderRadius: '12px',
              border: '2px solid rgba(102, 126, 234, 0.3)'
            }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Result
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.75rem' }}>
                {formatCurrency(convertedAmount, toCurrency)}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                Exchange Rate: 1 {fromCurrency} = {rate.toFixed(6)} {toCurrency}
              </div>
            </div>
          )}
        </div>

        {/* Convert All Accounts Card */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{
            marginBottom: '1.5rem',
            fontSize: '1.25rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            🏦 Convert All Accounts
          </h3>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'block' }}>
              Target Currency
            </label>
            <select
              value={targetCurrency}
              onChange={(e) => setTargetCurrency(e.target.value)}
              style={{
                padding: '0.75rem',
                borderRadius: '8px',
                border: '2px solid var(--border)',
                width: '100%',
                fontSize: '1rem'
              }}
            >
              {currencies.map((curr) => (
                <option key={curr} value={curr}>{curr}</option>
              ))}
            </select>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleConvertAccounts}
            style={{
              width: '100%',
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #00E5FF 0%, #00B8D4 100%)',
              border: 'none',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <FiRefreshCw size={20} /> Convert Accounts
          </button>

          {convertedAccounts && (
            <div style={{ marginTop: '1.5rem' }}>
              <div style={{
                padding: '1rem',
                background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.1), rgba(0, 184, 212, 0.1))',
                borderRadius: '12px',
                border: '2px solid rgba(0, 229, 255, 0.3)',
                marginBottom: '1rem'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  Total Balance
                </div>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#00E5FF' }}>
                  {formatCurrency(convertedAccounts.total_balance, targetCurrency)}
                </div>
              </div>

              <div style={{
                maxHeight: '300px',
                overflowY: 'auto',
                border: '2px solid var(--border)',
                borderRadius: '12px',
                padding: '0.5rem'
              }}>
                {convertedAccounts.accounts.map((acc, index) => (
                  <div
                    key={acc.id}
                    style={{
                      padding: '1rem',
                      borderBottom: index < convertedAccounts.accounts.length - 1 ? '1px solid var(--border)' : 'none',
                      transition: 'background 0.2s ease'
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                      {acc.name}
                    </div>
                    <div style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span>{formatCurrency(acc.original_balance, acc.original_currency)}</span>
                      <span>→</span>
                      <span style={{ fontWeight: 600, color: '#00E5FF' }}>
                        {formatCurrency(acc.converted_balance, targetCurrency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Currency;

