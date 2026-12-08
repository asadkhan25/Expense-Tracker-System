import { useState } from 'react';
import { FiDownload, FiFileText, FiBarChart2 } from 'react-icons/fi';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend, CartesianGrid } from 'recharts';
import { reportsAPI } from '../services/api';
import { useApp } from '../context/AppContext';

const Reports = () => {
  const [dateRange, setDateRange] = useState({
    start_date: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });
  const [summary, setSummary] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('summary');
  const { formatCurrency } = useApp();

  const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [summaryRes, categoryRes, trendsRes] = await Promise.all([
        reportsAPI.getSummary(dateRange),
        reportsAPI.getCategoryBreakdown({ ...dateRange, type: 'expense' }),
        reportsAPI.getTrends(dateRange),
      ]);
      setSummary(summaryRes.data.data.summary || summaryRes.data.data);
      setCategoryBreakdown(categoryRes.data.data.categories || []);

      // Transform trends data to match chart format
      const trendsData = trendsRes.data.data.trends || [];
      const transformedTrends = trendsData.map(trend => ({
        name: new Date(trend.month).toLocaleDateString('default', { month: 'short' }),
        Income: trend.income || 0,
        Expenses: trend.expense || 0
      }));
      setTrends(transformedTrends);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    }
    setLoading(false);
  };

  const handleExport = async (format) => {
    try {
      const response = await reportsAPI.exportReport({ ...dateRange, format });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const extension = format === 'pdf' ? 'pdf' : 'csv';
      link.setAttribute('download', `expense-report-${dateRange.start_date}-${dateRange.end_date}.${extension}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(`Failed to export ${format.toUpperCase()}:`, err);
    }
  };

  return (
    <div>
      {/* Controls */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="filters">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ color: 'var(--text-secondary)' }}>From:</label>
            <input
              type="date"
              className="form-input"
              value={dateRange.start_date}
              onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                colorScheme: 'dark'
              }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ color: 'var(--text-secondary)' }}>To:</label>
            <input
              type="date"
              className="form-input"
              value={dateRange.end_date}
              onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
              style={{
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                colorScheme: 'dark'
              }}
            />
          </div>
          <button className="btn btn-primary" onClick={fetchReports}>
            <FiBarChart2 /> Generate Report
          </button>
          <button className="btn btn-secondary" onClick={() => handleExport('pdf')}>
            <FiDownload /> PDF
          </button>
          <button className="btn btn-secondary" onClick={() => handleExport('csv')}>
            <FiFileText /> CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button
          className={`btn ${activeTab === 'summary' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('summary')}
        >
          Summary
        </button>
        <button
          className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('categories')}
        >
          By Category
        </button>
        <button
          className={`btn ${activeTab === 'trends' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('trends')}
        >
          Trends
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {/* Summary Tab */}
          {activeTab === 'summary' && summary && (
            <>
              {/* Summary Stats - Top */}
              <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
                <div className="card">
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Income</h4>
                  <p style={{ fontSize: '1.75rem', fontWeight: 700, color: '#22c55e', margin: 0 }}>
                    {formatCurrency(summary.totalIncome || 0)}
                  </p>
                </div>
                <div className="card">
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Expenses</h4>
                  <p style={{ fontSize: '1.75rem', fontWeight: 700, color: '#ef4444', margin: 0 }}>
                    {formatCurrency(summary.totalExpenses || 0)}
                  </p>
                </div>
                <div className="card">
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Net Balance</h4>
                  <p style={{ fontSize: '1.75rem', fontWeight: 700, color: (summary.totalIncome || 0) - (summary.totalExpenses || 0) >= 0 ? '#22c55e' : '#ef4444', margin: 0 }}>
                    {formatCurrency((summary.totalIncome || 0) - (summary.totalExpenses || 0))}
                  </p>
                </div>
              </div>

              {/* Income vs Expenses Bar Chart */}
              <div className="card" style={{ marginBottom: '1.5rem', height: '450px', display: 'flex', flexDirection: 'column' }}>
                <div className="card-header" style={{ marginBottom: '20px' }}>
                  <h3 className="card-title" style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    Income vs Expenses
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, marginLeft: 'auto' }}>
                      <span style={{
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        color: '#22c55e',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        border: '1px solid rgba(34, 197, 94, 0.2)',
                        boxShadow: '0 0 10px rgba(34, 197, 94, 0.1)'
                      }}>Income</span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>vs</span>
                      <span style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        boxShadow: '0 0 10px rgba(239, 68, 68, 0.1)'
                      }}>Expenses</span>
                    </div>
                  </h3>
                </div>
                <div style={{ flex: 1, width: '100%', height: '350px' }}>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart
                      data={trends && trends.length > 0 ? trends : [
                        { name: 'Jan', Income: 1200, Expenses: 800 },
                        { name: 'Feb', Income: 1500, Expenses: 1200 },
                        { name: 'Mar', Income: 1000, Expenses: 900 },
                        { name: 'Apr', Income: 1800, Expenses: 1500 },
                        { name: 'May', Income: 2000, Expenses: 1700 },
                        { name: 'Jun', Income: 1300, Expenses: 1000 }
                      ]}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid vertical={false} stroke="rgba(0,0,0,0.05)" strokeDasharray="3 3" />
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
                      <Bar
                        dataKey="Income"
                        fill="#22c55e"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={60}
                      />
                      <Bar
                        dataKey="Expenses"
                        fill="#ef4444"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={60}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'summary' && !summary && (
            <div className="card">
              <div className="empty-state">
                <FiBarChart2 size={48} />
                <p>Click "Generate Report" to view summary</p>
              </div>
            </div>
          )}

          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <div className="card" style={{ height: '450px', display: 'flex', flexDirection: 'column' }}>
              <div className="card-header" style={{ marginBottom: '20px' }}>
                <h3 className="card-title" style={{ fontSize: '1.25rem' }}>Expense Breakdown by Category</h3>
              </div>
              {categoryBreakdown.length > 0 ? (
                <div style={{ flex: 1, width: '100%', height: '350px' }}>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart
                      data={categoryBreakdown.map((cat, index) => ({
                        name: cat.name,
                        amount: parseFloat(cat.total),
                        color: COLORS[index % COLORS.length]
                      }))}
                      layout="vertical"
                      margin={{ top: 10, right: 30, left: 100, bottom: 0 }}
                    >
                      <CartesianGrid horizontal={false} stroke="rgba(0,0,0,0.05)" strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.6 }}
                        stroke="var(--text-secondary)"
                        tickFormatter={(value) => `$${value}`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.6 }}
                        stroke="var(--text-secondary)"
                        width={90}
                      />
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
                      <Bar
                        dataKey="amount"
                        radius={[0, 8, 8, 0]}
                        maxBarSize={40}
                      >
                        {categoryBreakdown.map((cat, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-state">
                  <FiBarChart2 size={48} />
                  <p>No expense data available</p>
                </div>
              )}
            </div>
          )}

          {/* Trends Tab */}
          {activeTab === 'trends' && (
            <div className="card" style={{ height: '450px', display: 'flex', flexDirection: 'column' }}>
              <div className="card-header" style={{ marginBottom: '20px' }}>
                <h3 className="card-title" style={{ fontSize: '1.25rem' }}>Spending Trends</h3>
              </div>
              {trends.length > 0 ? (
                <div style={{ flex: 1, width: '100%', height: '350px' }}>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart
                      data={trends}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="rgba(0,0,0,0.05)" strokeDasharray="3 3" />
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
                        stroke="#22c55e"
                        fillOpacity={1}
                        fill="url(#colorIncome)"
                        strokeWidth={3}
                      />
                      <Area
                        type="monotone"
                        dataKey="Expenses"
                        stroke="#ef4444"
                        fillOpacity={1}
                        fill="url(#colorExpense)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="empty-state">
                  <FiBarChart2 size={48} />
                  <p>Generate report to see trends</p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reports;
