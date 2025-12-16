// src/components/SupplierList.jsx
import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaPlus, FaSearch } from 'react-icons/fa';
import { supplierAPI } from '../services/api';

const SupplierList = ({ onAdd, onEdit, refreshKey }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const resp = await supplierAPI.getAll(page, 10);
        if (resp.data.success) {
          setSuppliers(resp.data.data);
          setPages(resp.data.pagination?.pages || 1);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load suppliers');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page, refreshKey]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    try {
      await supplierAPI.delete(id);
      setPage(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.contact.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="supplier-list-container">
      <div className="supplier-header">
        <h2>Suppliers</h2>
        <button className="btn btn-primary" onClick={onAdd}>
          <FaPlus className="btn-icon" /> Add Supplier
        </button>
      </div>

      <div className="search-bar">
        <div className="search-input">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading suppliers…</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td>{s.contact}</td>
                  <td>{s.email || '—'}</td>
                  <td>{s.phone || '—'}</td>
                  <td>{s.address || '—'}</td>
                  <td className="action-buttons">
                    <button className="btn btn-edit" onClick={() => onEdit(s)}>
                      <FaEdit /> Edit
                    </button>
                    <button className="btn btn-delete" onClick={() => handleDelete(s._id)}>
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

export default SupplierList;
