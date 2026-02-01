import { Link } from 'react-router-dom';

export default function ProductCard({ produce }) {
  const farmerName = produce.farmer?.name || 'Farmer';
  const distance = produce.distance != null ? produce.distance : '—';
  const price = produce.unit === 'dozen' ? `₹${produce.pricePerKg}/dozen` : `₹${produce.pricePerKg}/kg`;
  const img = produce.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop';

  return (
    <Link to={`/consumer/product/${produce._id}`} className="block bg-white rounded-xl border border-primary-100 shadow-sm hover:shadow-md transition overflow-hidden">
      <div className="aspect-[4/3] bg-primary-100 relative">
        <img src={img} alt={produce.name} className="w-full h-full object-cover" />
        <span className="absolute top-2 left-2 px-2 py-1 bg-white/90 rounded text-xs font-medium text-primary-700">{produce.category}</span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 truncate">{produce.name}</h3>
        <p className="text-primary-600 font-medium mt-1">{price}</p>
        <p className="text-sm text-gray-500 mt-1">{farmerName}</p>
        <p className="text-sm text-gray-500">{distance} km away</p>
      </div>
    </Link>
  );
}
