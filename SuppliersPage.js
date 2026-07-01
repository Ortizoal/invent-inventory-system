import React, { useEffect, useState } from 'react';
import { suppliersApi } from '../services/api';
import './PageStyles.css';

function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: '', contact: '', phone: '', email: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    suppliersApi.list().then(setSuppliers).catch(() => setMessage('Unable to load suppliers'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await suppliersApi.create(form);
      setMessage('Supplier added successfully');
      setForm({ name: '', contact: '', phone: '', email: '' });
      setSuppliers(await suppliersApi.list());
    } catch (err) {
      setMessage(err.error || 'Failed to add supplier');
    }
  };

  return (
    <div className="page suppliers-page">
      <header className="page-header">
        <h1>Suppliers</h1>
        <p>Register your supplier contacts and vendor relationships.</p>
      </header>
      {message && <div className="notice">{message}</div>}
      <div className="grid-two-columns">
        <div className="card">
          <h2>New supplier</h2>
          <form onSubmit={handleSubmit} className="entity-form">
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Contact<input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></label>
            <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <button type="submit">Add Supplier</button>
          </form>
        </div>
        <div className="card">
          <h2>Supplier list</h2>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Contact</th><th>Phone</th><th>Email</th></tr></thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.name}</td>
                  <td>{supplier.contact}</td>
                  <td>{supplier.phone}</td>
                  <td>{supplier.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SuppliersPage;
