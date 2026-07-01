import React, { useEffect, useState } from 'react';
import { productsApi, salesApi } from '../services/api';
import './PageStyles.css';

function SalesPage() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({ product_id: '', quantity: '', sale_date: new Date().toISOString().slice(0, 10) });
  const [message, setMessage] = useState('');

  useEffect(() => {
    productsApi.list().then(setProducts).catch(() => setMessage('Unable to load products'));
    salesApi.list().then(setSales).catch(() => setMessage('Unable to load sales'));
  }, []);

  const createSale = async (e) => {
    e.preventDefault();
    const product = products.find((item) => item.id === Number(form.product_id));
    if (!product) {
      setMessage('Please select a valid product');
      return;
    }
    const quantity = Number(form.quantity);
    if (quantity <= 0 || quantity > product.stock) {
      setMessage('Enter quantity within available stock');
      return;
    }

    try {
      await salesApi.create({
        product_id: form.product_id,
        quantity,
        total_price: (product.price * quantity).toFixed(2),
        sale_date: form.sale_date,
      });
      setMessage('Sale recorded');
      setForm({ product_id: '', quantity: '', sale_date: form.sale_date });
      setSales(await salesApi.list());
    } catch (err) {
      setMessage(err.error || 'Failed to record sale');
    }
  };

  return (
    <div className="page sales-page">
      <header className="page-header">
        <h1>Sales</h1>
        <p>Create sales receipts and track inventory movement.</p>
      </header>
      {message && <div className="notice">{message}</div>}
      <div className="grid-two-columns">
        <div className="card">
          <h2>Create receipt</h2>
          <form onSubmit={createSale} className="entity-form">
            <label>Product<select value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} required>
              <option value="">Select product</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.stock} available)</option>)}
            </select></label>
            <label>Quantity<input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} min="1" required /></label>
            <label>Date<input type="date" value={form.sale_date} onChange={(e) => setForm({ ...form, sale_date: e.target.value })} required /></label>
            <button type="submit">Record Sale</button>
          </form>
        </div>
        <div className="card">
          <h2>Recent sales</h2>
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
    </div>
  );
}

export default SalesPage;
