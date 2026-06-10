import React, { useState, useEffect, useMemo } from 'react';
import { ClipboardList, ChefHat, Truck, CheckCircle2, Search, ArrowRight, Zap, RefreshCw, Phone } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { SHOP_CONFIG } from '../data';

interface TrackingViewProps {
  activeOrder: Order | null;
  onNavigate: (page: 'home' | 'menu' | 'cart' | 'tracking' | 'contact') => void;
  onCall: () => void;
}

export default function TrackingView({ activeOrder, onNavigate, onCall }: TrackingViewProps) {
  const [searchId, setSearchId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  
  // Local list of all past orders placed in this session browser
  const [orderHistory, setOrderHistory] = useState<Order[]>(() => {
    const saved = localStorage.getItem('village_orders');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(activeOrder || null);

  // Sync state if activeOrder updates from parent
  useEffect(() => {
    if (activeOrder) {
      setSelectedOrder(activeOrder);
      // Ensure it is in the history
      setOrderHistory(prev => {
        if (!prev.find(o => o.id === activeOrder.id)) {
          const updated = [activeOrder, ...prev].slice(0, 5); // limit to 5
          localStorage.setItem('village_orders', JSON.stringify(updated));
          return updated;
        }
        return prev;
      });
    }
  }, [activeOrder]);

  // Reset cancellation confirmation when switching between tracked orders
  useEffect(() => {
    setShowCancelConfirm(false);
  }, [selectedOrder?.id]);

  // Read latest history state
  useEffect(() => {
    const saved = localStorage.getItem('village_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Order[];
        setOrderHistory(parsed);
        // If nothing is selected but we have history, pre-select the latest one
        if (!selectedOrder && parsed.length > 0) {
          setSelectedOrder(parsed[0]);
        }
      } catch (e) { /* ignore */ }
    }
  }, []);

  // AUTOMATIC ORDER PROGRESSION SIMULATOR
  // To make the tracking feel alive, we transition stages automatically and save to local state.
  useEffect(() => {
    if (!selectedOrder) return;
    if (selectedOrder.status === 'Delivered' || selectedOrder.status === 'Cancelled') return;

    // Advanced every 45 seconds to keep it visible under standard user sessions
    const interval = setInterval(() => {
      setSelectedOrder(current => {
        if (!current) return null;
        let nextStatus: OrderStatus = current.status;

        if (current.status === 'Confirmed') {
          nextStatus = 'Preparing';
        } else if (current.status === 'Preparing') {
          nextStatus = 'Out for Delivery';
        } else if (current.status === 'Out for Delivery') {
          nextStatus = 'Delivered';
        }

        const updatedOrder: Order = { ...current, status: nextStatus };
        
        // Update in history as well so it persists
        setOrderHistory(prev => {
          const newHistory = prev.map(o => o.id === current.id ? updatedOrder : o);
          localStorage.setItem('village_orders', JSON.stringify(newHistory));
          return newHistory;
        });

        return updatedOrder;
      });
    }, 45000); // 45 seconds

    return () => clearInterval(interval);
  }, [selectedOrder?.id, selectedOrder?.status]);

  // Method to manually step through order stages (perfect for testing / user demos!)
  const handleForceAdvanceStatus = (nextStatus: OrderStatus) => {
    if (!selectedOrder) return;
    const updatedOrder: Order = { ...selectedOrder, status: nextStatus };
    setSelectedOrder(updatedOrder);

    // Update history
    setOrderHistory(prev => {
      const newHistory = prev.map(o => o.id === selectedOrder.id ? updatedOrder : o);
      localStorage.setItem('village_orders', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const handleCancelOrder = () => {
    if (!selectedOrder) return;
    const updatedOrder: Order = { ...selectedOrder, status: 'Cancelled' };
    setSelectedOrder(updatedOrder);
    setShowCancelConfirm(false);

    // Update histories
    setOrderHistory(prev => {
      const newHistory = prev.map(o => o.id === selectedOrder.id ? updatedOrder : o);
      localStorage.setItem('village_orders', JSON.stringify(newHistory));
      return newHistory;
    });

    // Alert owner over WhatsApp about cancellation
    const cancelMsg = `*🚫 ORDER CANCELLATION REQUEST - ${SHOP_CONFIG.name}*
----------------------------------------
*Order ID:* #${selectedOrder.id}
*Customer Name:* ${selectedOrder.customerName}
*Phone Number:* ${selectedOrder.customerPhone}
----------------------------------------
_Namaste! I want to cancel my food order. I do not need it anymore. Please stop preparation. Sorry for the trouble!_`;

    window.open(`https://wa.me/${SHOP_CONFIG.countryCode}${SHOP_CONFIG.ownerPhone}?text=${encodeURIComponent(cancelMsg)}`, '_blank');
  };

  const handleSearchOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchId.trim().toUpperCase();
    if (!query) return;

    const found = orderHistory.find(o => o.id === query || o.id.includes(query));
    if (found) {
      setSelectedOrder(found);
      setErrorMessage('');
    } else {
      setErrorMessage(`Order ID "${query}" not found in this browser's memory. Check the ID and try again.`);
    }
  };

  // Define steps configurations
  const steps: { key: OrderStatus; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      key: 'Confirmed',
      label: 'Order Confirmed',
      desc: 'Owner received WhatsApp details',
      icon: <ClipboardList size={22} />
    },
    {
      key: 'Preparing',
      label: 'Preparing Feast',
      desc: 'Wok is hot and rice is cooking',
      icon: <ChefHat size={22} className="animate-pulse" />
    },
    {
      key: 'Out for Delivery',
      label: 'Out for Delivery',
      desc: 'Riding fast through streets to you',
      icon: <Truck size={22} />
    },
    {
      key: 'Delivered',
      label: 'Delivered & Tasty',
      desc: 'Hot fried rice in your house!',
      icon: <CheckCircle2 size={22} />
    }
  ];

  // Calculate percentage progress Bar fill
  const progressPercentage = useMemo(() => {
    if (!selectedOrder) return 0;
    switch (selectedOrder.status) {
      case 'Confirmed': return 12;
      case 'Preparing': return 42;
      case 'Out for Delivery': return 75;
      case 'Delivered': return 100;
      case 'Cancelled': return 0;
      default: return 0;
    }
  }, [selectedOrder?.status]);

  // Check which stage is active/complete
  const isStepPassedOrActive = (currentStatus: OrderStatus, stepStatus: OrderStatus) => {
    const orderScore = { Confirmed: 1, Preparing: 2, 'Out for Delivery': 3, Delivered: 4 };
    return orderScore[currentStatus] >= orderScore[stepStatus];
  };

  const isStepCurrent = (currentStatus: OrderStatus, stepStatus: OrderStatus) => {
    return currentStatus === stepStatus;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-black font-display text-slate-800 mb-2 flex items-center gap-2">
          <Truck className="text-orange-600" /> Live Tracking Status
        </h1>
        <p className="text-xs text-slate-500 mb-6">
          Track the journey of your delicious wok-cooked meal. Works perfectly on slow connections.
        </p>

        {/* Search tool for other orders */}
        <form onSubmit={handleSearchOrder} className="bg-white rounded-3xl border border-slate-100 p-4 shadow-2xs mb-6">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Search Your Order ID</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search size={14} />
              </span>
              <input
                id="track-search-input"
                type="text"
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
                placeholder="Type e.g. VFW-3921"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 uppercase font-mono font-bold"
              />
            </div>
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer shrink-0"
            >
              Track ID
            </button>
          </div>
          {errorMessage && (
            <p className="text-red-600 text-[11px] font-semibold mt-1.5 ml-1">⚠️ {errorMessage}</p>
          )}
        </form>

        {/* Selected Order Tracking Display */}
        {selectedOrder ? (
          <div className="space-y-6">
            {/* Main status tracking panel */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-2xs">
              <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-3 mb-5">
                <div>
                  <span className="text-xs text-slate-400 font-mono font-bold block">ACTIVE ORDER</span>
                  <span className="text-sm md:text-base font-bold font-mono text-orange-600">#{selectedOrder.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-sm inline-block font-mono">
                    ⏰ Est: {selectedOrder.estimatedDeliveryTime}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">Placed at {selectedOrder.timestamp}</p>
                </div>
              </div>

              {/* Graphical State Tracker */}
              {selectedOrder.status === 'Cancelled' ? (
                <div className="bg-red-50 text-red-900 border border-red-100 p-4 rounded-2xl flex items-start gap-3 my-6 select-none">
                  <span className="text-xl">❌</span>
                  <div>
                    <h4 className="font-extrabold text-sm text-red-800 font-display">This Order Was Cancelled</h4>
                    <p className="text-[11px] text-red-700 leading-normal font-sans mt-0.5">
                      You cancelled this order. It will not be prepared or delivered. If you cancelled by mistake, you can place a new order!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative mt-8 mb-10 px-2 select-none">
                  {/* Horizontal Background Lane */}
                  <div className="absolute top-[21px] left-8 right-8 h-1.5 bg-slate-100 rounded-full">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-700 shadow-xs"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>

                  {/* Vertical visual tracking for mobile, horizontal for tablets/desktops represented as nice nodes */}
                  <div className="relative flex justify-between">
                    {steps.map((st) => {
                      const passed = isStepPassedOrActive(selectedOrder.status, st.key);
                      const current = isStepCurrent(selectedOrder.status, st.key);

                      return (
                        <div key={st.key} className="flex flex-col items-center max-w-[80px] text-center z-10 shrink-0">
                          <span className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                            current
                              ? 'bg-orange-500 text-white scale-110 shadow-md ring-4 ring-orange-100 border border-orange-400'
                              : passed
                              ? 'bg-emerald-500 text-white shadow-sm'
                              : 'bg-slate-50 text-slate-300 border border-slate-100'
                          }`}>
                            {st.icon}
                          </span>
                          
                          <span className={`text-[10px] sm:text-xs font-bold leading-tight mt-2.5 block ${
                            current ? 'text-orange-600' : passed ? 'text-emerald-600' : 'text-slate-400'
                          }`}>
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Status details paragraph */}
              <div className={`rounded-2xl p-4 text-xs leading-normal mb-4 border ${
                selectedOrder.status === 'Cancelled'
                  ? 'bg-red-50/50 border-red-100 text-slate-700'
                  : 'bg-orange-50/50 border-orange-100/50 text-slate-700'
              }`}>
                <span className={`font-bold block mb-0.5 ${
                  selectedOrder.status === 'Cancelled' ? 'text-red-950' : 'text-orange-950'
                }`}>
                  {selectedOrder.status === 'Cancelled' ? '❌ Cancellation Complete:' : '🚀 Current Status Update:'}
                </span>
                {selectedOrder.status === 'Confirmed' && (
                  <span>Your WhatsApp order details are saved. The chef is reviewing your food sheet of {selectedOrder.items.length} items to start preparation. Enjoy!</span>
                )}
                {selectedOrder.status === 'Preparing' && (
                  <span>Our village chef has lit up the seasoned cast-iron wok on a hot flame! Your {selectedOrder.items[0]?.item.name} is being stir-fried fresh this moment.</span>
                )}
                {selectedOrder.status === 'Out for Delivery' && (
                  <span>The hot food box is carefully packed in silver-foil to lock in the absolute smoky fragrance. The delivery boy is riding fast through village roads!</span>
                )}
                {selectedOrder.status === 'Delivered' && (
                  <span>🎉 Your order was successfully delivered to {selectedOrder.customerName} at {selectedOrder.villageAddress}! We hope you love the smoky flavor.</span>
                )}
                {selectedOrder.status === 'Cancelled' && (
                  <span>This order has been cancelled and won't be delivered. We have drafted a WhatsApp message to let the owner know. If this was an accident, please place a new order.</span>
                )}
              </div>

              {/* Delivery info summary list */}
              <div className="border-t border-slate-100 pt-4 text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Customer:</span>
                  <span className="font-bold text-slate-800">{selectedOrder.customerName} ({selectedOrder.customerPhone})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Address:</span>
                  <span className="font-bold text-slate-800 text-right max-w-[200px] md:max-w-xs truncate" title={selectedOrder.villageAddress}>
                    {selectedOrder.villageAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Grand Total:</span>
                  <span className="font-bold text-orange-600 font-mono">₹{selectedOrder.total} ({selectedOrder.paymentMethod})</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
                  <button
                    id="track-call-owner-btn"
                    onClick={onCall}
                    className="flex items-center justify-center gap-1.5 bg-blue-600 text-white font-bold py-2.5 px-3 rounded-xl hover:bg-blue-700 transition-colors active:scale-95 cursor-pointer max-w-full"
                  >
                    📞 Call Delivery Boy
                  </button>

                  <button
                    onClick={() => {
                      const msg = `Namaste! I would like to check about order ID #${selectedOrder.id} status: ${selectedOrder.status}.`;
                      window.open(`https://wa.me/${SHOP_CONFIG.countryCode}${SHOP_CONFIG.ownerPhone}?text=${encodeURIComponent(msg)}`, '_blank');
                    }}
                    className="flex items-center justify-center gap-1.5 bg-emerald-600 text-white font-bold py-2.5 px-3 rounded-xl hover:bg-emerald-700 transition-colors active:scale-95 cursor-pointer max-w-full"
                  >
                    💬 WhatsApp Owner
                  </button>
                </div>

                {selectedOrder.status !== 'Delivered' && selectedOrder.status !== 'Cancelled' && (
                  <div className="pt-3.5 mt-3 my-1 border-t border-slate-100">
                    {!showCancelConfirm ? (
                      <button
                        onClick={() => setShowCancelConfirm(true)}
                        className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-extrabold py-3 px-3 rounded-xl text-xs transition-all active:scale-99 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        🚫 Cancel Order
                      </button>
                    ) : (
                      <div className="bg-red-50/70 border border-red-100 p-3.5 rounded-2xl">
                        <p className="text-xs text-red-950 font-bold mb-2.5 text-center">
                          Are you sure you want to cancel this order?
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setShowCancelConfirm(false)}
                            className="bg-white hover:bg-slate-50 border border-slate-205 py-2 px-3.5 rounded-xl font-bold text-slate-700 text-[11px] flex-1 cursor-pointer"
                          >
                            No, Keep It
                          </button>
                          <button
                            onClick={handleCancelOrder}
                            className="bg-red-700 hover:bg-red-800 text-white py-2 px-3.5 rounded-xl font-extrabold text-[11px] flex-1 cursor-pointer"
                          >
                            Yes, Cancel Order
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* DEMO CONTROLLER KNOB widget - highly professional simulator panel */}
            <div className="bg-amber-50 rounded-3xl p-5 border border-amber-200">
              <div className="flex items-center gap-1.5 text-amber-900 font-extrabold text-xs uppercase tracking-wider mb-2 select-none">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                <Zap size={14} className="text-amber-600" />
                <span>Sandbox Simulated Status Knobs</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-normal mb-4">
                Since there is no actual database cluster listening to physical restaurant tablets, use these buttons to test each status step (animates beautifully):
              </p>

              <div className="grid grid-cols-5 gap-1.5 text-[10px]">
                <button
                  id="sandbox-status-confirmed"
                  onClick={() => handleForceAdvanceStatus('Confirmed')}
                  className={`py-2 px-1 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                    selectedOrder.status === 'Confirmed'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  Confirmed
                </button>
                <button
                  id="sandbox-status-preparing"
                  onClick={() => handleForceAdvanceStatus('Preparing')}
                  className={`py-2 px-1 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                    selectedOrder.status === 'Preparing'
                      ? 'bg-amber-600 text-white border-amber-600 animate-pulse'
                      : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  Preparing
                </button>
                <button
                  id="sandbox-status-outfordelivery"
                  onClick={() => handleForceAdvanceStatus('Out for Delivery')}
                  className={`py-2 px-1 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                    selectedOrder.status === 'Out for Delivery'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  Out Deliv.
                </button>
                <button
                  id="sandbox-status-delivered"
                  onClick={() => handleForceAdvanceStatus('Delivered')}
                  className={`py-2 px-1 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                    selectedOrder.status === 'Delivered'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-amber-900 border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  Delivered
                </button>
                <button
                  id="sandbox-status-cancelled"
                  onClick={() => handleForceAdvanceStatus('Cancelled')}
                  className={`py-2 px-1 rounded-lg font-bold border transition-all text-center cursor-pointer ${
                    selectedOrder.status === 'Cancelled'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-red-900 border-red-200 hover:bg-red-100/50'
                  }`}
                >
                  Cancelled
                </button>
              </div>
              <span className="text-[9px] text-amber-700/80 mt-2 block italic text-center text-xs">
                💡 Status also auto-advances forward every 45s in background!
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 border border-slate-100 text-center shadow-2xs">
            <span className="text-4xl block mb-2">🔎</span>
            <h3 className="font-bold text-slate-800 text-sm font-display">No food order tracked currently</h3>
            <p className="text-slate-500 text-xs mt-1 mb-6">You haven't placed an order during this browser session yet.</p>
            <button
              onClick={() => onNavigate('menu')}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
            >
              Order Some Fried Rice
            </button>
          </div>
        )}

        {/* Recent session orders box */}
        {orderHistory.length > 0 && (
          <div className="mt-8 bg-white rounded-3xl border border-slate-100 p-5 shadow-2xs">
            <h3 className="font-bold font-display text-xs text-slate-800 uppercase tracking-wider mb-3 leading-none">
              Your Recent Placed Orders
            </h3>
            <div className="divide-y divide-slate-50">
              {orderHistory.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedOrder(item);
                    setErrorMessage('');
                  }}
                  className={`w-full py-2.5 flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg p-2 text-left transition-colors cursor-pointer ${
                    selectedOrder?.id === item.id ? 'bg-amber-50/50 font-bold border-l-2 border-orange-500' : ''
                  }`}
                >
                  <div className="flex gap-2 items-center">
                    <span className="font-mono text-slate-500">#{item.id}</span>
                    <span className="text-[10px] text-slate-400">({item.timestamp})</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold py-0.5 px-2 rounded-full ${
                      item.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'Cancelled'
                        ? 'bg-red-100 text-red-800 font-bold'
                        : item.status === 'Out for Delivery'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800 animate-pulse'
                    }`}>
                      {item.status}
                    </span>
                    <ArrowRight size={12} className="text-slate-400" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
