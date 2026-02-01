import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../lib/api';

const STATUS_COLORS = { Placed: 'bg-amber-100 text-amber-800', Accepted: 'bg-blue-100 text-blue-800', Rejected: 'bg-red-100 text-red-800', Shipped: 'bg-purple-100 text-purple-800', Delivered: 'bg-green-100 text-green-800' };

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/' + id).then((res) => setOrder(res.order)).catch(() => setOrder(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!order) return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-gray-500">Order not found.</div>;

  const statusClass = STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800';
  const deliveryDate = order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : '-';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-primary-100 shadow-sm p-6">
        <h1 className="text-2xl font-bold text-primary-800 mb-4">Order confirmed</h1>
        <p className="text-lg font-mono text-gray-700 mb-6">Order ID: {order.orderId}</p>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-sm font-medium text-gray-600">Status:</span>
          <span className={'px-3 py-1 rounded-full text-sm font-medium ' + statusClass}>{order.status}</span>
        </div>
        <div className="space-y-2 text-gray-700">
          <p><span className="font-medium">Farmer:</span> {order.farmer && order.farmer.name} - {order.farmer && order.farmer.village}</p>
          <p><span className="font-medium">Delivery address:</span> {order.deliveryAddress}</p>
          <p><span className="font-medium">Expected delivery:</span> {deliveryDate}</p>
        </div>
        <h2 className="font-semibold text-gray-800 mt-6 mb-2">Items</h2>
        <ul className="divide-y divide-gray-100">
          {order.items && order.items.map((item, idx) => (
            <li key={idx} className="py-2 flex justify-between">
              <span>{item.name} x {item.quantity} {item.unit}</span>
              <span>Rs {item.total && item.total.toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <p className="text-lg font-semibold text-primary-700 pt-2">Total: ₹{order.total && order.total.toFixed(2)}</p>
        <Link to="/consumer/orders" className="inline-block mt-6 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700">View all orders</Link>
      </div>
    </div>
  );
}
