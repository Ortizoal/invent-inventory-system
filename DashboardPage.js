import React, { useEffect, useState } from 'react';
import { reportsApi } from '../services/api';
import './PageStyles.css';

function DashboardPage() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    reportsApi.daily()
      .then(setReport)
      .catch(() => setError('Failed to load dashboard data'));
  }, []);

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <h1>Inventory Dashboard</h1>
        <p>Monitor stock, sales, and alerts in one place.</p>
      </header>
      {error && <div className="error-message">{error}</div>}
      {report ? (
        <div className="dashboard-grid">
          <div className="card">
            <h2>Daily Sales</h2>
            <p>{report.daily_sales.receipt_count || 0} receipts</p>
            <strong>${report.daily_sales.total_sales || '0.00'}</strong>
          </div>
          <div className="card">
            <h2>Low-stock alert</h2>
            <p>{report.low_stock_count} products need restocking</p>
          </div>
          <div className="card full-width">
            <h2>Critical products</h2>
            <ul>
              {report.low_stock_products.map((product) => (
                <li key={product.id}>{product.name} — {product.stock} left</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div>Loading dashboard...</div>
      )}
    </div>
  );
}

export default DashboardPage;
