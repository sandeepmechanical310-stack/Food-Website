import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingCart, User, Phone, MapPin, Check, Send, Sparkles, ChevronRight, AlertCircle, Trash2 } from 'lucide-react';
import { MenuItem, CartItem, Order } from '../types';
import { SHOP_CONFIG, PIN_CODE_DATABASE } from '../data';

interface CartViewProps {
  cartItems: CartItem[];
  onAddToCart: (item: MenuItem, change: number) => void;
  onClearCart: () => void;
  activePromoCode: string;
  onSelectedPromo: (code: string) => void;
  onRegisterOrder: (order: Order) => void;
  onNavigate: (page: 'home' | 'menu' | 'cart' | 'tracking' | 'contact') => void;
}

export default function CartView({
  cartItems,
  onAddToCart,
  onClearCart,
  activePromoCode,
  onSelectedPromo,
  onRegisterOrder,
  onNavigate
}: CartViewProps) {
  // Personal state inputs
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentOption, setPaymentOption] = useState<'COD' | 'PhonePe' | 'GooglePay' | 'Paytm'>('COD');
  
  // PIN Code auto detection state
  const [pincode, setPincode] = useState('');
  const [pincodeMessage, setPincodeMessage] = useState('');
  const [detectedLocation, setDetectedLocation] = useState<{ village: string; mandal: string; district: string; state: string } | null>(null);

  // Custom manual promo entry
  const [promoInput, setPromoInput] = useState(activePromoCode);
  const [promoError, setPromoError] = useState('');
  const [promoAppliedMsg, setPromoAppliedMsg] = useState('');

  // Automatically detect location when pin code is entered
  useEffect(() => {
    const cleanPin = pincode.trim().replace(/\D/g, '');
    if (cleanPin.length === 6) {
      const match = PIN_CODE_DATABASE[cleanPin];
      if (match) {
        setDetectedLocation(match);
        const autoAddress = `${match.village}, ${match.mandal}, ${match.district} District, ${match.state} - ${cleanPin}`;
        setAddress(autoAddress);
        setPincodeMessage(`✅ Location Detected: ${match.mandal} (${match.village})`);
      } else {
        setDetectedLocation(null);
        setPincodeMessage('ℹ️ PIN Code recognized. Outside immediate default list but fully supported, make sure to add your village name below!');
      }
    } else if (cleanPin.length > 0) {
      setPincodeMessage('✍️ Enter 6-digit PIN code to auto-detect...');
      setDetectedLocation(null);
    } else {
      setPincodeMessage('');
      setDetectedLocation(null);
    }
  }, [pincode]);

  useEffect(() => {
    setPromoInput(activePromoCode);
  }, [activePromoCode]);

  // Compute subtotal
  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, c) => acc + (c.item.price * c.quantity), 0);
  }, [cartItems]);

  const discountAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    if (activePromoCode === 'GRAMIN150') {
      return 20; // Save ₹20
    }
    return 0;
  }, [subtotal, activePromoCode]);

  // Delivery calculation
  const deliveryFee = useMemo(() => {
    if (subtotal === 0) return 0;
    if (activePromoCode === 'VILLAGEFREE') return 0;
    if (subtotal >= 100) return 0; // Free above ₹100
    return 15; // default low cost village delivery
  }, [subtotal, activePromoCode]);

  const totalBill = useMemo(() => {
    const calculated = subtotal - discountAmount + deliveryFee;
    return calculated < 0 ? 0 : calculated;
  }, [subtotal, discountAmount, deliveryFee]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) return;

    if (cleaned === 'GRAMIN150') {
      onSelectedPromo('GRAMIN150');
      setPromoAppliedMsg('Code applied: Extra ₹20 Discount saved!');
      setPromoError('');
    } else if (cleaned === 'VILLAGEFREE') {
      onSelectedPromo('VILLAGEFREE');
      setPromoAppliedMsg('Code applied: Free Delivery applied successfully!');
      setPromoError('');
    } else if (cleaned === 'SUNDAYMINI') {
      onSelectedPromo('SUNDAYMINI');
      setPromoAppliedMsg('Code applied: Chilled Egg Fried rice mini will be added!');
      setPromoError('');
    } else {
      setPromoError('Incorrect coupon code. Try GRAMIN150 or VILLAGEFREE');
      setPromoAppliedMsg('');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) return;
    if (!name.trim() || !phoneNumber.trim() || !address.trim()) {
      alert("Please fill in Name, Phone, and Village Street address!");
      return;
    }

    // Generate Order ID inside village prefix
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `VFW-${randomNum}`;

    const newOrder: Order = {
      id: orderId,
      customerName: name.trim(),
      customerPhone: phoneNumber.trim(),
      villageAddress: address.trim(),
      landmark: landmark.trim() || undefined,
      items: cartItems,
      subtotal: subtotal,
      deliveryCharge: deliveryFee,
      total: totalBill,
      paymentMethod: paymentOption,
      status: 'Confirmed',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      estimatedDeliveryTime: '15-20 mins'
    };

    // Register active order to parent state and localStorage
    onRegisterOrder(newOrder);

    // Format WhatsApp order text message beautifully
    let itemsText = cartItems
      .map(c => `• *${c.item.name}* x${c.quantity} (₹${c.item.price * c.quantity})`)
      .join('\n');

    let promoBadgeStr = '';
    if (activePromoCode === 'GRAMIN150') {
      promoBadgeStr = `\n*Coupon applied:* GRAMIN150 (-₹20 Discount)`;
    } else if (activePromoCode === 'VILLAGEFREE') {
      promoBadgeStr = `\n*Coupon applied:* VILLAGEFREE (Free Delivery)`;
    } else if (activePromoCode === 'SUNDAYMINI') {
      promoBadgeStr = `\n*Coupon applied:* SUNDAYMINI (Add Mini Egg Fried Rice For Free!)`;
    }

    const textPayload = 
`*🍔 NEW FOOD ORDER - ${SHOP_CONFIG.name}*
----------------------------------------
*Order ID:* #${orderId}
*Customer Name:* ${newOrder.customerName}
*Phone Number:* ${newOrder.customerPhone}
*Village Address:* ${newOrder.villageAddress}
${newOrder.landmark ? `*Landmark:* ${newOrder.landmark}` : ''}
*Delivery Area:* Within 3km
----------------------------------------
*ITEMS ORDERED:*
${itemsText}
----------------------------------------
*Subtotal:* ₹${subtotal}
*Delivery charge:* ${deliveryFee === 0 ? 'FREE (₹0)' : `₹${deliveryFee}`} ${promoBadgeStr}
*Total Bill Amount:* *₹${totalBill}*
*Payment Option:* ${paymentOption === 'COD' ? 'Cash on Delivery (COD)' : `Online UPI via ${paymentOption}`}
----------------------------------------
_Please confirm my food order details and prepare it hot. Thank you!_`;

    const encoded = encodeURIComponent(textPayload);
    const waUrl = `https://wa.me/${SHOP_CONFIG.countryCode}${SHOP_CONFIG.ownerPhone}?text=${encoded}`;

    // Open WhatsApp
    window.open(waUrl, '_blank');

    // Clean cart
    onClearCart();

    // Redirect to Live Tracking of this specific ID immediately
    onNavigate('tracking');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-black font-display text-slate-800 mb-2 flex items-center gap-2">
          <ShoppingCart className="text-orange-600" /> Confirm Your Order plate
        </h1>
        <p className="text-xs text-slate-500 mb-6">
          Double check your selected fried rice or noodles before clicking place order!
        </p>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-100 text-center shadow-2xs">
            <span className="text-4xl block mb-2">🍽️</span>
            <h3 className="font-bold text-slate-800 text-base font-display">Your order plate is empty!</h3>
            <p className="text-slate-500 text-xs mt-1 mb-6">Explore our mouthwatering fresh food menu to continue ordering.</p>
            <button
              onClick={() => onNavigate('menu')}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 px-6 rounded-xl text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
            >
              Take me to Wok Menu
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. Itemised bill summary */}
            <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-2xs">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
                <span className="font-bold font-display text-sm text-slate-800">Review selected foods</span>
                <span className="text-[11px] font-mono text-orange-600 font-bold bg-orange-50 px-2.5 py-0.5 rounded-full select-none">
                  {cartItems.reduce((acc, c) => acc + c.quantity, 0)} Items Added
                </span>
              </div>

              {/* Items listing */}
              <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto mb-4 pr-1">
                {cartItems.map((c) => {
                  return (
                    <div key={c.item.id} className="py-3 flex justify-between gap-4">
                      <div className="flex gap-2.5">
                        <span className="text-base mt-0.5 select-none shrink-0">
                          {c.item.category === 'rice' ? '🍚' : c.item.category === 'combo' ? '🎁' : '🍜'}
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm leading-snug">{c.item.name}</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-mono">₹{c.item.price} each</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {/* Minus/Plus controllers */}
                        <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200">
                          <button
                            onClick={() => onAddToCart(c.item, -1)}
                            className="px-2 py-0.5 text-xs text-slate-600 font-black hover:bg-slate-200 rounded-l-lg cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 font-bold font-mono text-xs text-slate-800">
                            {c.quantity}
                          </span>
                          <button
                            onClick={() => onAddToCart(c.item, 1)}
                            className="px-2 py-0.5 text-xs text-slate-600 font-black hover:bg-slate-200 rounded-r-lg cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-bold text-xs font-mono text-slate-800 min-w-[50px] text-right">
                          ₹{c.item.price * c.quantity}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo input field */}
              <form onSubmit={handleApplyPromo} className="pt-2 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={e => setPromoInput(e.target.value)}
                  placeholder="Enter coupon (e.g. GRAMIN150)"
                  className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs flex-1 uppercase font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                />
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
                >
                  Apply
                </button>
              </form>

              {promoError && (
                <p className="text-red-600 text-[11px] font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {promoError}
                </p>
              )}
              {promoAppliedMsg && (
                <p className="text-emerald-600 text-[11px] font-bold mt-1 flex items-center gap-1">
                  <Check size={12} /> {promoAppliedMsg}
                </p>
              )}

              {/* Price list details */}
              <div className="pt-4 mt-2 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Plate total price</span>
                  <span className="font-mono">₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold bg-emerald-50 py-1 px-2 rounded-lg">
                    <span>Coupon code savings ({activePromoCode})</span>
                    <span className="font-mono">-₹{discountAmount}</span>
                  </div>
                )}
                {activePromoCode === 'SUNDAYMINI' && (
                  <div className="bg-amber-50 text-amber-900 font-bold p-1 px-2 rounded-lg text-[10px]">
                    🎁 Free Mini Egg Fried Rice coupon registered!
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Village delivery charge</span>
                  <span className="font-mono">
                    {deliveryFee === 0 ? (
                      <strong className="text-green-600 uppercase text-[10px]">FREE</strong>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>
                {subtotal < 100 && activePromoCode !== 'VILLAGEFREE' && (
                  <p className="text-[10px] text-slate-400 italic">
                    Add ₹{100 - subtotal} more to get absolute free delivery!
                  </p>
                )}

                <div className="flex justify-between text-slate-800 font-bold text-sm md:text-base pt-2 border-t border-slate-100 uppercase">
                  <span>Total Amount Payable</span>
                  <span className="font-mono text-orange-600 font-black">₹{totalBill}</span>
                </div>
              </div>
            </div>

            {/* 2. Delivery details form */}
            <form onSubmit={handlePlaceOrder} className="bg-white rounded-3xl border border-slate-100 p-5 shadow-2xs space-y-4">
              <h3 className="font-bold font-display text-sm text-slate-800 pb-2 border-b border-slate-100">
                🏡 Fill Village Delivery Details
              </h3>

              <div className="space-y-3">
                {/* Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Your Name *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <User size={14} />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Enter full name of delivery person"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                    />
                  </div>
                </div>

                {/* Mobile */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">WhatsApp Cell Number *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Phone size={14} />
                    </span>
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      value={phoneNumber}
                      onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile number for contact"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium font-mono"
                    />
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Enter active Android/mobile contact number.</span>
                </div>

                {/* PIN Code Detection Field */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">PIN Code *</label>
                    <span className="text-[10px] text-orange-600 font-bold font-sans">⚡ Auto-detects location</span>
                  </div>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 text-xs select-none">
                      📌
                    </span>
                    <input
                      type="text"
                      maxLength={6}
                      value={pincode}
                      onChange={e => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit PIN code (e.g., 507157)"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium font-mono"
                    />
                  </div>
                  
                  {/* Quick select buttons for the user to try instantly */}
                  <div className="flex gap-1.5 flex-wrap mt-1.5">
                    <span className="text-[10px] text-slate-400 self-center">Try:</span>
                    <button
                      type="button"
                      onClick={() => setPincode('507157')}
                      className={`text-[10px] font-bold py-1 px-2.5 rounded-lg border transition-all cursor-pointer ${
                        pincode === '507157'
                          ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      507157 (Nayakulagudem)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPincode('507159')}
                      className={`text-[10px] font-bold py-1 px-2.5 rounded-lg border transition-all cursor-pointer ${
                        pincode === '507159'
                          ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border-slate-200'
                      }`}
                    >
                      507159 (Kusumanchi)
                    </button>
                  </div>

                  {pincodeMessage && (
                    <p className={`text-[11px] mt-1.5 font-bold flex items-center gap-1 leading-normal ${
                      detectedLocation ? 'text-emerald-700' : 'text-slate-500'
                    }`}>
                      {detectedLocation ? '✨' : '✍️'} {pincodeMessage}
                    </p>
                  )}
                </div>

                {/* Village Address */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Specific Village Street Address *</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <MapPin size={14} />
                    </span>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="e.g. Padma House, Nayakulagudem"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                    />
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-0.5">Feel free to add your house number or street name to the detected address above.</span>
                </div>

                {/* Landmark */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={e => setLandmark(e.target.value)}
                    placeholder="e.g. Near Panchayat Office, Government School bridge"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                </div>
              </div>

              {/* Payment selection */}
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">Select Payment Option *</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* COD */}
                  <label className={`flex items-center gap-2 border rounded-xl p-3 cursor-pointer select-none transition-all ${
                    paymentOption === 'COD'
                      ? 'border-orange-500 bg-orange-50/50 text-orange-950 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="payment_opt"
                      value="COD"
                      checked={paymentOption === 'COD'}
                      onChange={() => setPaymentOption('COD')}
                      className="accent-orange-600"
                    />
                    <div className="text-left">
                      <p className="font-bold">Cash On Delivery</p>
                      <p className="text-[9px] text-slate-500 font-normal">Pay cash/barcode</p>
                    </div>
                  </label>

                  {/* PhonePe */}
                  <label className={`flex items-center gap-2 border rounded-xl p-3 cursor-pointer select-none transition-all ${
                    paymentOption === 'PhonePe'
                      ? 'border-purple-500 bg-purple-50/50 text-purple-950 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="payment_opt"
                      value="PhonePe"
                      checked={paymentOption === 'PhonePe'}
                      onChange={() => setPaymentOption('PhonePe')}
                      className="accent-purple-600"
                    />
                    <div className="text-left">
                      <p className="font-bold">PhonePe UPI</p>
                      <p className="text-[9px] text-slate-500 font-normal">Dial owner UPI directly</p>
                    </div>
                  </label>

                  {/* GPay */}
                  <label className={`flex items-center gap-2 border rounded-xl p-3 cursor-pointer select-none transition-all ${
                    paymentOption === 'GooglePay'
                      ? 'border-blue-500 bg-blue-50/50 text-blue-950 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="payment_opt"
                      value="GooglePay"
                      checked={paymentOption === 'GooglePay'}
                      onChange={() => setPaymentOption('GooglePay')}
                      className="accent-blue-600"
                    />
                    <div className="text-left">
                      <p className="font-bold">Google Pay</p>
                      <p className="text-[9px] text-slate-500 font-normal">Pay using mobile app</p>
                    </div>
                  </label>

                  {/* Paytm */}
                  <label className={`flex items-center gap-2 border rounded-xl p-3 cursor-pointer select-none transition-all ${
                    paymentOption === 'Paytm'
                      ? 'border-sky-500 bg-sky-50/50 text-sky-950 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}>
                    <input
                      type="radio"
                      name="payment_opt"
                      value="Paytm"
                      checked={paymentOption === 'Paytm'}
                      onChange={() => setPaymentOption('Paytm')}
                      className="accent-sky-600"
                    />
                    <div className="text-left">
                      <p className="font-bold">Paytm wallet</p>
                      <p className="text-[9px] text-slate-500 font-normal">Super fast transfer</p>
                    </div>
                  </label>
                </div>

                {paymentOption !== 'COD' && (
                  <div className="mt-3 p-3 bg-amber-50 rounded-xl text-[11px] text-slate-700 leading-normal border border-amber-100">
                    💡 <strong>Online UPI Payment Instructions:</strong> First click the order button below. After sending the WhatsApp draft to the owner, you can transfer <strong>₹{totalBill}</strong> to the owner's UPI address: <span className="font-mono bg-white px-1.5 py-0.5 rounded-sm border border-slate-100 font-bold text-orange-700 select-all">{SHOP_CONFIG.upiIds[paymentOption === 'GooglePay' ? 'gpay' : paymentOption === 'PhonePe' ? 'phonepe' : 'paytm']}</span>. Or just scan the paper barcode when delivery arrives!
                  </div>
                )}
              </div>

              {/* Place Order submit */}
              <button
                id="place-order-whatsapp-btn"
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 px-4 rounded-2xl shadow-md transform active:scale-95 transition-all text-sm md:text-base cursor-pointer flex items-center justify-center gap-2 select-none pulsing-action-btn"
              >
                <Send size={18} fill="currentColor" />
                <span>Order on WhatsApp (Cash/UPI)</span>
              </button>
              
              <p className="text-[10px] text-slate-500 text-center leading-normal">
                Clicking will register your order ID, clear the current plate, and trigger direct redirection to WhatsApp. Upon launching, simply press send!
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
