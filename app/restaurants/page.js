"use client";
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RestaurantListPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/auth/login');
      return;
    }
    setUser(JSON.parse(storedUser));

    const fetchRestaurants = async () => {
      try {
        const data = await api.get('/api/restaurants');
        setRestaurants(data || []);
      } catch (e) {
        console.error("Failed to fetch restaurants");
      }
    };
    fetchRestaurants();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white p-6 sm:p-12">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
              Marketplace
            </h1>
            <p className="text-gray-400 mt-2 text-lg">Explore the finest cuisines in your area</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            {user.role === 'ADMIN' && (
              <Link href="/admin" className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-all shadow-lg hover:shadow-white/10 active:scale-95">
                Admin Panel
              </Link>
            )}
            <Link href="/orders/history" className="px-6 py-3 border border-gray-800 text-gray-300 font-bold rounded-xl hover:border-blue-500 hover:text-white transition-all active:scale-95">
              Order History
            </Link>
            <button onClick={handleLogout} className="px-6 py-3 border border-red-900/50 text-red-500 hover:bg-red-900/20 font-bold rounded-xl transition-all active:scale-95">
              Logout
            </button>
          </div>
        </header>

        {restaurants.length === 0 ? (
          <div className="text-center py-20 bg-gray-950 border border-gray-900 rounded-3xl animate-pulse">
            <p className="text-gray-500 text-xl italic">No restaurants available at the moment...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {restaurants.map((res) => (
              <div 
                key={res.id} 
                className="group relative bg-gray-900/50 border border-gray-800 rounded-3xl p-8 hover:border-blue-500/50 hover:shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)] transition-all duration-300 backdrop-blur-sm"
              >
                <div className="absolute top-6 right-8 w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                
                <h2 className="text-2xl font-bold mb-2 group-hover:text-blue-400 transition-colors uppercase tracking-wide">
                  {res.name}
                </h2>
                <div className="space-y-1 mb-8">
                  <p className="text-gray-400 font-medium flex items-center gap-2">
                    <span className="text-blue-500">📍</span> {res.address}
                  </p>
                  <p className="text-gray-500 text-sm flex items-center gap-2">
                    <span className="text-indigo-500">📞</span> {res.contactNumber}
                  </p>
                </div>
                
                <Link 
                  href={`/restaurants/${res.id}`} 
                  className="w-full mt-auto block py-4 bg-gray-800/50 hover:bg-blue-600 text-white text-center font-bold rounded-2xl transition-all shadow-inner active:scale-[0.98]"
                >
                  View Selection
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
