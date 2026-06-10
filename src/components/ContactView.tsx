import React from 'react';
import { MapPin, Phone, MessageCircle, Clock, Navigation, CornerDownRight, CheckCircle } from 'lucide-react';
import { SHOP_CONFIG } from '../data';

interface ContactViewProps {
  onCall: () => void;
}

export default function ContactView({ onCall }: ContactViewProps) {
  const handleOpenGmaps = () => {
    window.open(SHOP_CONFIG.gmapsLink, '_blank');
  };

  const handleWhatsAppChat = () => {
    const textMsg = `Namaste! I would like to enquire about party/catering orders or the food delivery menu.`;
    window.open(`https://wa.me/${SHOP_CONFIG.countryCode}${SHOP_CONFIG.ownerPhone}?text=${encodeURIComponent(textMsg)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-black font-display text-slate-800 mb-2 flex items-center gap-2">
          📞 Contact & Find Us
        </h1>
        <p className="text-xs text-slate-500 mb-6">
          Come grab a chair at our village kitchen or get hot, smoky meals sent straight to your porch!
        </p>

        {/* Core information card */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-2xs space-y-6">
          {/* 1. Address Section */}
          <div className="flex gap-4">
            <span className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <MapPin size={20} />
            </span>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm font-display mb-1">Our Location Address</h3>
              <p className="text-slate-600 text-xs md:text-sm leading-relaxed">
                {SHOP_CONFIG.address}
              </p>
              <p className="text-[10px] text-slate-400 mt-1 italic">
                📍 Opposite Panchayat Assembly Ground, Main Village Corridor
              </p>
            </div>
          </div>

          {/* 2. Timing Section */}
          <div className="flex gap-4">
            <span className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Clock size={20} />
            </span>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm font-display mb-1">Kitchen Open Timing</h3>
              <p className="text-slate-600 text-xs md:text-sm leading-relaxed">
                {SHOP_CONFIG.timing}
              </p>
              <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 font-bold text-[10px] px-2.5 py-0.5 rounded-full mt-1.5 border border-green-100 uppercase tracking-widest font-mono">
                ● Fresh Wok Ready Now
              </div>
            </div>
          </div>

          {/* 3. Delivery Coverage Box */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs space-y-2">
            <h4 className="font-bold text-slate-800">🛵 Area Delivery Coverage:</h4>
            <ul className="space-y-1 text-slate-500 font-medium">
              <li className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-emerald-500" /> Free delivery up to 3 kilometres!
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-emerald-500" /> ₹15 delivery charge for outer forest lanes & field houses.
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle size={12} className="text-emerald-500" /> Special warm packaging in aluminium bags keeps rice hot.
              </li>
            </ul>
          </div>

          {/* 4. Action Calls Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              id="contact-call-now"
              onClick={onCall}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-4 rounded-xl text-center shadow-xs transition-colors active:scale-95 cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <Phone size={16} fill="currentColor" />
              Call Shop Owner
            </button>
            <button
              id="contact-whatsapp"
              onClick={handleWhatsAppChat}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-extrabold py-3.5 px-4 rounded-xl text-center shadow-xs transition-colors active:scale-95 cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              <MessageCircle size={16} fill="currentColor" />
              Chat on WhatsApp
            </button>
          </div>
        </div>

        {/* Simplified Map representation - look high quality and highly styled! */}
        <div className="mt-6 bg-white rounded-3xl border border-slate-100 p-5 shadow-2xs">
          <h3 className="font-extrabold text-slate-800 text-sm font-display mb-3">Village Navigation Directions:</h3>

          <div className="relative border border-slate-100 rounded-2xl bg-amber-50/40 p-4 font-mono text-[11px] text-slate-600 space-y-3 leading-relaxed mb-4">
            <div className="flex items-start gap-1.5">
              <CornerDownRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>Drive along the <strong>National Road</strong> until you spot the yellow sign.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CornerDownRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>Turn directly opposite the large <strong>Village Panchayat Grounds</strong>.</span>
            </div>
            <div className="flex items-start gap-1.5">
              <CornerDownRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
              <span>You will see the charcoal smoke wok. Park your bicycle/motorcycle on our free lot.</span>
            </div>
          </div>

          <button
            id="open-maps-directions"
            onClick={handleOpenGmaps}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Navigation size={14} fill="currentColor" />
            Open Google Maps Directions
          </button>
        </div>
      </div>
    </div>
  );
}
