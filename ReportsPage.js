import React, { useEffect, useState } from 'react';
import { salesApi, reportsApi } from '../services/api';
import './PageStyles.css';

function ReportsPage() {
  const [report, setReport] = useState(null);
  const [sales, setSales] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    reportsApi.daily().then(setReport).catch(() => setMessage('Unable to load report'));
    salesApi.list().then(setSales).catch(() => setMessage('Unable to fetch sales list'));
  }, []);

  return (
    <div className="page reports-page">
      <header className="page-header">
        <h1>Reports</h1>
        <p>Review daily sales and inventory insights.</p>
      </header>
      {message && <div className="notice">{message}</div>}
      {report ? (
        <div className="report-cards">
          <div className="card">
            <h2>Daily sales</h2>
            <p><strong>{report.daily_sales.receipt_count || 0}</strong> receipts</p>
            <p><strong>${report.daily_sales.total_sales || '0.00'}</strong> total</p>
          </div>
          <div className="card">
            <h2>Low stock</h2>
            <p><strong>{report.low_stock_count}</strong> products below threshold</p>
          </div>
        </div>
      ) : (
        <div>Loading report...</div>
      )}
      <div className="card full-width">
        <h2>All sales</h2>
        <table className="data-table">
          <thead><tr><th>Date</th><th>Product</th><th>Quantity</th><th>Total</th></tr></thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.sale_date}</td>
                <td>{sale.product_name}</td>
                <td>{sale.quantity}</td>
                <td>${sale.total_price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ReportsPage;
