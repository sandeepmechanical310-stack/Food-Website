import { MenuItem, Review } from './types';

export const SHOP_CONFIG = {
  name: "Gramin Fried Rice & Noodles",
  ownerPhone: "9505086200", // Owner's phone number without country code
  countryCode: "91", // Default India country code
  address: "Padma House, Nayakulagudem, Kusumanchi mandal, Telangana - 507157",
  deliveryRange: "Free delivery within 3 km of Nayakulagudem • ₹10-20 delivery charge for outer areas",
  timing: "11:30 AM - 10:30 PM (Daily)",
  gmapsLink: "https://www.google.com/maps/search/?api=1&query=Padma+House+Nayakulagudem+Kusumanchi+mandal+Telangana+507157", // Precise Google Maps search query link for the specified location
  upiIds: {
    gpay: "owner@okaxis",
    phonepe: "owner@ybl",
    paytm: "owner@paytm"
  }
};

// PIN Code automatic local lookup database for Kusumanchi mandal villages
export const PIN_CODE_DATABASE: Record<string, { village: string; mandal: string; district: string; state: string }> = {
  "507159": {
    village: "Kusumanchi Town, Nelapatla, Kokya Thanda",
    mandal: "Kusumanchi mandal",
    district: "Khammam",
    state: "Telangana"
  },
  "507170": {
    village: "Jeellacheruvu, Singareni, Gattu Singaram",
    mandal: "Kusumanchi mandal",
    district: "Khammam",
    state: "Telangana"
  },
  "507157": {
    village: "Padma House, Nayakulagudem, Palair, Rajeshwarapuram",
    mandal: "Kusumanchi mandal",
    district: "Khammam",
    state: "Telangana"
  },
  "507116": {
    village: "Mutharam, Keshavapuram",
    mandal: "Kusumanchi mandal",
    district: "Khammam",
    state: "Telangana"
  },
  "507001": {
    village: "Khammam City Limits",
    mandal: "Khammam Urban",
    district: "Khammam",
    state: "Telangana"
  }
};


export const MENU_ITEMS: MenuItem[] = [
  {
    id: "fr-veg",
    name: "Classic Veg Fried Rice",
    category: "rice",
    price: 80,
    image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=600",
    description: "Fluffy basmati rice tossed with fresh village farm onions, carrots, beans, and light Chinese spices in a high-heat wok.",
    rating: 4.8,
    isPopular: true,
    tasteNotes: "Smoky wok flavor, medium spicy"
  },
  {
    id: "fr-egg",
    name: "Egg Fried Rice",
    category: "rice",
    price: 100,
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=600",
    description: "Perfectly scrambled local country eggs tossed with seasoned rice, fresh spring onions, and garlic pepper.",
    rating: 4.9,
    isPopular: true,
    isSpecial: true,
    tasteNotes: "Garlicky, soft and comforting"
  },
  {
    id: "fr-chicken",
    name: "Spicy Chicken Fried Rice",
    category: "rice",
    price: 120,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=600",
    description: "Loaded with deep-fried spiced chicken chunks, eggs, shredded vegetables, and hot Schezwan village-masala sauce.",
    rating: 4.9,
    isPopular: true,
    tasteNotes: "Extra spicy, highly recommended"
  },
  {
    id: "nd-veg",
    name: "Veg Hakka Noodles",
    category: "combo", // Rendered nicely
    price: 80,
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&q=80&w=600",
    description: "Thin long noodles hand-pulled, stir-fried with crunchy cabbage, capsicum, onion, and signature dark soy sauce.",
    rating: 4.7,
    isPopular: false,
    tasteNotes: "Mildly spiced, kid-friendly"
  },
  {
    id: "nd-chicken",
    name: "Chicken Garlic Noodles",
    category: "combo", // Rendered nicely
    price: 120,
    image: "https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&q=80&w=600",
    description: "Long noodles stir-fried with rich roasted garlic flakes, scrambled egg, juicy shredded chicken strips, and chili oil.",
    rating: 4.8,
    isSpecial: true,
    tasteNotes: "Rich garlic aroma, spicy check"
  },
  {
    id: "combo-deluxe",
    name: "Super Village Combo Meal",
    category: "combo",
    price: 140,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600",
    description: "Generous half portion of Veg Fried Rice, half Veg Noodles, 2 Crispy Veg Springs, and chilled soft drink (200ml). Full meal!",
    rating: 5.0,
    isPopular: true,
    isSpecial: true,
    tasteNotes: "Best of both worlds, supreme value"
  },
  {
    id: "combo-chicken",
    name: "Chicken Wok Combo Deal",
    category: "combo",
    price: 170,
    image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=600",
    description: "Spicy Chicken Fried Rice served with Chicken Garlic Noodles, dry Chicken Manchurian pieces, and a cold soft cup.",
    rating: 4.9,
    isSpecial: true,
    isPopular: true,
    tasteNotes: "Full non-veg feast"
  }
];

export const SPECIAL_OFFERS = [
  {
    id: "promo1",
    title: "Daily Special Deal",
    badge: "SAVE ₹20",
    description: "Get Egg Fried Rice + Veg Noodles Combo for just ₹150 instead of ₹180!",
    code: "GRAMIN150",
    color: "from-orange-500 to-amber-600"
  },
  {
    id: "promo2",
    title: "Free Village Delivery",
    badge: "FREE",
    description: "Zero delivery fees within 3km of the Panchayat Office for orders above ₹100.",
    code: "VILLAGEFREE",
    color: "from-green-600 to-emerald-500"
  },
  {
    id: "promo3",
    title: "Sunday Bonanza Offer",
    badge: "POPULAR",
    description: "Buy any 2 Chicken items and get a free Mini Egg Fried Rice (Sundays only).",
    code: "SUNDAYMINI",
    color: "from-red-600 to-pink-600"
  }
];

export const REVIEWS: Review[] = [
  {
    id: "rev1",
    name: "Ramesh Kumar",
    rating: 5,
    comment: "The Chicken Fried Rice has the best smoky flavor in the entire village. Super-fast delivery within 10 minutes near the local bridge. Hot and yummy!",
    date: "2 days ago",
    dishName: "Chicken Fried Rice"
  },
  {
    id: "rev2",
    name: "Sunita Devi",
    rating: 5,
    comment: "Kids love the Veg Hakka noodles. It is very clean, not oily, and we order on WhatsApp every Saturday night. Recommended to all families.",
    date: "1 week ago",
    dishName: "Veg Hakka Noodles"
  },
  {
    id: "rev3",
    name: "Vikram Singh (Sarpanch)",
    rating: 5,
    comment: "Excellent taste and fantastic portion size. The Super Village Combo Meal is easily enough for two school children or one hungry person. Quick WhatsApp response.",
    date: "3 days ago",
    dishName: "Super Village Combo Meal"
  },
  {
    id: "rev4",
    name: "Amit Yadav",
    rating: 4,
    comment: "Cash on delivery makes it very reliable. PhonePe UPI scanner also available during delivery which is great for digital village cash transfer.",
    date: "5 days ago",
    dishName: "Egg Fried Rice"
  }
];
