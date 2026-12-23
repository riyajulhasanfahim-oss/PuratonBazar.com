export type CategoryId =
  | 'all'
  | 'mobile'
  | 'laptop'
  | 'cycle'
  | 'furniture'
  | 'electronics'
  | 'fashion'
  | 'books'
  | 'home';

export type ProductCondition = 'Used' | 'Like New' | 'Refurbished';

export type SortOption = 'recent' | 'price-low' | 'price-high' | 'discount';

export type ActiveTab = 'home' | 'categories' | 'wishlist' | 'messages' | 'cart' | 'profile';

export type DeliveryZone = 'dhaka' | 'outside';

export type PaymentMethod = 'cod' | 'bkash' | 'nagad';

export interface Category {
  id: CategoryId;
  label: string;
  bgColor: string;
  featured: boolean;
  description: string;
}

export interface Product {
  id: string;
  title: string;
  category: Exclude<CategoryId, 'all'>;
  condition: ProductCondition;
  conditionLabelBn: string;
  price: number;
  originalPrice: number;
  image?: string;
  images?: string[];
  fallbackVariant?: 'phone' | 'laptop' | 'cycle' | 'furniture' | 'fan' | 'fashion' | 'books' | 'home';
  location: string;
  sellerName: string;
  storeName?: string;
  storeId?: string;
  sellerPhone: string;
  rating?: number;
  reviewCount?: string;
  soldLabel?: string;
  sellerVerified?: boolean;
  postedAt: string;
  description: string;
  isUserListing?: boolean;
  createdAt: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface FilterState {
  query: string;
  category: CategoryId;
  condition: 'all' | ProductCondition;
  sortBy: SortOption;
}

export interface ListingFormInput {
  title: string;
  category: Exclude<CategoryId, 'all'>;
  condition: ProductCondition;
  price: string;
  originalPrice: string;
  location: string;
  sellerName: string;
  storeName?: string;
  sellerPhone: string;
  description: string;
}

export interface ListingValidationErrors {
  title?: string;
  price?: string;
  originalPrice?: string;
  location?: string;
  sellerName?: string;
  storeName?: string;
  sellerPhone?: string;
}

export interface CheckoutCustomer {
  name: string;
  phone: string;
  address: string;
}

export interface CheckoutValidationErrors {
  name?: string;
  phone?: string;
  address?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: number;
  items: Array<{
    productId: string;
    title: string;
    price: number;
    quantity: number;
  }>;
  customer: CheckoutCustomer;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  totalSavings: number;
  grandTotal: number;
  status: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
}

export interface UserProfile {
  name: string;
  memberId: string;
  phone: string;
  email: string;
  address: string;
  avatarDataUrl?: string;
  avatarPreset: 'smile' | 'green' | 'amber' | 'sky';
  coins: number;
  vouchersCount: number;
  followedStoresCount: number;
  emailUpdatesSubscribed: boolean;
}

export type MessageCategory = 'all' | 'chat' | 'orders' | 'offers' | 'notice';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timeLabel: string;
}

export interface ConversationThread {
  id: string;
  senderName: string;
  category: Exclude<MessageCategory, 'all'>;
  avatarVariant: 'store' | 'support' | 'electronics' | 'furniture' | 'cycle' | 'promo';
  avatarBg: string;
  avatarShort: string;
  verified?: boolean;
  dateLabel: string;
  preview: string;
  unreadCount: number;
  linkedProductId?: string;
  messages: ChatMessage[];
}

export interface StoreRecord {
  id: string;
  name: string;
  ownerName: string;
  ownerMemberId?: string;
  logoUrl?: string;
  phone: string;
  location: string;
  description: string;
  rating: number;
  followers: number;
  positiveSellerPct: number;
  verified: boolean;
  bannerTone: 'green' | 'orange' | 'teal' | 'indigo';
  createdAt: number;
}


