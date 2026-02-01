import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-primary-50">
      <header className="bg-white border-b border-primary-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-primary-700 flex items-center gap-2">
            <span className="text-2xl">🌾</span> Farmdirect
          </Link>
          <nav className="flex items-center gap-4">
            {!user ? (
              <>
                <Link to="/login" className="text-gray-600 hover:text-primary-600 transition">Login</Link>
                <Link to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition">Sign up</Link>
              </>
            ) : (
              <>
                {user.role === 'consumer' && (
                  <>
                    <Link to="/consumer" className="text-gray-600 hover:text-primary-600 transition">Browse</Link>
                    <Link to="/consumer/orders" className="text-gray-600 hover:text-primary-600 transition">My Orders</Link>
                  </>
                )}
                {user.role === 'farmer' && (
                  <>
                    <Link to="/farmer" className="text-gray-600 hover:text-primary-600 transition">Dashboard</Link>
                    <Link to="/farmer/add-produce" className="text-gray-600 hover:text-primary-600 transition">Add Produce</Link>
                    <Link to="/farmer/produce" className="text-gray-600 hover:text-primary-600 transition">Produce</Link>
                    <Link to="/farmer/orders" className="text-gray-600 hover:text-primary-600 transition">Orders</Link>
                  </>
                )}
                <span className="text-sm text-gray-500">{user.name}</span>
                <button onClick={logout} className="text-gray-500 hover:text-red-600 transition text-sm">Logout</button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-primary-100 py-6 text-center text-gray-500 text-sm">
        Farmdirect — Farm to Table. © {new Date().getFullYear()}
      </footer>
    </div>
  );
}
