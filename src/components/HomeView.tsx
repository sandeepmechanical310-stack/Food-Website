import React from 'react';
import { ChefHat, Star, Flame, Clock, Award, ShoppingBag, ArrowRight } from 'lucide-react';
import { MenuItem, CartItem } from '../types';
import { MENU_ITEMS, SPECIAL_OFFERS, SHOP_CONFIG } from '../data';
import ReviewsSection from './ReviewsSection';

interface HomeViewProps {
  onNavigate: (page: 'home' | 'menu' | 'cart' | 'tracking' | 'contact') => void;
  onAddToCart: (item: MenuItem, change: number) => void;
  cartItems: CartItem[];
  onSelectedPromo: (code: string) => void;
}

export default function HomeView({ onNavigate, onAddToCart, cartItems, onSelectedPromo }: HomeViewProps) {
  const popularItems = MENU_ITEMS.filter(it => it.isPopular).slice(0, 4);

  const getCartQuantity = (itemId: string) => {
    return cartItems.find(c => c.item.id === itemId)?.quantity || 0;
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* 1. Shop Banner / Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-500 via-orange-600 to-red-600 text-white py-12 px-4 shadow-md overflow-hidden">
        {/* Decorative elements representing rustic wok cooking */}
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-12 translate-x-12">
          <ChefHat size={320} />
        </div>

        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex-1 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 bg-yellow-400 text-amber-950 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider mb-3 shadow-xs">
              <Flame size={12} fill="currentColor" /> Authentic Smoky Wok Taste
            </span>
            <h1 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white mb-3">
              {SHOP_CONFIG.name}
            </h1>
            <p className="text-amber-50 text-sm md:text-base leading-relaxed mb-6 font-medium">
              We serve the most delicious, piping-hot village-style Fried Rice and Stir-Fried Noodles! Fresh ingredients cooked in front of you. Directly order on WhatsApp for ultra-fast doorstep food service!
            </p>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <button
                id="hero-order-food-btn"
                onClick={() => onNavigate('menu')}
                className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-amber-950 font-extrabold px-6 py-3 rounded-2xl shadow-md transform active:scale-95 transition-all text-sm md:text-base cursor-pointer"
              >
                <ShoppingBag size={18} />
                Explore Food Menu
              </button>

              <button
                id="hero-track-order-btn"
                onClick={() => onNavigate('tracking')}
                className="bg-white/10 hover:bg-white/20 text-white font-bold border border-white/30 px-5 py-3 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer"
              >
                Track Live Order
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-xs relative">
            <div className="aspect-square bg-white p-2 rounded-3xl shadow-xl transform rotate-2 hover:rotate-0 transition-transform duration-300 overflow-hidden relative">
              <img
                src="https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=600"
                alt="Gramin Fried Rice Special"
                className="w-full h-full object-cover rounded-2xl"
                loading="eager"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-slate-900/80 backdrop-blur-xs py-1.5 px-3 rounded-lg flex items-center justify-between text-white">
                <span className="text-xs font-bold font-display">Special Egg Fried Rice</span>
                <span className="text-xs font-extrabold font-mono text-yellow-400">₹100</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Selling Point / Highlights Banner */}
      <section className="bg-white border-y border-slate-100 py-4 px-4 shadow-2xs">
        <div className="max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-2.5 p-2 justify-center">
            <span className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Clock size={18} />
            </span>
            <div>
              <h4 className="font-bold text-xs text-slate-800 uppercase font-mono">Fast Delivery</h4>
              <p className="text-[11px] text-slate-500">Piping Hot & Ready 15m</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 justify-center">
            <span className="w-9 h-9 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
              <Award size={18} />
            </span>
            <div>
              <h4 className="font-bold text-xs text-slate-800 uppercase font-mono">100% Chef Taste</h4>
              <p className="text-[11px] text-slate-500">Smoke Flavored Wok</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 justify-center">
            <span className="w-9 h-9 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Star fill="currentColor" className="text-amber-500" size={18} />
            </span>
            <div>
              <h4 className="font-bold text-xs text-slate-800 uppercase font-mono">Top Rated</h4>
              <p className="text-[11px] text-slate-500">4.9/5 Village Star reviews</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2 justify-center">
            <span className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <span className="font-extrabold font-mono text-[11px]">COD</span>
            </span>
            <div>
              <h4 className="font-bold text-xs text-slate-800 uppercase font-mono">Simple COD</h4>
              <p className="text-[11px] text-slate-500">Pay cash or PhonePe</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Special Offers section */}
      <section className="py-10 px-4 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-orange-600 font-extrabold uppercase tracking-wider text-xs block mb-0.5">Save money</span>
            <h2 className="text-2xl font-bold font-display text-slate-800">Today's Special Offers</h2>
          </div>
          <span className="text-slate-400 text-xs font-medium bg-slate-100 py-1 px-3 rounded-full hidden sm:inline-block">Click promo code to apply</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SPECIAL_OFFERS.map((promo) => (
            <div
              key={promo.id}
              className={`bg-gradient-to-r ${promo.color} text-white p-5 rounded-2xl shadow-sm relative overflow-hidden flex flex-col justify-between`}
            >
              <div className="absolute top-2 right-2 opacity-10 transform scale-150 pointer-events-none">
                <Award size={80} />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="bg-white/20 text-white text-[10px] font-black tracking-widest uppercase py-0.5 px-2.5 rounded-full border border-white/20">
                    {promo.badge}
                  </span>
                </div>
                <h3 className="font-bold font-display text-lg mb-1 leading-tight">{promo.title}</h3>
                <p className="text-white/90 text-xs leading-relaxed mb-4">{promo.description}</p>
              </div>

              <button
                id={`apply-${promo.id}`}
                onClick={() => {
                  onSelectedPromo(promo.code);
                  onNavigate('cart');
                }}
                className="bg-white text-slate-900 font-black rounded-xl py-2 px-3 text-xs w-full hover:bg-slate-50 transition-colors shadow-xs hover:shadow-xs active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                Use Code: <span className="font-mono text-orange-600">{promo.code}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Popular Foods Section */}
      <section className="py-8 px-4 max-w-4xl mx-auto w-full border-t border-slate-100">
        <div className="flex justify-between items-end mb-6">
          <div>
            <span className="text-orange-600 font-extrabold uppercase tracking-wider text-xs block mb-0.5">Most Loved</span>
            <h2 className="text-2xl font-bold font-display text-slate-800">Popular Quick Items</h2>
          </div>
          <button
            id="view-full-menu-btn"
            onClick={() => onNavigate('menu')}
            className="text-orange-600 font-bold hover:text-orange-700 text-xs flex items-center gap-1 group cursor-pointer"
          >
            View Full Menu <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {popularItems.map((item) => {
            const quantity = getCartQuantity(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-2xs hover:shadow-sm hover:border-slate-200 p-4 transition-all flex gap-4"
              >
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden relative shadow-2xs bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {item.isSpecial && (
                    <span className="absolute top-1.5 left-1.5 bg-red-600 text-white font-extrabold text-[8px] uppercase tracking-widest py-0.5 px-1.5 rounded-sm">
                      Chef Spec
                    </span>
                  )}
                </div>

                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div>
                    <div className="flex justify-between items-start gap-1">
                      <h3 className="font-bold text-slate-800 text-sm md:text-base font-display leading-tight">{item.name}</h3>
                      <span className="font-black text-xs text-orange-600 shrink-0 font-mono">₹{item.price}</span>
                    </div>
                    <p className="text-slate-500 text-[11px] line-clamp-2 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2">
                    <span className="text-[10px] text-slate-500 font-mono font-bold bg-slate-100 py-0.5 px-2 rounded-sm self-center">
                      🔥 {item.tasteNotes}
                    </span>

                    {/* Quick Add logic */}
                    {quantity === 0 ? (
                      <button
                        id={`quick-add-${item.id}`}
                        onClick={() => onAddToCart(item, 1)}
                        className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-1.5 px-3 rounded-lg shadow-2xs hover:shadow-xs active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        Add to Plate
                      </button>
                    ) : (
                      <div className="flex items-center bg-orange-100 border border-orange-200 rounded-lg shrink-0">
                        <button
                          id={`quick-mod-dec-${item.id}`}
                          onClick={() => onAddToCart(item, -1)}
                          className="px-2.5 py-1 text-orange-700 hover:bg-orange-200 font-black text-xs rounded-l-lg"
                        >
                          -
                        </button>
                        <span className="px-2.5 font-bold font-mono text-orange-850 text-xs">
                          {quantity}
                        </span>
                        <button
                          id={`quick-mod-inc-${item.id}`}
                          onClick={() => onAddToCart(item, 1)}
                          className="px-2.5 py-1 text-orange-700 hover:bg-orange-200 font-black text-xs rounded-r-lg"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Village Verified Reviews Component */}
      <ReviewsSection />

      {/* 6. Quick shop information card */}
      <section className="bg-orange-50 border-t border-orange-100 py-10 px-4">
        <div className="max-w-4xl mx-auto rounded-2xl bg-white border border-orange-100 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xs">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🏡</span>
            <div>
              <h3 className="font-bold text-slate-800 text-lg font-display">Visit or Call Us Directly!</h3>
              <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                Located opposited Panchayat Office. We welcome villagers of all surrounding streets. Freshly spiced wok cuisine served hot for dinner, lunch, and parties!
              </p>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-600 font-medium">
                <span>🕒 <strong>Timing:</strong> {SHOP_CONFIG.timing}</span>
                <span>🛵 <strong>Range:</strong> {SHOP_CONFIG.deliveryRange}</span>
              </div>
            </div>
          </div>

          <button
            id="banner-contact-redirect"
            onClick={() => onNavigate('contact')}
            className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs shrink-0 tracking-wide transition-all active:scale-95 cursor-pointer"
          >
            Find us on Map
          </button>
        </div>
      </section>
    </div>
  );
}
