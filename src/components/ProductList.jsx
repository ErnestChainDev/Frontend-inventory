// src/components/ProductList.jsx
import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';
import { productAPI } from '../services/api';
import './ProductList.css';

const ProductList = ({ onAdd, onEdit, refreshKey }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const resp = await productAPI.getAll(page, 10, {
          // simple client‑side search – you can also send query params to server
          ...(search && { sku: search, name: search }),
        });
        if (resp.data.success) {
          setProducts(resp.data.data);
          setPages(resp.data.pagination?.pages || 1);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page, refreshKey, search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.delete(id);
      setPage(1); // trigger reload
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="product-list-container">
      <div className="product-header">
        <h2>Products</h2>
        <button className="btn btn-primary" onClick={onAdd}>
          <FaPlus className="btn-icon" /> Add Product
        </button>
      </div>

      <div className="search-bar">
        <div className="search-input">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by SKU or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading products…</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price (USD)</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td>{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td className="action-buttons">
                    <button className="btn btn-edit" onClick={() => onEdit(p)}>
                      <FaEdit /> Edit
                    </button>
                    <button className="btn btn-delete" onClick={() => handleDelete(p._id)}>
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination">
            <button
              className="btn btn-secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span className="page-info">
              Page {page} of {pages}
            </span>
            <button
              className="btn btn-secondary"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;
