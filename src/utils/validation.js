// src/utils/validation.js

// ---------- PRODUCT ----------
export const validateProduct = (product) => {
  const errors = {};

  if (!product.sku?.trim()) errors.sku = 'SKU is required';
  else if (product.sku.length < 3) errors.sku = 'SKU must be at least 3 characters';

  if (!product.name?.trim()) errors.name = 'Name is required';
  if (product.price === undefined || product.price === '')
    errors.price = 'Price is required';
  else if (isNaN(product.price) || Number(product.price) <= 0)
    errors.price = 'Price must be a positive number';

  if (product.stock === undefined || product.stock === '')
    errors.stock = 'Stock is required';
  else if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 0)
    errors.stock = 'Stock must be a non‑negative integer';

  return errors;
};

// ---------- SUPPLIER ----------
export const validateSupplier = (supplier) => {
  const errors = {};

  if (!supplier.name?.trim()) errors.name = 'Name is required';
  else if (supplier.name.length < 2) errors.name = 'Name must be at least 2 characters';

  if (!supplier.contact?.trim()) errors.contact = 'Contact info is required';
  else if (supplier.contact.length < 5) errors.contact = 'Contact must be at least 5 characters';

  if (supplier.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email))
    errors.email = 'Invalid email address';

  return errors;
};

// ---------- ORDER ----------
export const validateOrder = (order) => {
  const errors = {};

  if (!order.supplierId) errors.supplierId = 'Supplier is required';

  if (!order.items || !Array.isArray(order.items) || order.items.length === 0) {
    errors.items = 'At least one order item is required';
  } else {
    order.items.forEach((item, idx) => {
      if (!item.productId) errors[`items[${idx}].productId`] = 'Product is required';
      if (!item.quantity || item.quantity < 1)
        errors[`items[${idx}].quantity`] = 'Quantity must be ≥ 1';
      if (item.price !== undefined && (isNaN(item.price) || Number(item.price) <= 0))
        errors[`items[${idx}].price`] = 'Price must be a positive number';
    });
  }

  return errors;
};

// ---------- FORM‑LEVEL ----------
export const isFormValid = (errors) => Object.keys(errors).length === 0;
