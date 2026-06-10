import React, { useState, useMemo } from 'react';
import { Search, Utensils, Star, ShoppingBag, ArrowRight, Flame } from 'lucide-react';
import { MenuItem, CartItem } from '../types';
import { MENU_ITEMS, SHOP_CONFIG } from '../data';

interface MenuViewProps {
  onAddToCart: (item: MenuItem, change: number) => void;
  cartItems: CartItem[];
  onNavigate: (page: 'home' | 'menu' | 'cart' | 'tracking' | 'contact') => void;
}

type MenuCategory = 'all' | 'rice' | 'noodles' | 'combo';

export default function MenuView({ onAddToCart, cartItems, onNavigate }: MenuViewProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const getCartQuantity = (itemId: string) => {
    return cartItems.find(c => c.item.id === itemId)?.quantity || 0;
  };

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, current) => acc + current.quantity, 0);
  }, [cartItems]);

  // Clean filtering
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter(item => {
      // Category filter
      const matchCategory =
        activeCategory === 'all' ||
        (activeCategory === 'rice' && item.category === 'rice') ||
        (activeCategory === 'noodles' && item.id.includes('nd')) || // safety fallback check for noodles
        (activeCategory === 'combo' && item.category === 'combo');

      // Search query filter
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tasteNotes?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Title */}
        <div className="text-center mb-6">
          <span className="text-amber-600 font-black uppercase tracking-widest text-xs font-mono">
            🍳 Handcrafted Village Delicacies
          </span>
          <h1 className="text-2xl md:text-3xl font-black font-display text-slate-800 mt-1">
            Browse our Fresh Menu
          </h1>
          <p className="text-slate-500 text-xs mt-1 md:text-sm">
            Cooked with authentic village ingredients. Prepared fresh upon order receipt.
          </p>
        </div>

        {/* Search Bar - Optimized for fast filter */}
        <div className="relative mb-6">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
            <Search size={18} />
          </span>
          <input
            id="menu-search-input"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search e.g. Fried Rice, Noodles, Chicken..."
            className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-2xs font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Selector Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-none font-sans font-medium">
          <button
            id="cat-tab-all"
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 text-xs md:text-sm rounded-full shrink-0 transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-amber-500 text-white font-bold shadow-sm'
                : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-100'
            }`}
          >
            📋 All Items ({MENU_ITEMS.length})
          </button>
          <button
            id="cat-tab-rice"
            onClick={() => setActiveCategory('rice')}
            className={`px-4 py-2 text-xs md:text-sm rounded-full shrink-0 transition-all cursor-pointer ${
              activeCategory === 'rice'
                ? 'bg-amber-500 text-white font-bold shadow-sm'
                : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-100'
            }`}
          >
            🍚 Fried Rice Only
          </button>
          <button
            id="cat-tab-noodles"
            onClick={() => setActiveCategory('noodles')}
            className={`px-4 py-2 text-xs md:text-sm rounded-full shrink-0 transition-all cursor-pointer ${
              activeCategory === 'noodles'
                ? 'bg-amber-500 text-white font-bold shadow-sm'
                : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-100'
            }`}
          >
            🍜 Stir-Fried Noodles
          </button>
          <button
            id="cat-tab-combo"
            onClick={() => setActiveCategory('combo')}
            className={`px-4 py-2 text-xs md:text-sm rounded-full shrink-0 transition-all cursor-pointer ${
              activeCategory === 'combo'
                ? 'bg-amber-500 text-white font-bold shadow-sm'
                : 'bg-white text-slate-600 border border-slate-100 hover:bg-slate-100'
            }`}
          >
            🎁 Combo Meal Feasts
          </button>
        </div>

        {/* Live filtered list check */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center shadow-2xs mt-4">
            <span className="text-4xl">🔍</span>
            <h3 className="font-bold text-slate-800 text-lg mt-3 font-display">No Food Found</h3>
            <p className="text-slate-500 text-xs mt-1">Try searching for other words or reset the active filter category.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 bg-orange-600 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            {filteredItems.map((item) => {
              const quantity = getCartQuantity(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-slate-100 shadow-2xs hover:shadow-xs p-4 flex flex-col justify-between hover:border-slate-200 transition-all"
                >
                  <div>
                    {/* Food Image Container with Price Badge */}
                    <div className="relative h-44 w-full rounded-2xl overflow-hidden mb-3.5 bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      {/* Price Badge */}
                      <span className="absolute bottom-2.5 right-2.5 bg-slate-900/90 text-yellow-400 font-black font-mono px-3 py-1 rounded-lg text-sm shadow-sm md:text-base border border-white/10">
                        ₹{item.price}
                      </span>

                      {/* Display category label */}
                      <span className="absolute top-2.5 left-2.5 bg-amber-500/90 backdrop-blur-xs text-white font-bold text-[10px] tracking-wide uppercase px-2.5 py-0.5 rounded-full shadow-xs">
                        {item.category === 'rice' ? '🍚 Rice' : item.category === 'combo' ? '🎁 Combo' : '🍜 Noodles'}
                      </span>

                      {item.isPopular && (
                        <span className="absolute top-2.5 right-2.5 bg-red-600 text-white font-bold text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-xs">
                          🔥 POPULAR
                        </span>
                      )}
                    </div>

                    {/* Metadata Header */}
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className="font-extrabold text-slate-800 text-base md:text-lg font-display leading-tight">
                        {item.name}
                      </h3>
                      <div className="flex bg-amber-50 text-amber-900 font-bold font-mono px-1.5 py-0.5 rounded-sm text-xs items-center gap-0.5 shrink-0 self-start">
                        <Star fill="currentColor" size={11} className="text-amber-500" />
                        <span>{item.rating}</span>
                      </div>
                    </div>

                    <p className="text-slate-500 text-xs md:text-sm mb-4 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Pricing and cart controller bar */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-50 mt-auto">
                    <span className="text-[11px] font-mono text-slate-500 font-bold bg-slate-50 border border-slate-100/50 py-0.5 px-2 rounded-sm select-none">
                      🌶️ {item.tasteNotes}
                    </span>

                    {/* Quantity controllers */}
                    {quantity === 0 ? (
                      <button
                        id={`menu-add-${item.id}`}
                        onClick={() => onAddToCart(item, 1)}
                        className="bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs py-2 px-4 rounded-xl shadow-2xs hover:shadow-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        Add to Plate
                      </button>
                    ) : (
                      <div className="flex items-center bg-orange-100 border border-orange-200 rounded-xl">
                        <button
                          id={`menu-dec-${item.id}`}
                          onClick={() => onAddToCart(item, -1)}
                          className="px-3.5 py-1.5 text-orange-700 hover:bg-orange-200 font-black text-xs rounded-l-xl cursor-pointer"
                        >
                          -
                        </button>
                        <span className="px-3 font-bold font-mono text-orange-950 text-sm">
                          {quantity}
                        </span>
                        <button
                          id={`menu-inc-${item.id}`}
                          onClick={() => onAddToCart(item, 1)}
                          className="px-3.5 py-1.5 text-orange-700 hover:bg-orange-200 font-black text-xs rounded-r-xl cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Small Sticky view-plate indicator shown block if cart is not empty */}
        {totalCartCount > 0 && (
          <div className="sticky bottom-4 left-0 right-0 z-40 bg-slate-900 text-white rounded-2xl p-4 shadow-xl flex items-center justify-between mt-8 border border-white/10 animate-fade-in animate-duration-300">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center font-bold text-white shrink-0 shadow-sm">
                {totalCartCount}
              </span>
              <div>
                <p className="font-bold text-sm">Cart is getting full!</p>
                <p className="text-xs text-orange-400">Total Plate Items Added</p>
              </div>
            </div>

            <button
              id="menu-goto-cart-sticky-btn"
              onClick={() => onNavigate('cart')}
              className="flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-amber-950 font-black text-xs uppercase tracking-wider py-2 px-4 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              Verify & Order <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
