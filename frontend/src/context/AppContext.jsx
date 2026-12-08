import { createContext, useContext, useState, useCallback } from 'react';
import { accountsAPI, categoriesAPI, transactionsAPI, budgetsAPI, goalsAPI } from '../services/api';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState({});
  const [notification, setNotification] = useState(null);

  // Accounts
  const fetchAccounts = useCallback(async () => {
    setLoading(prev => ({ ...prev, accounts: true }));
    try {
      const response = await accountsAPI.getAll();
      setAccounts(response.data.data.accounts || []);
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    }
    setLoading(prev => ({ ...prev, accounts: false }));
  }, []);

  // Categories
  const fetchCategories = useCallback(async (type) => {
    setLoading(prev => ({ ...prev, categories: true }));
    try {
      const response = await categoriesAPI.getAll(type);
      setCategories(response.data.data.categories || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
    setLoading(prev => ({ ...prev, categories: false }));
  }, []);

  // Transactions
  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(prev => ({ ...prev, transactions: true }));
    try {
      const response = await transactionsAPI.getAll(params);
      setTransactions(response.data.data.transactions || []);
      return response.data.data;
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    }
    setLoading(prev => ({ ...prev, transactions: false }));
  }, []);

  // Budgets
  const fetchBudgets = useCallback(async () => {
    setLoading(prev => ({ ...prev, budgets: true }));
    try {
      const response = await budgetsAPI.getAll();
      setBudgets(response.data.data.budgets || []);
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
    }
    setLoading(prev => ({ ...prev, budgets: false }));
  }, []);

  // Goals
  const fetchGoals = useCallback(async () => {
    setLoading(prev => ({ ...prev, goals: true }));
    try {
      const response = await goalsAPI.getAll();
      setGoals(response.data.data.goals || []);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    }
    setLoading(prev => ({ ...prev, goals: false }));
  }, []);

  // Format currency
  const formatCurrency = (amount, currency = 'USD') => {
    // Currency symbol mapping for better display
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'JPY': '¥',
      'INR': '₹',
      'PKR': 'Rs',
      'AUD': 'A$',
      'CAD': 'C$',
      'CHF': 'Fr',
      'CNY': '¥',
      'BRL': 'R$'
    };

    try {
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount || 0);

      return formatted;
    } catch (error) {
      // Fallback for unsupported currencies
      const symbol = currencySymbols[currency] || currency;
      const formattedAmount = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount || 0);
      return `${symbol}${formattedAmount}`;
    }
  };

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Show notification
  const showNotification = useCallback((message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  }, []);

  const value = {
    accounts,
    categories,
    transactions,
    budgets,
    goals,
    loading,
    fetchAccounts,
    fetchCategories,
    fetchTransactions,
    fetchBudgets,
    fetchGoals,
    formatCurrency,
    formatDate,
    showNotification,
    notification,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
      {notification && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 24px',
            borderRadius: '4px',
            backgroundColor:
              notification.type === 'success'
                ? '#10b981'
                : notification.type === 'error'
                  ? '#ef4444'
                  : notification.type === 'warning'
                    ? '#f59e0b'
                    : '#3b82f6',
            color: 'white',
            zIndex: 10000,
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            animation: 'slideIn 0.3s ease-out',
          }}
        >
          {notification.message}
        </div>
      )}
      <style>
        {`
          @keyframes slideIn {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </AppContext.Provider>
  );
};

export default AppContext;
