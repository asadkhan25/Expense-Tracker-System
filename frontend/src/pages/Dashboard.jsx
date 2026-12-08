import { useState, useEffect } from 'react';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiTarget, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { dashboardAPI } from '../services/api';
import { useApp } from '../context/AppContext';

// Collapsible Section Component
// Collapsible Section Component
const CollapsibleSection = ({ title, isOpen, onToggle, children }) => (
  <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
    <div
      className="card-header"
      onClick={onToggle}
      style={{
        padding: '1.5rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: isOpen ? '#00E5FF' : 'transparent',
        backgroundImage: isOpen ? 'linear-gradient(90deg, #00E5FF 0%, #D500F9 100%)' : 'none', // Cyan to Neon Purple
        boxShadow: isOpen ? '0 4px 20px rgba(213, 0, 249, 0.3)' : 'none',
        color: isOpen ? '#000000' : 'var(--text-primary)', // Black when open
        borderRadius: isOpen ? '16px 16px 0 0' : '16px',
        transition: 'all 0.3s ease'
      }}
    >
      <h3 className="card-title" style={{ fontSize: '1.25rem', margin: 0, fontWeight: isOpen ? 700 : 600, color: 'inherit' }}>{title}</h3>
      <div style={{ fontSize: '1.5rem', color: isOpen ? '#000000' : 'var(--text-secondary)' }}>
        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
      </div>
    </div>
    <div
      style={{
        display: 'grid',
        gridTemplateRows: isOpen ? '1fr' : '0fr',
        transition: 'grid-template-rows 2.5s ease-out', // Slow smooth transition as requested
      }}
    >
      <div style={{ overflow: 'hidden' }}>
        <div style={{ padding: '0 1.5rem 1.5rem 1.5rem', opacity: isOpen ? 1 : 0, transition: 'opacity 1s ease-in-out 0.5s' }}>
          {children}
        </div>
      </div>
    </div>
  </div>
);


const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [goalsProgress, setGoalsProgress] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({
    transactions: true,
    budgets: false,
    goals: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const { formatCurrency, formatDate } = useApp();

  const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getDashboard();
      const data = response.data.data;

      setData(data); // Store full data for flexibility
      setSummary({
        totalIncome: data.overview?.monthlyIncome || 0,
        totalExpenses: data.overview?.monthlyExpense || 0,
        balance: data.overview?.monthlyBalance || 0,
        totalSavings: data.overview?.netWorth || 0,
        categoryBreakdown: data.topSpendingCategories || [],
      });
      setRecentTransactions(data.recentTransactions || []);
      setBudgetStatus(data.budgetStatus || []);
      setGoalsProgress(data.savingsProgress || []);
      setMonthlyTrends(data.monthlyTrends || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon income">
            <FiTrendingUp />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(summary?.totalIncome || 0)}</h3>
            <p>Total Income</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon expense">
            <FiTrendingDown />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(summary?.totalExpenses || 0)}</h3>
            <p>Total Expenses</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon balance">
            <FiDollarSign />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(summary?.balance || 0)}</h3>
            <p>Monthly Balance</p>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon savings">
            <FiTarget />
          </div>
          <div className="stat-info">
            <h3>{formatCurrency(summary?.totalSavings || 0)}</h3>
            <p>Net Worth</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Monthly Trends - Financial Overview */}
        <div className="card" style={{ height: '450px', display: 'flex', flexDirection: 'column' }}>
          <div className="card-header" style={{ marginBottom: '20px' }}>
            <h3 className="card-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              Financial Overview
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, marginLeft: 'auto' }}>
                <span style={{
                  backgroundColor: 'rgba(29, 233, 182, 0.1)',
                  color: '#1DE9B6',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  border: '1px solid rgba(29, 233, 182, 0.2)',
                  boxShadow: '0 0 10px rgba(29, 233, 182, 0.1)'
                }}>Income</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>vs</span>
                <span style={{
                  backgroundColor: 'rgba(255, 64, 129, 0.1)',
                  color: '#FF4081',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  border: '1px solid rgba(255, 64, 129, 0.2)',
                  boxShadow: '0 0 10px rgba(255, 64, 129, 0.1)'
                }}>Expenses</span>
              </div>
            </h3>
          </div>
          <div className="chart-container" style={{ flex: 1, marginLeft: '-20px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyTrends && monthlyTrends.length > 0 ? monthlyTrends : [
                  { name: 'Jan', Income: 0, Expenses: 0 },
                  { name: 'Feb', Income: 0, Expenses: 0 },
                  { name: 'Mar', Income: 0, Expenses: 0 },
                  { name: 'Apr', Income: 0, Expenses: 0 },
                  { name: 'May', Income: 0, Expenses: 0 },
                  { name: 'Jun', Income: 0, Expenses: 0 },
                ]}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1DE9B6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#1DE9B6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4081" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#FF4081" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.6 }}
                  stroke="var(--text-secondary)"
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.6 }}
                  stroke="var(--text-secondary)"
                  tickFormatter={(value) => `$${value}`}
                />
                <CartesianGrid vertical={false} stroke="rgba(0,0,0,0.05)" strokeDasharray="3 3" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)'
                  }}
                  formatter={(value) => formatCurrency(value)}
                  labelStyle={{ color: 'var(--text-primary)' }}
                />
                <Area
                  type="monotone"
                  dataKey="Income"
                  stroke="#1DE9B6"
                  fillOpacity={1}
                  fill="url(#colorIncome)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="Expenses"
                  stroke="#FF4081"
                  fillOpacity={1}
                  fill="url(#colorExpense)"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense by Category */}
        <div className="card" style={{ height: '450px', display: 'flex', flexDirection: 'column' }}>
          <div className="card-header">
            <h3 className="card-title">Top Expense Categories</h3>
          </div>
          <div className="chart-container" style={{ position: 'relative', flex: 1 }}>
            {summary?.categoryBreakdown?.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.categoryBreakdown}
                      dataKey="total"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={70}
                      outerRadius={95}
                      paddingAngle={4}
                      cornerRadius={6}
                      stroke="none"
                    >
                      {summary.categoryBreakdown.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={['#FF4081', '#00E5FF', '#FFD740', '#7C4DFF', '#1DE9B6', '#FF6E40'][index % 6]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: '12px',
                        border: 'none',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
                        backgroundColor: 'var(--bg-card)',
                        padding: '8px 12px',
                        color: 'var(--text-primary)'
                      }}
                      itemStyle={{ fontWeight: 600, color: 'var(--text-primary)' }}
                      labelStyle={{ color: 'var(--text-primary)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Text */}
                <div style={{
                  position: 'absolute',
                  top: '45%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                  pointerEvents: 'none'
                }}>
                  <h2 style={{
                    fontSize: '1.5rem',
                    fontWeight: 800,
                    margin: 0,
                    color: '#FF4081',
                    marginBottom: '-5px',
                    textShadow: '0 0 10px rgba(255, 64, 129, 0.2)'
                  }}>
                    {formatCurrency(summary.totalExpenses)}
                  </h2>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0, fontWeight: 500 }}>Total</p>
                </div>

                {/* Legend */}
                <div style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '0',
                  right: '0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '0 15px'
                }}>
                  {summary.categoryBreakdown.map((entry, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      padding: '6px 14px',
                      borderRadius: '50px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                    }}>
                      <span style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: ['#FF4081', '#00E5FF', '#FFD740', '#7C4DFF', '#1DE9B6', '#FF6E40'][index % 6],
                        marginRight: '8px'
                      }}></span>
                      {entry.name || 'Category'}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: 'var(--text-secondary)'
              }}>
                No expense data
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Rows - Collapsible Landscape Mode */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>

        {/* Recent Transactions Accordion */}
        <CollapsibleSection
          title="Recent Transactions"
          isOpen={expandedSections.transactions}
          onToggle={() => toggleSection('transactions')}
        >
          {recentTransactions.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', padding: '1rem 0' }}>
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '12px',
                      backgroundColor: tx.type === 'income' ? 'rgba(29, 233, 182, 0.1)' : 'rgba(255, 64, 129, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: tx.type === 'income' ? '#1DE9B6' : '#FF4081',
                      fontSize: '1.2rem'
                    }}>
                      {tx.type === 'income' ? <FiTrendingUp /> : <FiTrendingDown />}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '2px' }}>
                        {tx.category_name || 'Uncategorized'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    fontWeight: 700,
                    color: tx.type === 'income' ? '#1DE9B6' : '#FF4081',
                    fontSize: '1rem'
                  }}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No transactions yet</div>
          )}
        </CollapsibleSection>

        {/* Budget Status Accordion */}
        < CollapsibleSection
          title="Budget Status"
          isOpen={expandedSections.budgets}
          onToggle={() => toggleSection('budgets')}
        >
          {
            budgetStatus.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', padding: '1rem 0' }}>
                {budgetStatus.map((budget) => {
                  const percentage = budget.percentage || 0;
                  const isExceeded = budget.status === 'exceeded';
                  const isWarning = budget.status === 'warning';
                  const color = isExceeded ? '#FF4081' : isWarning ? '#FFD740' : '#1DE9B6'; // Neon Pink, Yellow, Teal

                  return (
                    <div key={budget.id} style={{
                      backgroundColor: 'var(--bg-secondary)',
                      padding: '1.25rem',
                      borderRadius: '16px',
                      border: '1px solid rgba(0,0,0,0.05)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'flex-end' }}>
                        <div>
                          <span style={{ fontWeight: 600, display: 'block', marginBottom: '4px', fontSize: '1rem' }}>{budget.category_name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', padding: '2px 8px', borderRadius: '10px' }}>
                            {percentage}% Used
                          </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {formatCurrency(budget.spent)}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>
                            of {formatCurrency(budget.amount)}
                          </span>
                        </div>
                      </div>
                      <div className="progress-bar" style={{ height: '12px', backgroundColor: 'var(--bg-primary)', borderRadius: '6px', marginTop: '10px' }}>
                        <div
                          style={{
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: color,
                            height: '100%',
                            borderRadius: '6px',
                            boxShadow: `0 0 10px ${color}40`,
                            transition: 'width 1s ease-in-out'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">No budgets set</div>
            )
          }
        </CollapsibleSection >

        {/* Savings Goals Accordion */}
        < CollapsibleSection
          title="Savings Goals"
          isOpen={expandedSections.goals}
          onToggle={() => toggleSection('goals')}
        >
          {
            goalsProgress.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', padding: '1rem 0' }}>
                {goalsProgress.map((goal, index) => {
                  const percentage = (goal.current_amount / goal.target_amount) * 100;
                  const goalColor = ['#7C4DFF', '#00E5FF', '#FF4081', '#FFD740'][index % 4];

                  return (
                    <div key={goal.id} style={{
                      padding: '1.25rem',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: '16px',
                      position: 'relative',
                      overflow: 'hidden',
                      border: '1px solid rgba(0,0,0,0.05)'
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '4px',
                        height: '100%',
                        backgroundColor: goalColor
                      }}></div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{goal.name}</span>
                        <span style={{
                          fontWeight: 700,
                          color: goalColor,
                          backgroundColor: `${goalColor}15`,
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '0.9rem'
                        }}>
                          {percentage.toFixed(0)}%
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-secondary)' }}>
                        <span style={{ fontWeight: 500 }}>Target: {formatCurrency(goal.target_amount)}</span>
                        <span>Saved: {formatCurrency(goal.current_amount)}</span>
                      </div>

                      <div className="progress-bar" style={{ height: '10px', backgroundColor: 'var(--bg-primary)' }}>
                        <div
                          style={{
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: goalColor,
                            height: '100%',
                            borderRadius: '5px',
                            boxShadow: `0 0 8px ${goalColor}40`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">No goals set</div>
            )
          }
        </CollapsibleSection >
      </div >
    </div >
  );
};

export default Dashboard;
