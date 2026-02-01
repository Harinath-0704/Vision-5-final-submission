import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

const CATEGORIES = ['Vegetables', 'Fruits', 'Grains'];
const UNITS = ['kg', 'dozen', 'unit'];

export default function AddProduce() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Vegetables');
  const [pricePerKg, setPricePerKg] = useState('');
  const [quantityAvailable, setQuantityAvailable] = useState('');
  const [unit, setUnit] = useState('kg');
  const [availabilityFrom, setAvailabilityFrom] = useState('');
  const [availabilityTo, setAvailabilityTo] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const from = availabilityFrom ? new Date(availabilityFrom).toISOString() : new Date().toISOString();
      const to = availabilityTo ? new Date(availabilityTo).toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      await api.post('/produce', {
        name,
        category,
        pricePerKg: parseFloat(pricePerKg),
        quantityAvailable: parseFloat(quantityAvailable),
        unit,
        availabilityFrom: from,
        availabilityTo: to,
        image: image || undefined,
        description: description || undefined
      });
      navigate('/farmer/produce');
    } catch (err) {
      setError(err.message || 'Failed to add produce');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-primary-800 mb-6">Add produce</h1>
      <div className="bg-white rounded-2xl border border-primary-100 shadow-sm p-6">
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Produce name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="e.g. Tomatoes" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price per kg (Rs)</label>
              <input type="number" min={0} step={0.01} value={pricePerKg} onChange={(e) => setPricePerKg(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity available</label>
              <input type="number" min={0} step={0.1} value={quantityAvailable} onChange={(e) => setQuantityAvailable(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="100" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
              {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available from</label>
              <input type="date" value={availabilityFrom} onChange={(e) => setAvailabilityFrom(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Available to</label>
              <input type="date" value={availabilityTo} onChange={(e) => setAvailabilityTo(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL (optional)</label>
            <input type="url" value={image} onChange={(e) => setImage(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="https://..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Brief description" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50">Add produce</button>
        </form>
      </div>
    </div>
  );
}
