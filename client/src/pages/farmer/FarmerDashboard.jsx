import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

export default function FarmerDashboard() {
  const [produceCount, setProduceCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [earnings, setEarnings] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/produce/my').catch(() => ({ produce: [] })),
      api.get('/orders').catch(() => ({ orders: [] }))
    ]).then(([produceRes, ordersRes]) => {
      setProduceCount((produceRes.produce || []).length);
      const orders = ordersRes.orders || [];
      setOrdersCount(orders.length);
      setEarnings(orders.reduce((s, o) => s + (o.total || 0), 0));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-800 mb-6">Farmer Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-primary-100 shadow-sm p-6">
          <p className="text-sm text-gray-500">Total produce</p>
          <p className="text-2xl font-bold text-primary-700">{produceCount}</p>
          <Link to="/farmer/produce" className="text-sm text-primary-600 hover:underline mt-2 block">Manage</Link>
        </div>
        <div className="bg-white rounded-xl border border-primary-100 shadow-sm p-6">
          <p className="text-sm text-gray-500">Active orders</p>
          <p className="text-2xl font-bold text-primary-700">{ordersCount}</p>
          <Link to="/farmer/orders" className="text-sm text-primary-600 hover:underline mt-2 block">View</Link>
        </div>
        <div className="bg-white rounded-xl border border-primary-100 shadow-sm p-6">
          <p className="text-sm text-gray-500">Earnings</p>
          <p className="text-2xl font-bold text-primary-700">₹{earnings.toFixed(2)}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-4">
        <Link to="/farmer/add-produce" className="bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 transition">Add produce</Link>
        <Link to="/farmer/produce" className="bg-white text-primary-700 border-2 border-primary-500 px-6 py-3 rounded-xl font-medium hover:bg-primary-50 transition">Manage produce</Link>
        <Link to="/farmer/orders" className="bg-white text-primary-700 border-2 border-primary-500 px-6 py-3 rounded-xl font-medium hover:bg-primary-50 transition">View orders</Link>
      </div>
    </div>
  );
}
