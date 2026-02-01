import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

const STATUS_COLORS = { Placed: 'bg-amber-100 text-amber-800', Accepted: 'bg-blue-100 text-blue-800', Rejected: 'bg-red-100 text-red-800', Shipped: 'bg-purple-100 text-purple-800', Delivered: 'bg-green-100 text-green-800' };

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    api.get('/orders').then((res) => setOrders(res.orders || [])).catch(() => setOrders([])).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put('/orders/' + orderId + '/status', { status });
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-800 mb-6">Incoming orders</h1>
      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="bg-white rounded-xl border border-primary-100 shadow-sm p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-gray-700">{o.orderId}</span>
                <span className={'px-2 py-1 rounded text-sm font-medium ' + (STATUS_COLORS[o.status] || 'bg-gray-100')}>{o.status}</span>
              </div>
              <p className="text-sm text-gray-600">{o.consumer && o.consumer.name} · {o.deliveryAddress}</p>
              <p className="text-primary-600 font-medium mt-1">₹{o.total && o.total.toFixed(2)}</p>
              {o.status === 'Placed' && (
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={() => updateStatus(o._id, 'Accepted')} className="bg-primary-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-primary-700">Accept</button>
                  <button type="button" onClick={() => updateStatus(o._id, 'Rejected')} className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm font-medium hover:bg-red-200">Reject</button>
                </div>
              )}
              {o.status === 'Accepted' && (
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={() => updateStatus(o._id, 'Shipped')} className="bg-primary-100 text-primary-800 px-3 py-1 rounded text-sm font-medium hover:bg-primary-200">Mark Shipped</button>
                </div>
              )}
              {o.status === 'Shipped' && (
                <div className="flex gap-2 mt-3">
                  <button type="button" onClick={() => updateStatus(o._id, 'Delivered')} className="bg-green-100 text-green-800 px-3 py-1 rounded text-sm font-medium hover:bg-green-200">Mark Delivered</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
