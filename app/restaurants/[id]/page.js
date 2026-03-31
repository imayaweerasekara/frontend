"use client";
import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MenuPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const [menu, setMenu] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetch = async () => {
      const restaurants = await api.get('/api/restaurants');
      const res = restaurants.find(r => r.id.toString() === params.id);
      setRestaurant(res);
      const data = await api.get(`/api/restaurants/${params.id}/menu`);
      setMenu(data || []);
    };
    fetch();
  }, [params.id]);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const calculateTotal = () => cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);

  const placeOrder = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      router.push('/auth/login');
      return;
    }
    
    setLoading(true);
    const orderData = {
      userId: user.username,
      restaurantId: params.id,
      items: cart.map(i => ({ menuItemId: i.id, menuItemName: i.name, quantity: i.quantity, price: i.price })),
      totalAmount: calculateTotal()
    };

    try {
      const res = await api.post('/api/orders', orderData);
      if (res && res.id) {
        // Mock Payment Step
        await api.patch(`/api/orders/${res.id}/payment?status=PAID`);
        alert('Payment Successful & Order Placed!');
        router.push('/orders/history');
      }
    } catch (e) {
      alert('Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 sm:p-12 lg:p-20">
      <header className="max-w-7xl mx-auto mb-16 space-y-4">
        <Link href="/restaurants" className="text-gray-500 hover:text-white transition-all flex items-center gap-2 font-black uppercase tracking-widest text-[10px]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
          Back to marketplace
        </Link>
        {restaurant && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-1000">
            <h1 className="text-6xl font-black italic tracking-tighter text-blue-500 uppercase">{restaurant.name}</h1>
            <p className="text-gray-400 mt-2 text-xl font-medium">Experience {restaurant.address}</p>
          </div>
        )}
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Menu Items */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-2xl font-black uppercase tracking-widest mb-10 text-gray-400 border-b border-gray-900 pb-4">Our Selection</h3>
          {menu.map((item) => (
            <div key={item.id} className="group p-8 bg-gray-900/20 border border-gray-800/50 rounded-[32px] hover:bg-gray-900/40 hover:border-blue-500/50 transition-all duration-300 flex items-center justify-between gap-8 backdrop-blur-3xl overflow-hidden">
               <div className="flex-1">
                 <div className="flex items-center gap-4 mb-2">
                    <h4 className="text-2xl font-black text-white group-hover:text-blue-400 uppercase tracking-tighter transition-all italic">{item.name}</h4>
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-900/30 rounded-full text-[10px] font-black tracking-widest uppercase italic">${item.price.toFixed(2)}</span>
                 </div>
                 <p className="text-gray-500 font-medium leading-relaxed max-w-lg">{item.description}</p>
               </div>
               <button 
                  onClick={() => addToCart(item)}
                  className="p-6 bg-gray-950/50 hover:bg-blue-600 border border-gray-800 text-white rounded-3xl transition-all shadow-xl active:scale-95 group-hover:bg-blue-600/20 group-hover:border-blue-500"
               >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" /></svg>
               </button>
            </div>
          ))}
        </div>

        {/* Sidebar Cart */}
        <div className="lg:col-span-1">
           <div className="sticky top-12 p-10 bg-gray-900/40 border border-gray-800 rounded-[40px] shadow-2xl backdrop-blur-2xl space-y-8 min-h-[500px] flex flex-col transition-all hover:bg-gray-900/50">
              <div className="flex justify-between items-center border-b border-gray-800 pb-6">
                <h3 className="text-3xl font-black uppercase italic tracking-tighter">Your Bag</h3>
                <span className="px-3 py-1 bg-white text-black text-[10px] font-black rounded-lg">{cart.length} ITEMS</span>
              </div>

              {cart.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-20">
                  <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" /></svg>
                  <p className="font-bold text-sm uppercase tracking-widest italic">Bag is currently empty</p>
                </div>
              ) : (
                <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] pr-2 scrollbar-none">
                  {cart.map(i => (
                    <div key={i.id} className="flex justify-between items-center p-4 bg-black/40 rounded-2xl border border-gray-800">
                      <div>
                        <p className="font-black text-xs uppercase italic text-gray-300">{i.name}</p>
                        <p className="text-blue-500 text-[10px] font-black">x{i.quantity} @ ${i.price.toFixed(2)}</p>
                      </div>
                      <button onClick={() => removeFromCart(i.id)} className="text-gray-700 hover:text-red-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-6 border-t border-gray-800 space-y-6">
                <div className="flex justify-between items-center px-2">
                  <span className="text-gray-500 font-black uppercase tracking-widest text-[10px]">Subtotal</span>
                  <span className="text-3xl font-black italic tracking-tighter text-white">${calculateTotal().toFixed(2)}</span>
                </div>

                <button 
                  disabled={cart.length === 0 || loading}
                  onClick={placeOrder}
                  className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-gray-800 disabled:to-gray-900 disabled:opacity-50 text-white font-black text-xl uppercase italic tracking-tighter rounded-2xl shadow-2xl shadow-blue-500/20 active:scale-[0.98] transition-all"
                >
                  {loading ? 'Processing...' : 'Secure Checkout'}
                </button>
                <div className="flex justify-center gap-3 opacity-40">
                  <span className="text-[8px] font-black uppercase tracking-[0.2em]">Verified Secure</span>
                  <span className="text-[8px] font-black uppercase tracking-[0.2em]">•</span>
                  <span className="text-[8px] font-black uppercase tracking-[0.2em]">Instant Delivery</span>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
