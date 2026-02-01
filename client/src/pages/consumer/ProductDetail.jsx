import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produce, setProduce] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/produce/' + id).then((res) => setProduce(res.produce)).catch(() => setProduce(null)).finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((i) => i.produceId === produce._id);
    const q = Math.min(quantity, produce.quantityAvailable);
    if (existing) existing.quantity += q;
    else cart.push({ produceId: produce._id, name: produce.name, pricePerKg: produce.unit === 'dozen' ? produce.pricePerKg : produce.pricePerKg, unit: produce.unit || 'kg', quantity: q });
    localStorage.setItem('cart', JSON.stringify(cart));
    navigate('/consumer/checkout');
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;
  if (!produce) return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-gray-500">Produce not found.</div>;

  const pricePerUnit = produce.unit === 'dozen' ? produce.pricePerKg : produce.pricePerKg;
  const total = (pricePerUnit * quantity).toFixed(2);
  const img = produce.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=500&fit=crop';
  const from = produce.availabilityFrom ? new Date(produce.availabilityFrom).toLocaleDateString() : '—';
  const to = produce.availabilityTo ? new Date(produce.availabilityTo).toLocaleDateString() : '—';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-primary-100 shadow-sm overflow-hidden flex flex-col md:flex-row">
        <div className="md:w-1/2 aspect-video md:aspect-auto md:min-h-[400px] bg-primary-100">
          <img src={img} alt={produce.name} className="w-full h-full object-cover" />
        </div>
        <div className="p-6 md:p-8 flex flex-col">
          <span className="text-sm text-primary-600 font-medium">{produce.category}</span>
          <h1 className="text-2xl font-bold text-gray-800 mt-1">{produce.name}</h1>
          <p className="text-primary-600 font-semibold text-xl mt-2">{produce.unit === 'dozen' ? '₹' + produce.pricePerKg + '/dozen' : '₹' + produce.pricePerKg + '/kg'}</p>
          <p className="text-gray-600 mt-2">{produce.farmer?.name} · {produce.distance} km away</p>
          <p className="text-sm text-gray-500 mt-1">Available: {produce.quantityAvailable} {produce.unit}</p>
          <p className="text-sm text-gray-500">Availability: {from} – {to}</p>
          {produce.description && <p className="text-gray-600 mt-4">{produce.description}</p>}
          <div className="mt-6 flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Quantity</label>
            <input type="number" min={0.1} step={0.1} max={produce.quantityAvailable} value={quantity} onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)} className="w-24 px-3 py-2 border border-gray-300 rounded-lg" />
            <span className="text-gray-500">{produce.unit}</span>
          </div>
          <p className="text-lg font-semibold text-primary-700 mt-2">Total: ₹{total}</p>
          <button onClick={addToCart} disabled={quantity <= 0 || quantity > produce.quantityAvailable} className="mt-6 bg-primary-600 text-white py-3 px-6 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 transition">
            Pre-Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
