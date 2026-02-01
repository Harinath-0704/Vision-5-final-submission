import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout & shared
import Layout from './components/Layout';
import Landing from './pages/Landing';

// Consumer
import ConsumerHome from './pages/consumer/ConsumerHome';
import ProductDetail from './pages/consumer/ProductDetail';
import Checkout from './pages/consumer/Checkout';
import OrderConfirmation from './pages/consumer/OrderConfirmation';
import ConsumerOrders from './pages/consumer/ConsumerOrders';

// Farmer
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import AddProduce from './pages/farmer/AddProduce';
import ManageProduce from './pages/farmer/ManageProduce';
import FarmerOrders from './pages/farmer/FarmerOrders';

// Auth
import Login from './pages/Login';
import Register from './pages/Register';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={user.role === 'farmer' ? '/farmer' : '/'} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route path="consumer" element={<ProtectedRoute role="consumer"><ConsumerHome /></ProtectedRoute>} />
        <Route path="consumer/product/:id" element={<ProtectedRoute role="consumer"><ProductDetail /></ProtectedRoute>} />
        <Route path="consumer/checkout" element={<ProtectedRoute role="consumer"><Checkout /></ProtectedRoute>} />
        <Route path="consumer/order/:id" element={<ProtectedRoute role="consumer"><OrderConfirmation /></ProtectedRoute>} />
        <Route path="consumer/orders" element={<ProtectedRoute role="consumer"><ConsumerOrders /></ProtectedRoute>} />

        <Route path="farmer" element={<ProtectedRoute role="farmer"><FarmerDashboard /></ProtectedRoute>} />
        <Route path="farmer/add-produce" element={<ProtectedRoute role="farmer"><AddProduce /></ProtectedRoute>} />
        <Route path="farmer/produce" element={<ProtectedRoute role="farmer"><ManageProduce /></ProtectedRoute>} />
        <Route path="farmer/orders" element={<ProtectedRoute role="farmer"><FarmerOrders /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
