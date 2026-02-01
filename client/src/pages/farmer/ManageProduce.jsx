import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

export default function ManageProduce() {
  const [produce, setProduce] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProduce = () => {
    api.get('/produce/my').then((res) => setProduce(res.produce || [])).catch(() => setProduce([])).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProduce();
  }, []);

  const toggleAvailability = async (id, isAvailable) => {
    try {
      await api.put('/produce/' + id, { isAvailable: !isAvailable });
      fetchProduce();
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteProduce = async (id) => {
    if (!confirm('Delete this produce?')) return;
    try {
      await api.delete('/produce/' + id);
      fetchProduce();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 flex justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary-800">Manage produce</h1>
        <Link to="/farmer/add-produce" className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-700 transition">Add produce</Link>
      </div>
      {produce.length === 0 ? (
        <p className="text-gray-500">No produce yet. <Link to="/farmer/add-produce" className="text-primary-600">Add your first produce</Link></p>
      ) : (
        <div className="space-y-4">
          {produce.map((p) => (
            <div key={p._id} className="bg-white rounded-xl border border-primary-100 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{p.name}</h3>
                <p className="text-sm text-gray-500">{p.category} - ₹{p.pricePerKg}/{p.unit || 'kg'} - Stock: {p.quantityAvailable}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleAvailability(p._id, p.isAvailable)} className={p.isAvailable ? 'bg-green-100 text-green-800 px-3 py-1 rounded text-sm font-medium' : 'bg-gray-100 text-gray-600 px-3 py-1 rounded text-sm font-medium'}>
                  {p.isAvailable ? 'Available' : 'Unavailable'}
                </button>
                <button type="button" onClick={() => deleteProduce(p._id)} className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm font-medium hover:bg-red-200">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
