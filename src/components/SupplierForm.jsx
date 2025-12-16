// src/components/SupplierForm.jsx
import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';
import { supplierAPI } from '../services/api';
import { validateSupplier, isFormValid } from '../utils/validation';

const SupplierForm = ({ supplier = null, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name: '',
    contact: '',
    email: '',
    phone: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (supplier) setForm({ ...supplier });
  }, [supplier]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const validation = validateSupplier(form);
    setErrors(validation);
    if (!isFormValid(validation)) return;

    try {
      setLoading(true);
      setMsg('');
      if (supplier) {
        await supplierAPI.update(supplier._id, form);
        onSuccess?.('Supplier updated');
      } else {
        await supplierAPI.create(form);
        onSuccess?.('Supplier created');
      }
      onClose?.();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="form-header">
        <h2>{supplier ? 'Edit Supplier' : 'Add Supplier'}</h2>
        <button className="btn btn-icon" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      <form onSubmit={submit}>
        <div className="form-group">
          <label>Name *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className={errors.name ? 'input-error' : ''}
          />
          {errors.name && <div className="error-text">{errors.name}</div>}
        </div>

        <div className="form-group">
          <label>Contact *</label>
          <input
            type="text"
            name="contact"
            value={form.contact}
            onChange={handleChange}
            className={errors.contact ? 'input-error' : ''}
          />
          {errors.contact && <div className="error-text">{errors.contact}</div>}
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className={errors.email ? 'input-error' : ''}
          />
          {errors.email && <div className="error-text">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label>Phone</label>
          <input type="text" name="phone" value={form.phone} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea name="address" rows={2} value={form.address} onChange={handleChange} />
        </div>

        {msg && <div className="error-message">{msg}</div>}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : (
              <>
                <FaSave className="btn-icon" />
                {supplier ? 'Update' : 'Create'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SupplierForm;
