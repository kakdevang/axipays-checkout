import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';

const STATUS_COLORS = { Success: '#10b981', Failed: '#ef4444', Pending: '#f59e0b' };
const CURRENCY_COLORS = ['#6366f1','#06b6d4','#f59e0b','#10b981','#ec4899','#8b5cf6'];

function StatusBadge({ status }) {
  const map = { Success: '#10b981', Failed: '#ef4444', Pending: '#f59e0b' };
  return (
    <span className="badge" style={{ background: map[status] + '22', color: map[status], border: `1px solid ${map[status]}55` }}>
      {status}
    </span>
  );
}

function maskCard(num) {
  if (!num) return '••••••••••••••••';
  const s = String(num).replace(/\D/g, '');
  return s.slice(0, 6) + '••••••' + s.slice(-4);
}

export default function Dashboard() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const PER_PAGE = 10;

  useEffect(() => {
    fetch('https://payment-assignment.onrender.com/transactions?page=1&limit=100')
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : data.transactions || data.data || [];
        setTxns(list);
      })
      .catch(() => setTxns([]))
      .finally(() => setLoading(false));
  }, []);

  // Summary stats
  const total = txns.length;
  const successTxns = txns.filter(t => t.status === 'Success');
  const failedCount = txns.filter(t => t.status === 'Failed' || t.status === 'Pending').length;
  const successVolume = successTxns.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Chart: status breakdown
  const statusData = Object.entries(
    txns.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc; }, {})
  ).map(([name, value]) => ({ name, value }));

  // Chart: volume over time (group by date)
  const volumeMap = {};
  txns.forEach(t => {
    const d = t.created_at ? t.created_at.slice(0, 10) : 'Unknown';
    volumeMap[d] = (volumeMap[d] || 0) + Number(t.amount || 0);
  });
  const volumeData = Object.entries(volumeMap).sort().slice(-14)
    .map(([date, amount]) => ({ date: date.slice(5), amount: Math.round(amount) }));

  // Chart: currency donut
  const currencyMap = {};
  txns.forEach(t => { currencyMap[t.currency] = (currencyMap[t.currency] || 0) + 1; });
  const currencyData = Object.entries(currencyMap).map(([name, value]) => ({ name, value }));

  // Table filter & pagination
  const filtered = txns.filter(t =>
    !search ||
    String(t.order_id || '').toLowerCase().includes(search.toLowerCase()) ||
    String(t.email || '').toLowerCase().includes(search.toLowerCase()) ||
    String(t.status || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  if (loading) return (
    <div className="dash-loading">
      <div className="dash-spinner"></div>
      <p>Loading transactions...</p>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="dash-header">
        <h1>Transaction Dashboard</h1>
        <p>Real-time payment analytics and transaction history</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="s-icon" style={{ background: '#6366f115', color: '#6366f1' }}>📊</div>
          <div>
            <div className="s-label">Total Transactions</div>
            <div className="s-value">{total}</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="s-icon" style={{ background: '#10b98115', color: '#10b981' }}>💰</div>
          <div>
            <div className="s-label">Success Volume</div>
            <div className="s-value">${successVolume.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="s-icon" style={{ background: '#10b98115', color: '#10b981' }}>✅</div>
          <div>
            <div className="s-label">Success Count</div>
            <div className="s-value">{successTxns.length}</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="s-icon" style={{ background: '#ef444415', color: '#ef4444' }}>❌</div>
          <div>
            <div className="s-label">Failed + Pending</div>
            <div className="s-value">{failedCount}</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Transaction Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#888'} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Volume Over Time</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={volumeData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Currency Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={currencyData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                innerRadius={50} outerRadius={85}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {currencyData.map((entry, i) => (
                  <Cell key={entry.name} fill={CURRENCY_COLORS[i % CURRENCY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="table-card">
        <div className="table-header">
          <h3>Transaction History</h3>
          <input
            className="table-search" type="text" placeholder="Search by ID, email, status..."
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <div className="table-wrap">
          <table className="txn-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Card Number</th>
                <th>Email</th>
                <th>Expiry</th>
                <th>CVV</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} className="empty">No transactions found</td></tr>
              ) : paginated.map((t, i) => (
                <tr key={t.order_id || i}>
                  <td className="mono">{t.order_id || '—'}</td>
                  <td className="mono">{maskCard(t.card_number)}</td>
                  <td>{t.email || '—'}</td>
                  <td>{t.expiry_month && t.expiry_year ? `${t.expiry_month} / ${t.expiry_year}` : '—'}</td>
                  <td className="mono">***</td>
                  <td>{t.amount ? Number(t.amount).toFixed(2) : '—'}</td>
                  <td>{t.currency || '—'}</td>
                  <td><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
            <span>Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
