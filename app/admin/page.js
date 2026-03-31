"use client";
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('restaurants');
  const [user, setUser] = useState(null);
  const router = useRouter();

  // Forms
  const [resForm, setResForm] = useState({ name: '', address: '', contactNumber: '' });
  const [editingRes, setEditingRes] = useState(null);
  
  const [selectedResId, setSelectedResId] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [menuForm, setMenuForm] = useState({ name: '', description: '', price: 0 });
  const [editingMenuItem, setEditingMenuItem] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (!storedUser || storedUser.role !== 'ADMIN') {
      router.push('/restaurants');
      return;
    }
    setUser(storedUser);
    fetchRestaurants();
    fetchAllOrders();
  }, [router]);

  const fetchRestaurants = async () => {
    const data = await api.get('/api/restaurants');
    setRestaurants(data || []);
  };

  const fetchAllOrders = async () => {
    const data = await api.get('/api/orders');
    setAllOrders(data || []);
  };

  const fetchMenu = async (id) => {
    setSelectedResId(id);
    const data = await api.get(`/api/restaurants/${id}/menu`);
    setMenuItems(data || []);
    setActiveTab('menu');
  };

  const updateOrderStatus = async (orderId, status) => {
    await api.patch(`/api/orders/${orderId}?status=${status}`);
    fetchAllOrders();
  };

  // Restaurant Actions
  const handleResSubmit = async (e) => {
    e.preventDefault();
    if (editingRes) {
      await api.put(`/api/restaurants/${editingRes.id}`, resForm);
    } else {
      await api.post('/api/restaurants', resForm);
    }
    setResForm({ name: '', address: '', contactNumber: '' });
    setEditingRes(null);
    fetchRestaurants();
  };

  const deleteRes = async (id) => {
    if (!confirm('Are you sure?')) return;
    await api.delete(`/api/restaurants/${id}`);
    fetchRestaurants();
  };

  // Menu Actions
  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    if (editingMenuItem) {
      await api.put(`/api/restaurants/menu/${editingMenuItem.id}`, menuForm);
    } else {
      await api.post(`/api/restaurants/${selectedResId}/menu`, menuForm);
    }
    setMenuForm({ name: '', description: '', price: 0 });
    setEditingMenuItem(null);
    fetchMenu(selectedResId);
  };

  const deleteMenuItem = async (id) => {
    if (!confirm('Are you sure?')) return;
    await api.delete(`/api/restaurants/menu/${id}`);
    fetchMenu(selectedResId);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white p-6 sm:p-12 selection:bg-blue-500 selection:text-white">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-8 border-b border-gray-900">
          <div>
            <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-300 via-blue-500 to-indigo-600 bg-clip-text text-transparent italic tracking-tight">
              Admin Hub
            </h1>
            <p className="text-gray-400 mt-2 text-lg">Centralize and manage your restaurant ecosystem</p>
          </div>
          <button onClick={() => router.push('/restaurants')} className="px-6 py-3 bg-gray-900 text-gray-300 font-bold rounded-xl border border-gray-800 hover:border-blue-500 hover:text-white transition-all active:scale-95 shadow-lg shadow-blue-500/5">
            Back to Marketplace
          </button>
        </header>

        <div className="flex gap-4 p-1.5 bg-gray-950/50 backdrop-blur-3xl rounded-2xl w-fit border border-gray-900 shadow-2xl">
          <button 
            onClick={() => setActiveTab('restaurants')}
            className={`px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'restaurants' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Restaurants
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            disabled={!selectedResId}
            className={`px-8 py-3 rounded-xl font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed ${activeTab === 'menu' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Menu Designer
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-8 py-3 rounded-xl font-bold transition-all ${activeTab === 'orders' ? 'bg-green-600 text-white shadow-lg shadow-green-500/30' : 'text-gray-500 hover:text-gray-300'}`}
          >
            All Orders
          </button>
        </div>

        {activeTab === 'restaurants' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* ... [Restaurant Form and List as before] ... */}
            <div className="lg:col-span-1 space-y-6">
              <div className="p-8 bg-gray-900/40 rounded-3xl border border-gray-800 shadow-xl backdrop-blur-xl sticky top-12">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-blue-500">🏢</span> {editingRes ? 'Modify Profile' : 'Link New Entity'}
                </h3>
                <form onSubmit={handleResSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1.5 ml-1 uppercase tracking-widest text-[10px]">Name</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                      value={resForm.name} onChange={(e) => setResForm({...resForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1.5 ml-1 uppercase tracking-widest text-[10px]">Address</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                      value={resForm.address} onChange={(e) => setResForm({...resForm, address: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1.5 ml-1 uppercase tracking-widest text-[10px]">Contact</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                      value={resForm.contactNumber} onChange={(e) => setResForm({...resForm, contactNumber: e.target.value})}
                    />
                  </div>
                  <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl transition-all shadow-lg active:scale-[0.98]">
                    {editingRes ? 'Save Changes' : 'Initialize Restaurant'}
                  </button>
                </form>
              </div>
            </div>
            <div className="lg:col-span-2 space-y-4">
               {restaurants.map(r => (
                 <div key={r.id} className="group p-6 bg-gray-900/20 border border-gray-800/50 rounded-2xl hover:bg-gray-900/40 hover:border-blue-500/50 transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
                    <div className="flex-1">
                      <h4 className="text-xl font-black text-gray-100 uppercase tracking-wide group-hover:text-blue-400">{r.name}</h4>
                      <p className="text-gray-400 font-medium text-sm mt-1 flex items-center gap-2 italic">📍 {r.address}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => fetchMenu(r.id)} className="px-5 py-2.5 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg font-bold text-xs uppercase transition-all">Designer</button>
                      <button onClick={() => {setEditingRes(r); setResForm(r)}} className="px-5 py-2.5 bg-gray-800/10 text-gray-400 hover:bg-white hover:text-black rounded-lg font-bold text-xs uppercase transition-all">Modify</button>
                      <button onClick={() => deleteRes(r.id)} className="px-5 py-2.5 bg-red-900/10 text-red-500 hover:bg-red-600 hover:text-white rounded-lg font-bold text-xs uppercase transition-all">Purge</button>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        {/* Menu Tab Remains Identical to before */}
        {activeTab === 'menu' && (
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="lg:col-span-1 space-y-6">
                <div className="p-8 bg-gray-900/40 rounded-3xl border border-gray-800 shadow-xl backdrop-blur-xl">
                   <h3 className="text-2xl font-bold mb-6 italic tracking-tight">Item Specification</h3>
                   <form onSubmit={handleMenuSubmit} className="space-y-4">
                      <input type="text" placeholder="Item Name" required className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl" value={menuForm.name} onChange={(e) => setMenuForm({...menuForm, name: e.target.value})} />
                      <textarea placeholder="Description" required className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl min-h-[100px]" value={menuForm.description} onChange={(e) => setMenuForm({...menuForm, description: e.target.value})} />
                      <input type="number" placeholder="Price" required className="w-full px-4 py-3 bg-black border border-gray-800 rounded-xl" value={menuForm.price} onChange={(e) => setMenuForm({...menuForm, price: parseFloat(e.target.value)})} />
                      <button type="submit" className="w-full py-4 bg-indigo-600 rounded-xl font-black uppercase italic tracking-tighter">Save Selection</button>
                   </form>
                </div>
             </div>
             <div className="lg:col-span-2 space-y-4">
                {menuItems.map(item => (
                  <div key={item.id} className="p-6 bg-gray-900/10 border border-gray-800/30 rounded-2xl flex justify-between items-center group hover:border-indigo-500">
                     <div>
                       <h4 className="text-xl font-black italic tracking-tighter">{item.name}</h4>
                       <p className="text-gray-500 text-sm">{item.description}</p>
                     </div>
                     <div className="flex gap-2">
                        <span className="px-3 py-1 bg-green-950/20 text-green-500 border border-green-900/30 rounded-full font-black text-xs italic">${item.price}</span>
                        <button onClick={() => deleteMenuItem(item.id)} className="text-gray-600 hover:text-red-500 transition-colors">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
                        </button>
                     </div>
                  </div>
                ))}
             </div>
           </div>
        )}

        {/* Global Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {allOrders.map(order => (
               <div key={order.id} className="p-8 bg-gray-900/20 border border-gray-800/50 rounded-[32px] hover:border-green-500/50 transition-all backdrop-blur-3xl group">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                    <div>
                      <h4 className="text-sm font-black text-blue-500 uppercase tracking-widest">Customer: {order.userId}</h4>
                      <p className="text-2xl font-black italic tracking-tighter uppercase text-gray-200">{order.id}</p>
                    </div>
                    <div className="flex gap-3">
                       <select 
                          className="px-4 py-1.5 bg-black border border-gray-800 rounded-full text-[10px] font-black tracking-widest uppercase italic outline-none focus:ring-2 focus:ring-green-500"
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                       >
                          <option value="PENDING">Pending</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                       </select>
                       <span className="px-4 py-1.5 bg-green-950/20 text-green-500 border border-green-900/30 rounded-full text-[10px] font-black tracking-widest uppercase italic">
                         {order.paymentStatus}
                       </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                    <div className="space-y-2">
                       {order.items.map((it, idx) => (
                         <p key={idx} className="text-xs text-gray-500 font-bold italic tracking-wider">
                           <span className="text-blue-500">x{it.quantity}</span> {it.menuItemName} - ${(it.price * it.quantity).toFixed(2)}
                         </p>
                       ))}
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] mb-1">Revenue Generated</p>
                       <p className="text-4xl font-black italic tracking-tighter text-white">${order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>
               </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
