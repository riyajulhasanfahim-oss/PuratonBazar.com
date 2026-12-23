import type {
  CartItem,
  CheckoutCustomer,
  CheckoutValidationErrors,
  ConversationThread,
  DeliveryZone,
  FilterState,
  ListingFormInput,
  ListingValidationErrors,
  MessageCategory,
  OrderRecord,
  PaymentMethod,
  Product,
  StoreRecord,
} from '../types/marketplace';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

export function formatWithCommas(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  const str = String(safe);
  // Indian / Bangladeshi grouping (e.g. 1,25,000)
  if (str.length <= 3) return str;
  const lastThree = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${lastThree}`;
}

export function formatTaka(amount: number): string {
  return `৳ ${toBengaliDigits(formatWithCommas(amount))}`;
}

export function calculateDiscount(originalPrice: number, price: number): {
  amount: number;
  percent: number;
  label: string;
} {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(price) || originalPrice <= price) {
    return { amount: 0, percent: 0, label: '' };
  }
  const amount = Math.round(originalPrice - price);
  const percent = Math.round((amount / originalPrice) * 100);
  return {
    amount,
    percent,
    label: `${formatTaka(amount)} কম`,
  };
}

export function normalizeSearchText(text: string): string {
  return text.trim().toLowerCase();
}

export function filterAndSortProducts(products: Product[], filters: FilterState): Product[] {
  const query = normalizeSearchText(filters.query);

  const filtered = products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }
    if (filters.condition !== 'all' && product.condition !== filters.condition) {
      return false;
    }
    if (query.length > 0) {
      const haystack = normalizeSearchText(
        `${product.title} ${product.description} ${product.location} ${product.category} ${product.conditionLabelBn} ${product.condition}`,
      );
      return haystack.includes(query);
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'discount': {
        const dA = calculateDiscount(a.originalPrice, a.price).amount;
        const dB = calculateDiscount(b.originalPrice, b.price).amount;
        return dB - dA;
      }
      case 'recent':
      default:
        return b.createdAt - a.createdAt;
    }
  });
}

export function getRelatedProducts(
  products: Product[],
  currentProduct: Product,
  limit = 4,
): Product[] {
  const candidates = products.filter((p) => p.id !== currentProduct.id);
  return [...candidates]
    .sort((a, b) => {
      const aSameCat = a.category === currentProduct.category ? 1 : 0;
      const bSameCat = b.category === currentProduct.category ? 1 : 0;
      if (aSameCat !== bSameCat) return bSameCat - aSameCat;

      const aHasPhoto = a.image ? 1 : 0;
      const bHasPhoto = b.image ? 1 : 0;
      if (aHasPhoto !== bHasPhoto) return bHasPhoto - aHasPhoto;

      const aDiff = Math.abs(a.price - currentProduct.price);
      const bDiff = Math.abs(b.price - currentProduct.price);
      if (aDiff !== bDiff) return aDiff - bDiff;

      return b.createdAt - a.createdAt;
    })
    .slice(0, limit);
}

export const DELIVERY_FEES: Record<DeliveryZone, number> = {
  dhaka: 60,
  outside: 120,
};

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[],
  deliveryZone: DeliveryZone,
): {
  itemCount: number;
  subtotal: number;
  totalSavings: number;
  deliveryFee: number;
  grandTotal: number;
  lines: Array<{ product: Product; quantity: number; lineTotal: number; lineSavings: number }>;
} {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let subtotal = 0;
  let totalSavings = 0;
  const lines: Array<{ product: Product; quantity: number; lineTotal: number; lineSavings: number }> = [];

  for (const item of cart) {
    if (item.quantity <= 0) continue;
    const product = productMap.get(item.productId);
    if (!product) continue;
    const lineTotal = product.price * item.quantity;
    const unitSavings = calculateDiscount(product.originalPrice, product.price).amount;
    const lineSavings = unitSavings * item.quantity;
    itemCount += item.quantity;
    subtotal += lineTotal;
    totalSavings += lineSavings;
    lines.push({ product, quantity: item.quantity, lineTotal, lineSavings });
  }

  const deliveryFee = itemCount > 0 ? DELIVERY_FEES[deliveryZone] : 0;
  const grandTotal = subtotal + deliveryFee;

  return {
    itemCount,
    subtotal,
    totalSavings,
    deliveryFee,
    grandTotal,
    lines,
  };
}

export function validateListingInput(input: ListingFormInput): ListingValidationErrors {
  const errors: ListingValidationErrors = {};
  const trimmedTitle = input.title.trim();
  const priceNum = Number(input.price);
  const originalNum = Number(input.originalPrice);

  if (trimmedTitle.length < 3) {
    errors.title = 'পণ্যের নাম কমপক্ষে ৩ অক্ষরের হতে হবে।';
  }
  if (!input.price.trim() || !Number.isFinite(priceNum) || priceNum <= 0) {
    errors.price = 'সঠিক বিক্রয়মূল্য লিখুন (০ এর বেশি)।';
  }
  if (input.originalPrice.trim() && (!Number.isFinite(originalNum) || originalNum < priceNum)) {
    errors.originalPrice = 'আগের দাম বিক্রয়মূল্যের চেয়ে সমান বা বেশি হতে হবে।';
  }
  if (input.location.trim().length < 2) {
    errors.location = 'এলাকা বা শহরের নাম লিখুন।';
  }
  if (input.sellerName.trim().length < 2) {
    errors.sellerName = 'বিক্রেতার নাম লিখুন।';
  }
  if (!/^01[3-9]\d{8}$/.test(input.sellerPhone.replace(/[\s-]/g, ''))) {
    errors.sellerPhone = 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 01712345678)।';
  }

  return errors;
}

export function validateCheckoutCustomer(customer: CheckoutCustomer): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  if (customer.name.trim().length < 2) {
    errors.name = 'আপনার পুরো নাম লিখুন।';
  }
  if (!/^01[3-9]\d{8}$/.test(customer.phone.replace(/[\s-]/g, ''))) {
    errors.phone = 'সঠিক মোবাইল নম্বর দিন (যেমন: 01712345678)।';
  }
  if (customer.address.trim().length < 8) {
    errors.address = 'সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।';
  }
  return errors;
}

export function createOrderRecord(params: {
  customer: CheckoutCustomer;
  cart: CartItem[];
  products: Product[];
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  now?: number;
}): OrderRecord {
  const timestamp = params.now ?? Date.now();
  const totals = calculateCartTotals(params.cart, params.products, params.deliveryZone);
  const shortCode = String(timestamp).slice(-5);

  return {
    id: `PB-${shortCode}`,
    createdAt: timestamp,
    items: totals.lines.map((line) => ({
      productId: line.product.id,
      title: line.product.title,
      price: line.product.price,
      quantity: line.quantity,
    })),
    customer: {
      name: params.customer.name.trim(),
      phone: params.customer.phone.replace(/[\s-]/g, ''),
      address: params.customer.address.trim(),
    },
    deliveryZone: params.deliveryZone,
    paymentMethod: params.paymentMethod,
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    totalSavings: totals.totalSavings,
    grandTotal: totals.grandTotal,
    status: 'অর্ডার নিশ্চিত হয়েছে',
  };
}

export function getTotalUnreadMessages(conversations: ConversationThread[]): number {
  return conversations.reduce((sum, conv) => sum + Math.max(0, conv.unreadCount), 0);
}

export function getUnreadByCategory(
  conversations: ConversationThread[],
): Record<Exclude<MessageCategory, 'all'>, number> {
  const counts: Record<Exclude<MessageCategory, 'all'>, number> = {
    chat: 0,
    orders: 0,
    offers: 0,
    notice: 0,
  };
  for (const conv of conversations) {
    counts[conv.category] += Math.max(0, conv.unreadCount);
  }
  return counts;
}

export function filterConversations(
  conversations: ConversationThread[],
  category: MessageCategory,
): ConversationThread[] {
  if (category === 'all') return conversations;
  return conversations.filter((conv) => conv.category === category);
}

export function getSellerAutoReply(userMessage: string, productTitle?: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('দাম') || lower.includes('কম') || lower.includes('discount')) {
    return 'আপনি অর্ডার নিশ্চিত করলে সামান্য ছাড় দেওয়ার চেষ্টা করব। সরাসরি কিনতে চাইলে জানান!';
  }
  if (lower.includes('ডেলিভারি') || lower.includes('কবে') || lower.includes('চার্জ')) {
    return 'ঢাকার ভেতরে ১-২ দিনে (৳ ৬০) এবং ঢাকার বাইরে ২-৪ দিনে (৳ ১২০) ক্যাশ অন ডেলিভারিতে পৌঁছে দেওয়া হবে।';
  }
  if (lower.includes('অবস্থা') || lower.includes('ভালো') || lower.includes('সমস্যা')) {
    return 'পণ্যটি সম্পূর্ণ পরীক্ষিত ও ভালো অবস্থায় আছে। হাতে পেয়ে দেখে মূল্য পরিশোধ করতে পারবেন।';
  }
  if (lower.includes('আছে') || lower.includes('পাওয়া') || lower.includes('স্টক')) {
    return productTitle
      ? `জি, "${productTitle}" এখনো পাওয়া যাচ্ছে! এখনই অর্ডার করতে পারবেন।`
      : 'জি, পণ্যটি এখনো স্টকে আছে! আপনার ঠিকানা জানালে দ্রুত পাঠিয়ে দেব।';
  }
  return 'ধন্যবাদ আপনার মেসেজের জন্য! কিছুক্ষণের মধ্যেই বিস্তারিত জানাচ্ছি।';
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function createStoreId(name: string): string {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, '-');
  return `store-${normalized}`;
}

export function getProductsForStore(products: Product[], storeName: string, storeId?: string): Product[] {
  const targetName = storeName.trim().toLowerCase();
  return products.filter((p) => {
    if (storeId && p.storeId === storeId) return true;
    const pStore = (p.storeName ?? p.sellerName).trim().toLowerCase();
    return pStore === targetName;
  });
}

export function isStoreOwnedByMember(
  store: Pick<StoreRecord, 'id' | 'name' | 'ownerMemberId'>,
  memberId: string,
  products: Product[] = [],
): boolean {
  if (store.ownerMemberId) {
    return store.ownerMemberId === memberId;
  }
  return products.some(
    (p) =>
      p.isUserListing &&
      (p.storeId === store.id ||
        (p.storeName ?? p.sellerName).trim().toLowerCase() === store.name.trim().toLowerCase()),
  );
}

export function canUploadToStore(
  storeName: string,
  stores: StoreRecord[],
  memberId: string,
  allProducts: Product[] = [],
): boolean {
  const normalized = storeName.trim().toLowerCase();
  if (!normalized) return true;
  const existingStore = stores.find(
    (s) => s.id === createStoreId(storeName) || s.name.trim().toLowerCase() === normalized,
  );
  if (existingStore) {
    return isStoreOwnedByMember(existingStore, memberId, allProducts);
  }
  const belongsToOtherSeller = allProducts.some(
    (p) =>
      !p.isUserListing &&
      (p.storeName ?? p.sellerName).trim().toLowerCase() === normalized,
  );
  return !belongsToOtherSeller;
}


