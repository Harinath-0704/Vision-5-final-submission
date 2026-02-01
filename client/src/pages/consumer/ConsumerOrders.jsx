import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

const STATUS_COLORS = { Placed: 'bg-amber-100 text-amber-800', Accepted: 'bg-blue-100 text-blue-800', Rejected: 'bg-red-100 text-red-800', Shipped: 'bg-purple-100 text-purple-800', Delivered: 'bg-green-100 text-green-800' };

export default function ConsumerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.orders)).catch(() => setOrders([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-800 mb-6">My orders</h1>
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet. <Link to="/consumer" className="text-primary-600">Browse produce</Link></p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link key={o._id} to={'/consumer/order/' + o._id} className="block bg-white rounded-xl border border-primary-100 shadow-sm p-4 hover:shadow-md transition">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-gray-700">{o.orderId}</span>
                <span className={`px-2 py-1 rounded text-sm font-medium ${STATUS_COLORS[o.status] || 'bg-gray-100'}`}>{o.status}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{o.farmer?.name} · {o.expectedDeliveryDate ? new Date(o.expectedDeliveryDate).toLocaleDateString() : '—'}</p>
              <p className="text-primary-600 font-medium mt-1">₹{o.total?.toFixed(2)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
