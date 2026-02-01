import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

function loadScript(src) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('cart');
    if (!raw) { navigate('/consumer'); return; }
    setCart(JSON.parse(raw));
  }, [navigate]);

  useEffect(() => {
    if (user && user.deliveryAddress) setDeliveryAddress(user.deliveryAddress);
  }, [user]);

  const total = cart.length ? Math.round(cart.reduce((s, i) => s + i.pricePerKg * i.quantity, 0) * 100) / 100 : 0;

  const handlePay = async () => {
    if (!deliveryAddress.trim()) { setError('Enter delivery address'); return; }
    setError('');
    setLoading(true);
    try {
      const items = cart.map((i) => ({ produceId: i.produceId, quantity: i.quantity }));
      const expDate = expectedDate ? new Date(expectedDate).toISOString() : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
      const data = await api.post('/payment/create-order', { items, deliveryAddress: deliveryAddress.trim(), expectedDeliveryDate: expDate });
      const ok = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!ok) { setError('Payment script failed'); setLoading(false); return; }
      const handler = async (response) => {
        try {
          const res = await api.post('/payment/verify', {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            items: data.orderPayload.items,
            deliveryAddress: data.orderPayload.deliveryAddress,
            expectedDeliveryDate: data.orderPayload.expectedDeliveryDate
          });
          localStorage.removeItem('cart');
          navigate('/consumer/order/' + res.order._id);
        } catch (err) { setError(err.message); } finally { setLoading(false); }
      };
      const opts = { key: data.keyId, amount: Math.round(total * 100), currency: 'INR', name: 'Farmdirect', description: 'Farm produce', order_id: data.razorpayOrderId, handler, prefill: { email: user && user.email ? user.email : '', name: user && user.name ? user.name : '' } };
      const rzp = new window.Razorpay(opts);
      rzp.on('payment.failed', () => { setError('Payment failed'); setLoading(false); });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Could not create payment');
      setLoading(false);
    }
  };

  if (cart.length === 0) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-800 mb-6">Checkout</h1>
      <div className="bg-white rounded-2xl border border-primary-100 shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Order summary</h2>
        <ul className="divide-y divide-gray-100">
          {cart.map((i) => (
            <li key={i.produceId} className="py-2 flex justify-between">
              <span>{i.name} x {i.quantity} {i.unit}</span>
              <span>₹{(i.pricePerKg * i.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <p className="text-lg font-semibold text-primary-700 pt-2">Total: ₹{total.toFixed(2)}</p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Delivery address</label>
          <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Full address" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expected delivery date (optional)</label>
          <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
        </div>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button onClick={handlePay} disabled={loading} className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50">Pay with Razorpay</button>
      </div>
    </div>
  );
}
