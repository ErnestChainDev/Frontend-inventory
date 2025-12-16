// src/components/OrderList.jsx
import React, { useState, useEffect } from 'react';
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaBox,
  FaUser,
  FaCalendarAlt,
  FaCheck,
  FaTimes,
} from 'react-icons/fa';
import { orderAPI } from '../services/api';
import './OrderList.css';

/**
 * Helper: Capitalize first letter of a word.
 */
const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * Helper: format a number as USD with two decimals.
 */
const fmtUSD = (num) => `$${Number(num).toFixed(2)}`;

/**
 * Helper: format a date string (ISO → locale date).
 */
const fmtDate = (iso) => new Date(iso).toLocaleDateString();

const OrderList = ({ onAdd, onEdit, refreshKey }) => {
  /* ---------- State ---------- */
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');

  /* ---------- Fetch orders ---------- */
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError('');
        const resp = await orderAPI.getAll(page, 10); // page & limit
        if (!resp?.data?.success) throw new Error('API error');

        setOrders(resp.data.data);
        setPages(resp.data.pagination?.pages || 1);
      } catch (err) {
        console.error(err);
        setError(err?.response?.data?.message ?? err.message ?? 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [page, refreshKey]); // <- refreshKey forces a refetch after create / edit

  /* ---------- Delete order ---------- */
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await orderAPI.delete(id);
      // Force a refresh – easiest is to bump the page (keeps pagination logic intact)
      setPage(1);
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Delete failed');
    }
  };

  /* ---------- Filtered list (search) ---------- */
  const filtered = orders.filter((o) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    const supplierMatch =
      o.supplierId?.name?.toLowerCase().includes(query) ||
      o.supplierId?.contact?.toLowerCase().includes(query);

    const productMatch = o.items?.some((it) =>
      it.productId?.name?.toLowerCase().includes(query)
    );

    return supplierMatch || productMatch;
  });

  return (
    <div className="order-list-container">
      {/* ---------- Header ---------- */}
      <div className="order-header">
        <h2>Orders</h2>
        <button className="btn btn-primary" onClick={onAdd}>
          <FaPlus className="btn-icon" /> New Order
        </button>
      </div>

      {/* ---------- Search bar ---------- */}
      <div className="search-bar">
        <div className="search-input">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by supplier or product..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              // clear any previous error as the user starts a new search
              if (error) setError('');
            }}
          />
        </div>
      </div>

      {/* ---------- Loading / Error ---------- */}
      {loading ? (
        <div className="loading">Loading orders…</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          {/* ---------- Table ---------- */}
          <table className="table">
            <thead>
              <tr>
                <th>#ID</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Total (USD)</th>
                <th>Created</th>
                <th>Items</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    No orders match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o._id}>
                    {/* ID – show only the last 6 chars for readability */}
                    <td>{o._id?.slice(-6)}</td>

                    {/* Supplier name (fallback to dash) */}
                    <td>{o.supplierId?.name || '—'}</td>

                    {/* Status – capitalized for UI */}
                    <td>{capitalize(o.status)}</td>

                    {/* Total – if the backend didn’t send it, compute it as a safety net */}
                    <td>
                      {fmtUSD(
                        o.totalAmount ??
                          o.items?.reduce(
                            (sum, it) => sum + it.quantity * (it.price ?? 0),
                            0
                          )
                      )}
                    </td>

                    {/* Created date */}
                    <td>{fmtDate(o.createdAt)}</td>

                    {/* Items – each line shows product name + qty */}
                    <td>
                      {o.items?.map((it, i) => (
                        <div key={i} className="order-item-summary">
                          <FaBox /> {it.quantity} × 
                          {it.productId?.name || it.productId?.toString().slice(-6) || '—'}
                        </div>
                      ))}
                    </td>

                    {/* Actions */}
                    <td className="action-buttons">
                      <button className="btn btn-edit" onClick={() => onEdit(o)}>
                        <FaEdit /> Edit
                      </button>
                      <button className="btn btn-delete" onClick={() => handleDelete(o._id)}>
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* ---------- Pagination ---------- */}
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

export default OrderList;
