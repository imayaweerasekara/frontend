"use client";
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      router.push('/auth/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const data = await api.get(`/api/orders/user/${user.username}`);
        setOrders(data || []);
      } catch (e) {
        console.error("Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [router]);

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white p-6 sm:p-12 lg:p-20">
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-gray-900 pb-8">
           <div className="space-y-2">
              <Link href="/restaurants" className="text-gray-500 hover:text-white transition-all flex items-center gap-2 font-black uppercase tracking-widest text-[10px] mb-4">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M10 19l-7-7m0 0l7-7m-7 7h18" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" /></svg>
                Back to marketplace
              </Link>
              <h1 className="text-5xl font-extrabold italic tracking-tighter bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">Your Order Log</h1>
              <p className="text-gray-400 font-medium">Track and review your culinary journey</p>
           </div>
           <div className="px-6 py-3 bg-gray-950 border border-gray-800 rounded-2xl text-xs font-black tracking-widest uppercase">
              Total orders: {orders.length}
           </div>
        </header>

        {orders.length === 0 ? (
          <div className="py-24 text-center bg-gray-900/10 border border-dashed border-gray-800 rounded-[40px] flex flex-col items-center justify-center opacity-40">
             <svg className="w-16 h-16 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" /></svg>
             <p className="uppercase tracking-[0.3em] font-black text-sm">No historical data available</p>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {orders.map((order) => (
              <div key={order.id} className="group p-8 bg-gray-900/20 border border-gray-800/50 rounded-[32px] hover:bg-gray-900/40 hover:border-blue-500/50 transition-all duration-300 backdrop-blur-3xl overflow-hidden">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-600">Order Reference</p>
                      <h3 className="text-xl font-black italic tracking-tighter text-gray-200 uppercase">{order.id}</h3>
                   </div>
                   <div className="flex flex-wrap gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase italic border ${order.status === 'PENDING' ? 'bg-orange-950/20 text-orange-500 border-orange-900/30' : 'bg-green-950/20 text-green-500 border-green-900/30'}`}>
                        {order.status}
                      </span>
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase italic border ${order.paymentStatus === 'PAID' ? 'bg-blue-950/20 text-blue-500 border-blue-900/30' : 'bg-red-950/20 text-red-500 border-red-900/30'}`}>
                        {order.paymentStatus}
                      </span>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                   <div className="space-y-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-800/30 pb-2 italic">
                           <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]"><span className="text-blue-500">x{item.quantity}</span> {item.menuItemName}</span>
                           <span className="font-mono text-gray-500">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                   </div>
                   <div className="text-right flex flex-col items-end">
                      <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Total Valuation</p>
                      <p className="text-5xl font-black italic tracking-tighter">${order.totalAmount.toFixed(2)}</p>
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
