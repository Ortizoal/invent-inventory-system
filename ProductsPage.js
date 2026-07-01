import React, { useEffect, useState } from 'react';
import { categoriesApi, suppliersApi, productsApi } from '../services/api';
import './PageStyles.css';

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: '', sku: '', category_id: '', supplier_id: '', price: '', stock: '', low_stock_threshold: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    productsApi.list().then(setProducts).catch(() => setMessage('Unable to load products'));
    categoriesApi.list().then(setCategories).catch(() => setMessage('Unable to load categories'));
    suppliersApi.list().then(setSuppliers).catch(() => setMessage('Unable to load suppliers'));
  }, []);

  const handleChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await productsApi.create({
        ...form,
        category_id: form.category_id || null,
        supplier_id: form.supplier_id || null,
      });
      setMessage('Product registered successfully');
      setForm({ name: '', sku: '', category_id: '', supplier_id: '', price: '', stock: '', low_stock_threshold: '' });
      const list = await productsApi.list();
      setProducts(list);
    } catch (err) {
      setMessage(err.error || 'Failed to register product');
    }
  };

  return (
    <div className="page products-page">
      <header className="page-header">
        <h1>Products</h1>
        <p>Manage inventory items, categories, and suppliers.</p>
      </header>
      {message && <div className="notice">{message}</div>}
      <div className="grid-two-columns">
        <div className="card">
          <h2>New product</h2>
          <form onSubmit={handleSubmit} className="entity-form">
            <label>Name<input value={form.name} onChange={(e) => handleChange('name', e.target.value)} required /></label>
            <label>SKU<input value={form.sku} onChange={(e) => handleChange('sku', e.target.value)} required /></label>
            <label>Category<select value={form.category_id} onChange={(e) => handleChange('category_id', e.target.value)}>
              <option value="">Select category</option>
              {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select></label>
            <label>Supplier<select value={form.supplier_id} onChange={(e) => handleChange('supplier_id', e.target.value)}>
              <option value="">Select supplier</option>
              {suppliers.map((sup) => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
            </select></label>
            <label>Price<input type="number" step="0.01" value={form.price} onChange={(e) => handleChange('price', e.target.value)} required /></label>
            <label>Stock<input type="number" value={form.stock} onChange={(e) => handleChange('stock', e.target.value)} required /></label>
            <label>Low stock threshold<input type="number" value={form.low_stock_threshold} onChange={(e) => handleChange('low_stock_threshold', e.target.value)} required /></label>
            <button type="submit">Add Product</button>
          </form>
        </div>
        <div className="card">
          <h2>Inventory</h2>
          <table className="data-table">
            <thead><tr><th>Name</th><th>SKU</th><th>Stock</th><th>Category</th><th>Supplier</th></tr></thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className={product.stock <= product.low_stock_threshold ? 'low-stock' : ''}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.stock}</td>
                  <td>{product.category_name}</td>
                  <td>{product.supplier_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ProductsPage;
