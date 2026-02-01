import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-[calc(100vh-120px)] flex flex-col items-center justify-center px-4 bg-primary-50">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold text-primary-800 mb-4">Fresh from farm to your table</h1>
        <p className="text-gray-600 text-lg mb-10">Connect with local farmers. Pre-order fresh produce and pay online.</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register?role=farmer" className="bg-primary-600 text-white px-8 py-4 rounded-xl font-medium hover:bg-primary-700 transition">I am a Farmer</Link>
          <Link to="/register?role=consumer" className="bg-white text-primary-700 border-2 border-primary-500 px-8 py-4 rounded-xl font-medium hover:bg-primary-50 transition">I am a Consumer</Link>
        </div>
      </div>
    </div>
  );
}
