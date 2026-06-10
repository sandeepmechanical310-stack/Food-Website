import React from 'react';
import { MessageCircle, Phone, Clock } from 'lucide-react';
import { SHOP_CONFIG } from '../data';

interface FloatingButtonsProps {
  onCall: () => void;
}

export default function FloatingButtons({ onCall }: FloatingButtonsProps) {
  const handleWhatsAppHelp = () => {
    const textMsg = `Namaste! I am visiting your food shop website. I have a question about today's menu or delivery.`;
    const encoded = encodeURIComponent(textMsg);
    window.open(`https://wa.me/${SHOP_CONFIG.countryCode}${SHOP_CONFIG.ownerPhone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 md:bottom-8 md:right-8">
      {/* Short quick delivery time bubble */}
      <div className="hidden items-center gap-1.5 rounded-full bg-amber-500 py-1 px-3 text-[11px] font-bold text-white shadow-md border border-amber-400 md:flex self-end select-none">
        <Clock size={12} className="animate-spin" />
        <span>Hot Delivery in 15-20m!</span>
      </div>

      {/* Floating Call Button */}
      <button
        id="floating-call-btn"
        onClick={onCall}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-blue-600 text-white shadow-xl hover:bg-blue-700 transition-all duration-300 hover:scale-110 border-2 border-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer pulsing-call-btn"
        title="Call Shop Owner Now"
      >
        <Phone size={24} className="animate-bounce" />
      </button>

      {/* Floating WhatsApp Button */}
      <button
        id="floating-whatsapp-btn"
        onClick={handleWhatsAppHelp}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-green-600 text-white shadow-xl hover:bg-green-700 transition-all duration-300 hover:scale-110 border-2 border-white focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer pulsing-action-btn"
        title="Chat on WhatsApp"
      >
        <MessageCircle size={26} fill="currentColor" />
      </button>
    </div>
  );
}
