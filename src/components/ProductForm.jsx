// src/components/ProductForm.jsx
import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';
import { productAPI } from '../services/api';
import { validateProduct, isFormValid } from '../utils/validation';

const ProductForm = ({ product = null, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    price: '',
    stock: '',
    category: '',
    description: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (product) {
      setFormData({
        sku: product.sku || '',
        name: product.name || '',
        price: product.price ?? '',
        stock: product.stock ?? '',
        category: product.category || '',
        description: product.description || '',
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'price' || name === 'stock' ? Number(value) : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateProduct(formData);
    setErrors(validation);
    if (!isFormValid(validation)) return;

    try {
      setLoading(true);
      setMsg('');
      if (product) {
        await productAPI.update(product._id, formData);
        onSuccess?.('Product updated');
      } else {
        await productAPI.create(formData);
        onSuccess?.('Product created');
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
        <h2>{product ? 'Edit Product' : 'Add New Product'}</h2>
        <button className="btn btn-icon" onClick={onClose}>
          <FaTimes />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* SKU */}
        <div className="form-group">
          <label>SKU *</label>
          <input
            type="text"
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            className={errors.sku ? 'input-error' : ''}
          />
          {errors.sku && <div className="error-text">{errors.sku}</div>}
        </div>

        {/* Name */}
        <div className="form-group">
          <label>Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? 'input-error' : ''}
          />
          {errors.name && <div className="error-text">{errors.name}</div>}
        </div>

        {/* Price */}
        <div className="form-group">
          <label>Price (USD) *</label>
          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            className={errors.price ? 'input-error' : ''}
          />
          {errors.price && <div className="error-text">{errors.price}</div>}
        </div>

        {/* Stock */}
        <div className="form-group">
          <label>Stock *</label>
          <input
            type="number"
            name="stock"
            min="0"
            value={formData.stock}
            onChange={handleChange}
            className={errors.stock ? 'input-error' : ''}
          />
          {errors.stock && <div className="error-text">{errors.stock}</div>}
        </div>

        {/* Category */}
        <div className="form-group">
          <label>Category</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            rows="3"
            value={formData.description}
            onChange={handleChange}
          />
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
                {product ? 'Update' : 'Create'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
