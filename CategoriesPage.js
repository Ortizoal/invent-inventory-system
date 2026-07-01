import React, { useEffect, useState } from 'react';
import { categoriesApi } from '../services/api';
import './PageStyles.css';

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    categoriesApi.list().then(setCategories).catch(() => setMessage('Unable to load categories'));
  }, []);

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await categoriesApi.create({ name });
      setName('');
      setCategories(await categoriesApi.list());
      setMessage('Category saved');
    } catch (err) {
      setMessage(err.error || 'Failed to save category');
    }
  };

  return (
    <div className="page categories-page">
      <header className="page-header">
        <h1>Categories</h1>
        <p>Organize products by category for faster stock management.</p>
      </header>
      {message && <div className="notice">{message}</div>}
      <div className="grid-two-columns">
        <div className="card">
          <h2>New category</h2>
          <form onSubmit={addCategory} className="entity-form">
            <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <button type="submit">Add Category</button>
          </form>
        </div>
        <div className="card">
          <h2>Category list</h2>
          <table className="data-table">
            <thead><tr><th>Name</th></tr></thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}><td>{category.name}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CategoriesPage;
