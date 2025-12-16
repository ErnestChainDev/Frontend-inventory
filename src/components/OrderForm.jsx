// src/components/OrderForm.jsx
import React, { useState, useEffect } from 'react';
import {
  FaSave,
  FaTimes,
  FaBox,
  FaUser,
  FaTrash,
  FaPlus,
} from 'react-icons/fa';
import { orderAPI, productAPI, supplierAPI } from '../services/api';
import { validateOrder, isFormValid } from '../utils/validation';
import './OrderForm.css';

const OrderForm = ({ order = null, onClose, onSuccess }) => {
  const emptyItem = { productId: '', quantity: 1, price: '' };
  const [form, setForm] = useState({
    supplierId: '',
    status: '',
    notes: '',
    items: [emptyItem],
  });
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  /* --------------------------------------------------------------
     Load dropdown data (products & suppliers)
     -------------------------------------------------------------- */
  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, sRes] = await Promise.all([
          productAPI.getAll(1, 1000),
          supplierAPI.getAll(1, 1000),
        ]);
        if (pRes?.data?.success) setProducts(pRes.data.data);
        if (sRes?.data?.success) setSuppliers(sRes.data.data);
      } catch (e) {
        console.error(e);
        setMsg('Failed to load products / suppliers');
      }
    };
    load();
  }, []);

  /* --------------------------------------------------------------
     If we are editing an existing order, preload the form
     -------------------------------------------------------------- */
  useEffect(() => {
    if (!order) return;

    // order comes from the API already populated (see controller)
    setForm({
      supplierId: order.supplierId?._id || order.supplierId,
      status: order.status || '',
      notes: order.notes || '',
      items: order.items.map((it) => ({
        productId: it.productId?._id || it.productId,
        quantity: it.quantity,
        price: it.price ?? '',
      })),
    });
  }, [order]);

  /* --------------------------------------------------------------
     Generic input change
     -------------------------------------------------------------- */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /* --------------------------------------------------------------
     Item‑specific change (product, qty, price)
     -------------------------------------------------------------- */
  const handleItemChange = (idx, field, value) => {
    const updated = [...form.items];
    updated[idx][field] = field === 'quantity' ? Number(value) : value;
    setForm((prev) => ({ ...prev, items: updated }));

    // clear field‑specific error
    const key = `items[${idx}].${field}`;
    if (errors[key]) {
      setErrors((prev) => {
        const { [key]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem] }));

  const removeItem = (idx) => {
    const filtered = form.items.filter((_, i) => i !== idx);
    setForm((prev) => ({ ...prev, items: filtered }));
  };

  /* --------------------------------------------------------------
     Submit (create or update)
     -------------------------------------------------------------- */
  const submit = async (e) => {
    e.preventDefault();

    const validation = validateOrder(form);
    setErrors(validation);
    if (!isFormValid(validation)) return;

    try {
      setLoading(true);
      setMsg('');
      if (order) {
        await orderAPI.update(order._id, form);
        onSuccess?.('Order updated');
      } else {
        await orderAPI.create(form);
        onSuccess?.('Order created');
      }
      onClose?.();
    } catch (err) {
      console.error(err);
      setMsg(err?.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  /* --------------------------------------------------------------
     Render
     -------------------------------------------------------------- */
  return (
    <div className="order-form-container">
      <div className="form-header">
        <h2>{order ? 'Edit Order' : 'Create Order'}</h2>
        <button className="btn btn-icon" onClick={onClose} disabled={loading}>
          <FaTimes />
        </button>
      </div>

      <form onSubmit={submit}>
        {/* ---------- Supplier ---------- */}
        <div className="form-group">
          <label>
            <FaUser /> Supplier *
          </label>
          <select
            name="supplierId"
            value={form.supplierId}
            onChange={handleChange}
            className={errors.supplierId ? 'input-error' : ''}
          >
            <option value="">Select a supplier</option>
            {suppliers.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} – {s.contact}
              </option>
            ))}
          </select>
          {errors.supplierId && <div className="error-text">{errors.supplierId}</div>}
        </div>

        {/* ---------- Status ---------- */}
        <div className="form-group">
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="">Select status (optional)</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* ---------- Notes ---------- */}
        <div className="form-group">
          <label>Notes</label>
          <textarea
            name="notes"
            rows={2}
            value={form.notes}
            onChange={handleChange}
          />
        </div>

        {/* ---------- Order Items ---------- */}
        <div className="order-items">
          <h3>
            <FaBox /> Items
          </h3>

          {form.items.map((it, idx) => (
            <div key={idx} className="order-item">
              {/* Product selector */}
              <select
                value={it.productId}
                onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                className={errors[`items[${idx}].productId`] ? 'input-error' : ''}
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.sku} – {p.name}
                  </option>
                ))}
              </select>

              {/* Quantity */}
              <input
                type="number"
                min="1"
                value={it.quantity}
                placeholder="Qty"
                onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                className={errors[`items[${idx}].quantity`] ? 'input-error' : ''}
              />

              {/* Price – optional (defaults to product price) */}
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price (optional)"
                value={it.price}
                onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
              />

              {/* Remove button */}
              <button
                type="button"
                className="btn btn-delete btn-sm"
                onClick={() => removeItem(idx)}
                disabled={form.items.length === 1}
                title="Remove this item"
              >
                <FaTrash />
              </button>

              {/* Field‑level error messages */}
              {errors[`items[${idx}].productId`] && (
                <div className="error-text">{errors[`items[${idx}].productId`]}</div>
              )}
              {errors[`items[${idx}].quantity`] && (
                <div className="error-text">{errors[`items[${idx}].quantity`]}</div>
              )}
            </div>
          ))}

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={addItem}
          >
            <FaPlus /> Add Item
          </button>

          {errors.items && <div className="error-text">{errors.items}</div>}
        </div>

        {/* ---------- Global message (API error) ---------- */}
        {msg && <div className="error-message">{msg}</div>}

        {/* ---------- Form actions ---------- */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              'Saving…'
            ) : (
              <>
                <FaSave className="btn-icon" />
                {order ? 'Update Order' : 'Create Order'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
