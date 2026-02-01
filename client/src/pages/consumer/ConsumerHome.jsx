import { useState, useEffect } from 'react';
import api from '../../lib/api';
import ProductCard from '../../components/ProductCard';

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains'];

export default function ConsumerHome() {
  const [produce, setProduce] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxDistance, setMaxDistance] = useState('');
  const [location, setLocation] = useState({ lat: null, lng: null });

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (maxDistance) params.set('maxDistance', maxDistance);
    if (location.lat != null) params.set('lat', location.lat);
    if (location.lng != null) params.set('lng', location.lng);
    api.get('/produce?' + params.toString()).then((res) => setProduce(res.produce)).catch(() => setProduce([])).finally(() => setLoading(false));
  }, [category, search, minPrice, maxPrice, maxDistance, location.lat, location.lng]);

  const detectLocation = () => {
    if (!navigator.geolocation) { alert('Location not supported.'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('Location denied.')
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-primary-800">Nearby produce</h1>
        <button type="button" onClick={detectLocation} className="text-sm bg-primary-100 text-primary-700 px-4 py-2 rounded-lg hover:bg-primary-200">Detect my location</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <input type="text" placeholder="Search by product name" value={search} onChange={(e) => setSearch(e.target.value)} className="md:col-span-2 px-4 py-2 border border-gray-300 rounded-lg" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Min price" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg" />
        <input type="number" placeholder="Max price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg" />
        <input type="number" placeholder="Max distance (km)" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg" />
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>
      ) : produce.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No produce found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {produce.map((p) => <ProductCard key={p._id} produce={p} />)}
        </div>
      )}
    </div>
  );
}
