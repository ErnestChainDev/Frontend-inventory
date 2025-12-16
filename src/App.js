// src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import SupplierList from './components/SupplierList';
import SupplierForm from './components/SupplierForm';
import OrderList from './components/OrderList';
import OrderForm from './components/OrderForm';
import './App.css';

function App() {
  // ----- modal control -----
  const [showProductForm, setShowProductForm] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // ----- refresh keys (force refetch) -----
  const [productKey, setProductKey] = useState(0);
  const [supplierKey, setSupplierKey] = useState(0);
  const [orderKey, setOrderKey] = useState(0);

  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="main-content">
          <Routes>
            {/* ---------- PRODUCTS ---------- */}
            <Route
              path="/products"
              element={
                <>
                  <ProductList
                    onAdd={() => setShowProductForm(true)}
                    onEdit={(p) => {
                      setSelectedProduct(p);
                      setShowProductForm(true);
                    }}
                    refreshKey={productKey}
                  />
                  {showProductForm && (
                    <div className="modal-overlay">
                      <div className="modal">
                        <ProductForm
                          product={selectedProduct}
                          onClose={() => {
                            setShowProductForm(false);
                            setSelectedProduct(null);
                          }}
                          onSuccess={() => {
                            setShowProductForm(false);
                            setSelectedProduct(null);
                            setProductKey((k) => k + 1);
                          }}
                        />
                      </div>
                    </div>
                  )}
                </>
              }
            />

            {/* ---------- SUPPLIERS ---------- */}
            <Route
              path="/suppliers"
              element={
                <>
                  <SupplierList
                    onAdd={() => setShowSupplierForm(true)}
                    onEdit={(s) => {
                      setSelectedSupplier(s);
                      setShowSupplierForm(true);
                    }}
                    refreshKey={supplierKey}
                  />
                  {showSupplierForm && (
                    <div className="modal-overlay">
                      <div className="modal">
                        <SupplierForm
                          supplier={selectedSupplier}
                          onClose={() => {
                            setShowSupplierForm(false);
                            setSelectedSupplier(null);
                          }}
                          onSuccess={() => {
                            setShowSupplierForm(false);
                            setSelectedSupplier(null);
                            setSupplierKey((k) => k + 1);
                          }}
                        />
                      </div>
                    </div>
                  )}
                </>
              }
            />

            {/* ---------- ORDERS ---------- */}
            <Route
              path="/orders"
              element={
                <>
                  <OrderList
                    onAdd={() => setShowOrderForm(true)}
                    onEdit={(o) => {
                      setSelectedOrder(o);
                      setShowOrderForm(true);
                    }}
                    refreshKey={orderKey}
                  />
                  {showOrderForm && (
                    <div className="modal-overlay">
                      <div className="modal">
                        <OrderForm
                          order={selectedOrder}
                          onClose={() => {
                            setShowOrderForm(false);
                            setSelectedOrder(null);
                          }}
                          onSuccess={() => {
                            setShowOrderForm(false);
                            setSelectedOrder(null);
                            setOrderKey((k) => k + 1);
                          }}
                        />
                      </div>
                    </div>
                  )}
                </>
              }
            />

            {/* ---------- FALLBACK / DASHBOARD (optional) ---------- */}
            <Route path="*" element={<h2 style={{ padding: '2rem' }}>Select a section from the menu</h2>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
