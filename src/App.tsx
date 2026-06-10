import React, { useState, useEffect } from 'react';
import { Home, Utensils, ShoppingBag, Truck, MapPin, Phone, Settings, X, Check, Globe } from 'lucide-react';
import { ActivePage, CartItem, MenuItem, Order } from './types';
import { SHOP_CONFIG } from './data';
import HomeView from './components/HomeView';
import MenuView from './components/MenuView';
import CartView from './components/CartView';
import TrackingView from './components/TrackingView';
import ContactView from './components/ContactView';
import FloatingButtons from './components/FloatingButtons';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activePromoCode, setActivePromoCode] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Shop settings (allows owner to customize number)
  const [customPhone, setCustomPhone] = useState(() => {
    return localStorage.getItem('village_shop_custom_phone') || SHOP_CONFIG.ownerPhone;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [phoneSavedConfirm, setPhoneSavedConfirm] = useState(false);

  // Update original config with customized phone if present
  useEffect(() => {
    SHOP_CONFIG.ownerPhone = customPhone;
  }, [customPhone]);

  // Load cart from localStorage so order is not forgotten halfway through browsing
  useEffect(() => {
    const savedCart = localStorage.getItem('village_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) { /* ignore */ }
    }
  }, []);

  const handleSaveCart = (updated: CartItem[]) => {
    setCartItems(updated);
    localStorage.setItem('village_cart', JSON.stringify(updated));
  };

  const handleAddToCart = (item: MenuItem, change: number) => {
    const existing = cartItems.find(c => c.item.id === item.id);
    let updated: CartItem[] = [];

    if (existing) {
      const newQuantity = existing.quantity + change;
      if (newQuantity <= 0) {
        updated = cartItems.filter(c => c.item.id !== item.id);
      } else {
        updated = cartItems.map(c =>
          c.item.id === item.id ? { ...c, quantity: newQuantity } : c
        );
      }
    } else if (change > 0) {
      updated = [...cartItems, { item, quantity: change }];
    } else {
      return; // nothing to decrement
    }

    handleSaveCart(updated);
  };

  const handleClearCart = () => {
    handleSaveCart([]);
    setActivePromoCode('');
  };

  const handleCallOwner = () => {
    window.open(`tel:${customPhone}`, '_self');
  };

  const handleSavePhone = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = customPhone.replace(/\D/g, '').slice(0, 10);
    if (cleanNum.length === 10) {
      setCustomPhone(cleanNum);
      localStorage.setItem('village_shop_custom_phone', cleanNum);
      SHOP_CONFIG.ownerPhone = cleanNum;
      
      setPhoneSavedConfirm(true);
      setTimeout(() => {
        setPhoneSavedConfirm(false);
        setShowSettings(false);
      }, 1500);
    } else {
      alert("Please enter a valid 10-digit Indian Mobile number!");
    }
  };

  // Get total items in cart for nav badge
  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Scroll to top on page switches to mimic page routing
  const navigateToPage = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800 font-sans pb-20 md:pb-0">
      
      {/* A. BRAND HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100 py-3.5 px-4 shadow-3xs flex items-center justify-between">
        <div 
          onClick={() => navigateToPage('home')}
          className="flex items-center gap-2 cursor-pointer select-none group"
        >
          <span className="w-9 h-9 rounded-xl bg-orange-600 text-white font-bold flex items-center justify-center shadow-xs text-lg group-hover:scale-105 transition-transform">
            🍳
          </span>
          <div>
            <h2 className="font-extrabold text-sm md:text-base font-display text-slate-800 leading-tight">
              {SHOP_CONFIG.name}
            </h2>
            <span className="text-[10px] text-green-600 font-bold block leading-none flex items-center gap-1 font-mono">
              🏡 Nayakulagudem
            </span>
          </div>
        </div>

        {/* Action Widgets */}
        <div className="flex items-center gap-2">
          {/* Quick Call Action button (large screen) */}
          <button
            id="header-call-btn"
            onClick={handleCallOwner}
            className="hidden items-center gap-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 font-bold py-1.5 px-4 rounded-xl text-xs transition-colors cursor-pointer sm:flex"
          >
            <Phone size={13} fill="currentColor" />
            <span>📞 Call Now</span>
          </button>

          {/* Owner configure button */}
          <button
            id="owner-config-toggle"
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-bold"
            title="Setup Owner Phone"
          >
            <Settings size={13} className="animate-spin-slow" />
            <span className="hidden sm:inline">Set Tel</span>
          </button>
        </div>
      </header>

      {/* B. MIDDLEWARE ACTIVE VIEWS RENDERER */}
      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            onNavigate={navigateToPage}
            onAddToCart={handleAddToCart}
            cartItems={cartItems}
            onSelectedPromo={setActivePromoCode}
          />
        )}
        {activePage === 'menu' && (
          <MenuView
            onAddToCart={handleAddToCart}
            cartItems={cartItems}
            onNavigate={navigateToPage}
          />
        )}
        {activePage === 'cart' && (
          <CartView
            cartItems={cartItems}
            onAddToCart={handleAddToCart}
            onClearCart={handleClearCart}
            activePromoCode={activePromoCode}
            onSelectedPromo={setActivePromoCode}
            onRegisterOrder={setActiveOrder}
            onNavigate={navigateToPage}
          />
        )}
        {activePage === 'tracking' && (
          <TrackingView
            activeOrder={activeOrder}
            onNavigate={navigateToPage}
            onCall={handleCallOwner}
          />
        )}
        {activePage === 'contact' && (
          <ContactView
            onCall={handleCallOwner}
          />
        )}
      </main>

      {/* C. FIXED BOTTOM NAV BAR FOR MOBILE ANDRIOD PHONES */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-lg px-2 py-2 flex justify-around items-center md:hidden">
        {/* Home */}
        <button
          id="nav-tab-home"
          onClick={() => navigateToPage('home')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-colors cursor-pointer ${
            activePage === 'home' ? 'text-orange-600 bg-orange-50/50' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home size={18} />
          <span className="text-[10px] font-bold mt-1 font-display">Home</span>
        </button>

        {/* Menu */}
        <button
          id="nav-tab-menu"
          onClick={() => navigateToPage('menu')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-colors cursor-pointer ${
            activePage === 'menu' ? 'text-orange-600 bg-orange-50/50' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Utensils size={18} />
          <span className="text-[10px] font-bold mt-1 font-display">Menu</span>
        </button>

        {/* Cart with count badge */}
        <button
          id="nav-tab-cart"
          onClick={() => navigateToPage('cart')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-colors cursor-pointer relative ${
            activePage === 'cart' ? 'text-orange-600 bg-orange-50/50' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <ShoppingBag size={18} />
          {cartItemsCount > 0 && (
            <span className="absolute top-1 right-2.5 bg-red-650 text-white font-mono text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white animate-bounce shrink-0 bg-red-600">
              {cartItemsCount}
            </span>
          )}
          <span className="text-[10px] font-bold mt-1 font-display">Order</span>
        </button>

        {/* Tracking */}
        <button
          id="nav-tab-tracking"
          onClick={() => navigateToPage('tracking')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-colors cursor-pointer ${
            activePage === 'tracking' ? 'text-orange-600 bg-orange-50/50' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Truck size={18} />
          <span className="text-[10px] font-bold mt-1 font-display">Track</span>
        </button>

        {/* Contact */}
        <button
          id="nav-tab-contact"
          onClick={() => navigateToPage('contact')}
          className={`flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-colors cursor-pointer ${
            activePage === 'contact' ? 'text-orange-600 bg-orange-50/50' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <MapPin size={18} />
          <span className="text-[10px] font-bold mt-1 font-display">Contact</span>
        </button>
      </nav>

      {/* D. DESKTOP LARGER NAV COMPONENT HEADER COMPLEMENT (Hidden on mobile) */}
      <div className="hidden md:flex justify-center bg-slate-900 text-white py-3 px-4 border-t border-slate-800 font-sans font-medium text-xs select-none">
        <div className="max-w-4xl w-full flex justify-between items-center">
          <div className="flex gap-6">
            <button
              id="dt-nav-home"
              onClick={() => navigateToPage('home')}
              className={`hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${activePage === 'home' ? 'text-yellow-400 font-bold border-b-2 border-yellow-500' : 'text-slate-300'}`}
            >
              <Home size={14} /> Home Page
            </button>
            <button
              id="dt-nav-menu"
              onClick={() => navigateToPage('menu')}
              className={`hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${activePage === 'menu' ? 'text-yellow-400 font-bold border-b-2 border-yellow-500' : 'text-slate-300'}`}
            >
              <Utensils size={14} /> Fresh Menu
            </button>
            <button
              id="dt-nav-cart"
              onClick={() => navigateToPage('cart')}
              className={`hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 py-1 relative ${activePage === 'cart' ? 'text-yellow-400 font-bold border-b-2 border-yellow-500' : 'text-slate-300'}`}
            >
              <ShoppingBag size={14} /> Review Plate Plate
              {cartItemsCount > 0 && (
                <span className="ml-1 bg-red-650 text-white font-mono text-[9px] font-black w-4.5 h-4.5 rounded-full inline-flex items-center justify-center shrink-0 bg-red-600">
                  {cartItemsCount}
                </span>
              )}
            </button>
            <button
              id="dt-nav-tracking"
              onClick={() => navigateToPage('tracking')}
              className={`hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${activePage === 'tracking' ? 'text-yellow-400 font-bold border-b-2 border-yellow-500' : 'text-slate-300'}`}
            >
              <Truck size={14} /> Live Tracking
            </button>
            <button
              id="dt-nav-contact"
              onClick={() => navigateToPage('contact')}
              className={`hover:text-amber-400 transition-colors cursor-pointer flex items-center gap-1.5 py-1 ${activePage === 'contact' ? 'text-yellow-400 font-bold border-b-2 border-yellow-500' : 'text-slate-300'}`}
            >
              <MapPin size={14} /> Contact Map
            </button>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            🕒 Opening: {SHOP_CONFIG.timing}
          </div>
        </div>
      </div>

      {/* E. OWNER SETTINGS DIALOG MODAL */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 max-w-sm w-full relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="font-extrabold text-base font-display text-slate-900 mb-2 flex items-center gap-2">
              ⚙️ WhatsApp Shop Destination
            </h3>
            <p className="text-xs text-slate-500 leading-normal mb-5">
              Specify your 10-digit Indian cellphone. Incoming orders on this website will open WhatsApp directed straight to this number!
            </p>

            {phoneSavedConfirm ? (
              <div className="flex flex-col items-center justify-center py-4 text-green-600 gap-2 font-medium">
                <Check size={28} className="animate-bounce" />
                <span className="text-xs font-bold font-mono">Saved phone setting successfully!</span>
              </div>
            ) : (
              <form onSubmit={handleSavePhone} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Owner Cell Num (10-digits) *</label>
                  <div className="flex bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs items-center gap-1">
                    <span className="font-bold text-slate-400 font-mono">+91</span>
                    <input
                      type="tel"
                      required
                      value={customPhone}
                      onChange={e => setCustomPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="e.g. 9505086200"
                      className="bg-transparent font-mono font-bold w-full focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomPhone(SHOP_CONFIG.ownerPhone);
                      setShowSettings(false);
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* F. FLOATING ACTION WIDGET BUTTONS */}
      <FloatingButtons onCall={handleCallOwner} />

      {/* G. FOOTER */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 pt-10 pb-20 md:pb-8 px-4 font-sans">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs">
          <div>
            <h4 className="font-extrabold text-white text-sm font-display mb-3 flex items-center gap-1.5">
              <span>🍳</span> {SHOP_CONFIG.name}
            </h4>
            <p className="leading-relaxed text-slate-400">
              Your village-friendly fried rice and noodles kitchen. Cooking smoky hot recipes loaded with veggies, fresh country eggs, and specialized spices.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-300 uppercase tracking-wider mb-3 font-mono">Location Points</h4>
            <p className="leading-relaxed text-slate-400 flex items-start gap-1">
              <MapPin size={14} className="shrink-0 text-orange-500 mt-0.5" />
              <span>{SHOP_CONFIG.address}</span>
            </p>
            <p className="mt-2 text-[10px] text-slate-500 font-medium">Free delivery within 3 kilometres zone!</p>
          </div>

          <div>
            <h4 className="font-bold text-slate-300 uppercase tracking-wider mb-3 font-mono">Digital Payments</h4>
            <p className="leading-relaxed text-slate-400">
              We support convenient <strong>Cash on Delivery (COD)</strong> or instant digital mobile transfers via <strong>Google Pay, PhonePe, Paytm</strong>.
            </p>
            <div className="flex gap-1.5 mt-3">
              <span className="bg-slate-800 text-yellow-400 font-black font-mono px-2 py-0.5 rounded-xs text-[10px]">COD</span>
              <span className="bg-slate-800 text-purple-400 font-bold font-mono px-2 py-0.5 rounded-xs text-[10px]">PhonePe</span>
              <span className="bg-slate-800 text-blue-400 font-bold font-mono px-2 py-0.5 rounded-xs text-[10px]">GPay</span>
              <span className="bg-slate-800 text-sky-400 font-bold font-mono px-2 py-0.5 rounded-xs text-[10px]">Paytm</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-6 text-center text-[10px] text-slate-500 font-medium font-mono">
          <p>© 2026 {SHOP_CONFIG.name} Shop • Made for Local Farmers & Citizens.</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-slate-600">
            <Globe size={11} /> High Performance • Compact Size • Loads on 3G Cellular Channels
          </p>
        </div>
      </footer>
    </div>
  );
}
