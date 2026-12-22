import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import RegistrationSuccess from './pages/RegistrationSuccess';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Categories from './pages/Categories';
import Products from './pages/Products';
import ProductBarcode from './pages/ProductBarcode';
import POS from './pages/POS';
import SalesHistory from './pages/SalesHistory';
import Stock from './pages/Stock';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/registration-success" element={<RegistrationSuccess />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/users" element={<Users />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id/barcode" element={<ProductBarcode />} />
      <Route path="/pos" element={<POS />} />
      <Route path="/pos/sales" element={<SalesHistory />} />
      <Route path="/inventory" element={<Stock />} />
      <Route path="/stock" element={<Stock />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
export default App;
