import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Orders from './pages/orders';

export default function App() {
  return (
    <div>
      <nav style={{ marginBottom: '20px' }}>
        <Link to="/" style={{ marginRight: '10px' }}>Home</Link>
        <Link to="/orders">orders</Link>
      </nav>

      <Routes>
        <Route path="/" element={<h1>Welcome to Contoso Pizza</h1>} />
        <Route path="/orders" element={<Orders />} />
      </Routes>
    </div>
  );
}
