export interface MenuItem {
  id: string;
  name: string;
  category: 'rice' | 'noodles' | 'combo';
  price: number;
  image: string;
  description: string;
  rating: number;
  isPopular?: boolean;
  isSpecial?: boolean;
  tasteNotes?: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  customInstructions?: string;
}

export type OrderStatus = 'Confirmed' | 'Preparing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  villageAddress: string;
  landmark?: string;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: 'COD' | 'PhonePe' | 'GooglePay' | 'Paytm';
  status: OrderStatus;
  timestamp: string;
  estimatedDeliveryTime: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  dishName?: string;
}

export type ActivePage = 'home' | 'menu' | 'cart' | 'tracking' | 'contact';
