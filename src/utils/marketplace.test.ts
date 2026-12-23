import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateDiscount,
  canUploadToStore,
  createOrderRecord,
  createStoreId,
  filterAndSortProducts,
  filterConversations,
  formatTaka,
  getProductsForStore,
  getRelatedProducts,
  getSellerAutoReply,
  getTotalUnreadMessages,
  getUnreadByCategory,
  isStoreOwnedByMember,
  isValidImageUrl,
  toBengaliDigits,
  validateCheckoutCustomer,
  validateListingInput,
} from './marketplace';
import type { ConversationThread, Product } from '../types/marketplace';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Samsung M31',
    category: 'mobile',
    condition: 'Used',
    conditionLabelBn: 'ব্যবহৃত',
    price: 13000,
    originalPrice: 14500,
    location: 'মিরপুর, ঢাকা',
    sellerName: 'রাশেদ করিম',
    sellerPhone: '01711223344',
    postedAt: '২ ঘণ্টা আগে',
    description: 'ভালো অবস্থায় ব্যবহৃত মোবাইল ফোন।',
    createdAt: 4000,
  },
  {
    id: 'p2',
    title: 'Hero Cycle',
    category: 'cycle',
    condition: 'Used',
    conditionLabelBn: 'ব্যবহৃত',
    price: 3500,
    originalPrice: 4000,
    location: 'উত্তরা, ঢাকা',
    sellerName: 'সাকিব আহমেদ',
    sellerPhone: '01811223344',
    postedAt: '১ দিন আগে',
    description: 'লাল রঙের মজবুত সাইকেল।',
    createdAt: 1000,
  },
  {
    id: 'p3',
    title: 'Lenovo Laptop',
    category: 'laptop',
    condition: 'Like New',
    conditionLabelBn: 'প্রায় নতুন',
    price: 18000,
    originalPrice: 20000,
    location: 'ধানমন্ডি, ঢাকা',
    sellerName: 'নাহিদ হাসান',
    sellerPhone: '01911223344',
    postedAt: '৫ ঘণ্টা আগে',
    description: 'অফিস ও পড়াশোনার জন্য উপযোগী।',
    createdAt: 2000,
  },
];

test('toBengaliDigits and formatTaka format Bangladeshi currency properly', () => {
  assert.equal(toBengaliDigits(13000), '১৩০০০');
  assert.equal(formatTaka(13000), '৳ ১৩,০০০');
  assert.equal(formatTaka(1500), '৳ ১,৫০০');
  assert.equal(formatTaka(125000), '৳ ১,২৫,০০০');
});

test('calculateDiscount computes accurate savings and badge label', () => {
  const result = calculateDiscount(14500, 13000);
  assert.equal(result.amount, 1500);
  assert.equal(result.label, '৳ ১,৫০০ কম');

  const noDiscount = calculateDiscount(5000, 5000);
  assert.equal(noDiscount.amount, 0);
  assert.equal(noDiscount.label, '');
});

test('filterAndSortProducts handles category, query, condition, and sorting', () => {
  assert.equal(
    filterAndSortProducts(SAMPLE_PRODUCTS, {
      query: 'samsung',
      category: 'all',
      condition: 'all',
      sortBy: 'recent',
    }).length,
    1,
  );

  assert.equal(
    filterAndSortProducts(SAMPLE_PRODUCTS, {
      query: '',
      category: 'cycle',
      condition: 'all',
      sortBy: 'recent',
    })[0].id,
    'p2',
  );

  const sortedByLow = filterAndSortProducts(SAMPLE_PRODUCTS, {
    query: '',
    category: 'all',
    condition: 'all',
    sortBy: 'price-low',
  });
  assert.deepEqual(
    sortedByLow.map((p) => p.id),
    ['p2', 'p1', 'p3'],
  );

  const sortedByDiscount = filterAndSortProducts(SAMPLE_PRODUCTS, {
    query: '',
    category: 'all',
    condition: 'all',
    sortBy: 'discount',
  });
  assert.deepEqual(
    sortedByDiscount.map((p) => p.id),
    ['p3', 'p1', 'p2'],
  );
});

test('calculateCartTotals computes subtotal, savings, delivery fee, and grand total', () => {
  const empty = calculateCartTotals([], SAMPLE_PRODUCTS, 'dhaka');
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.deliveryFee, 0);
  assert.equal(empty.grandTotal, 0);

  const totals = calculateCartTotals(
    [
      { productId: 'p1', quantity: 2 },
      { productId: 'p2', quantity: 1 },
    ],
    SAMPLE_PRODUCTS,
    'dhaka',
  );
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 29500);
  assert.equal(totals.totalSavings, 3500);
  assert.equal(totals.deliveryFee, 60);
  assert.equal(totals.grandTotal, 29560);

  const outsideTotals = calculateCartTotals(
    [{ productId: 'p2', quantity: 1 }],
    SAMPLE_PRODUCTS,
    'outside',
  );
  assert.equal(outsideTotals.deliveryFee, 120);
  assert.equal(outsideTotals.grandTotal, 3620);
});

test('validateListingInput catches invalid fields and passes valid data', () => {
  const invalid = validateListingInput({
    title: 'ab',
    category: 'mobile',
    condition: 'Used',
    price: '-10',
    originalPrice: '5',
    location: '',
    sellerName: 'a',
    sellerPhone: '12345',
    description: '',
  });
  assert.ok(invalid.title);
  assert.ok(invalid.price);
  assert.ok(invalid.location);
  assert.ok(invalid.sellerName);
  assert.ok(invalid.sellerPhone);

  const valid = validateListingInput({
    title: 'iPhone 12 Mini',
    category: 'mobile',
    condition: 'Used',
    price: '28000',
    originalPrice: '32000',
    location: 'বনানী, ঢাকা',
    sellerName: 'কামরুল ইসলাম',
    sellerPhone: '01712345678',
    description: 'সব কিছু ভালো আছে।',
  });
  assert.deepEqual(valid, {});
});

test('validateCheckoutCustomer and createOrderRecord work end-to-end', () => {
  const invalid = validateCheckoutCustomer({ name: '', phone: '0123', address: 'short' });
  assert.ok(invalid.name);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);

  const order = createOrderRecord({
    customer: {
      name: 'তানভীর রহমান',
      phone: '01711-223344',
      address: 'বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা',
    },
    cart: [{ productId: 'p1', quantity: 1 }],
    products: SAMPLE_PRODUCTS,
    deliveryZone: 'dhaka',
    paymentMethod: 'cod',
    now: 17000012345,
  });

  assert.equal(order.id, 'PB-12345');
  assert.equal(order.grandTotal, 13060);
  assert.equal(order.customer.phone, '01711223344');
  assert.equal(order.status, 'অর্ডার নিশ্চিত হয়েছে');
});

test('getRelatedProducts excludes current product and prioritizes same category', () => {
  const withSecondMobile: Product[] = [
    ...SAMPLE_PRODUCTS,
    {
      id: 'p4',
      title: 'Redmi Note 10',
      category: 'mobile',
      condition: 'Used',
      conditionLabelBn: 'ভালো অবস্থা',
      price: 12000,
      originalPrice: 15000,
      location: 'মিরপুর, ঢাকা',
      sellerName: 'পুরাতন বাজার',
      sellerPhone: '01700112233',
      postedAt: '১ ঘণ্টা আগে',
      description: 'ভালো মোবাইল',
      createdAt: 5000,
    },
  ];
  const related = getRelatedProducts(withSecondMobile, SAMPLE_PRODUCTS[0], 3);
  assert.equal(related.length, 3);
  assert.equal(related.some((p) => p.id === 'p1'), false);
  assert.equal(related[0].id, 'p4');
});

test('messaging helpers calculate unread counts, filter categories, and auto-reply', () => {
  const sampleThreads: ConversationThread[] = [
    {
      id: 't1',
      senderName: 'Store A',
      category: 'chat',
      avatarVariant: 'store',
      avatarBg: '#e8f5e9',
      avatarShort: 'A',
      dateLabel: '২০/১২/২০২৬',
      preview: 'Hi',
      unreadCount: 2,
      messages: [],
    },
    {
      id: 't2',
      senderName: 'Offers',
      category: 'offers',
      avatarVariant: 'promo',
      avatarBg: '#fff3e0',
      avatarShort: 'O',
      dateLabel: '১৯/১২/২০২৬',
      preview: 'Discount!',
      unreadCount: 1,
      messages: [],
    },
    {
      id: 't3',
      senderName: 'Orders',
      category: 'orders',
      avatarVariant: 'support',
      avatarBg: '#e3f2fd',
      avatarShort: 'D',
      dateLabel: '১৮/১২/২০২৬',
      preview: 'Shipped',
      unreadCount: 0,
      messages: [],
    },
  ];

  assert.equal(getTotalUnreadMessages(sampleThreads), 3);
  assert.deepEqual(getUnreadByCategory(sampleThreads), {
    chat: 2,
    orders: 0,
    offers: 1,
    notice: 0,
  });
  assert.equal(filterConversations(sampleThreads, 'all').length, 3);
  assert.equal(filterConversations(sampleThreads, 'chat').length, 1);
  assert.equal(filterConversations(sampleThreads, 'offers')[0].id, 't2');
  assert.match(getSellerAutoReply('দাম একটু কম হবে?'), /ছাড়/);
  assert.match(getSellerAutoReply('ডেলিভারি কবে হবে?'), /ডেলিভারি/);
  assert.match(getSellerAutoReply('এটা কি এখনো আছে?', 'Samsung M31'), /Samsung M31/);
});

test('store and direct image URL helpers work accurately', () => {
  assert.equal(isValidImageUrl('https://i.postimg.cc/abc123/phone.jpg'), true);
  assert.equal(isValidImageUrl('http://example.com/item.png'), true);
  assert.equal(isValidImageUrl('/assets/optimized/product_samsung_m31.webp'), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('not-a-url'), false);
  assert.equal(isValidImageUrl(''), false);

  assert.equal(createStoreId('  Rahim Gadgets  '), 'store-rahim-gadgets');

  const storeProducts: Product[] = [
    ...SAMPLE_PRODUCTS,
    {
      id: 'p-store-1',
      title: 'OnePlus 9R',
      category: 'mobile',
      condition: 'Used',
      conditionLabelBn: 'ব্যবহৃত',
      price: 22000,
      originalPrice: 26000,
      location: 'মিরপুর, ঢাকা',
      sellerName: 'রহিম',
      storeName: 'Rahim Gadgets',
      storeId: 'store-rahim-gadgets',
      sellerPhone: '01711000111',
      postedAt: 'এইমাত্র',
      description: 'ভালো ফোন',
      createdAt: 9000,
    },
  ];
  assert.deepEqual(
    getProductsForStore(storeProducts, 'Rahim Gadgets', 'store-rahim-gadgets').map((p) => p.id),
    ['p-store-1'],
  );
  assert.deepEqual(
    getProductsForStore(storeProducts, 'রাশেদ করিম').map((p) => p.id),
    ['p1'],
  );
});

test('store ownership helpers restrict uploads to the store owner', () => {
  const existingStores = [
    {
      id: 'store-rahim-gadgets',
      name: 'Rahim Gadgets',
      ownerName: 'রহিম',
      ownerMemberId: 'member-1',
      phone: '01711000111',
      location: 'মিরপুর, ঢাকা',
      description: 'Test',
      rating: 4.8,
      followers: 2,
      positiveSellerPct: 96,
      verified: true,
      bannerTone: 'green' as const,
      createdAt: 1000,
    },
  ];

  // Owner can upload to their own store
  assert.equal(
    isStoreOwnedByMember(existingStores[0], 'member-1', SAMPLE_PRODUCTS),
    true,
  );
  assert.equal(
    canUploadToStore('Rahim Gadgets', existingStores, 'member-1', SAMPLE_PRODUCTS),
    true,
  );

  // Another member cannot upload to Rahim Gadgets
  assert.equal(
    isStoreOwnedByMember(existingStores[0], 'member-2', SAMPLE_PRODUCTS),
    false,
  );
  assert.equal(
    canUploadToStore('Rahim Gadgets', existingStores, 'member-2', SAMPLE_PRODUCTS),
    false,
  );

  // Cannot hijack another seller's non-user seed store
  assert.equal(
    canUploadToStore('রাশেদ করিম', existingStores, 'member-1', SAMPLE_PRODUCTS),
    false,
  );

  // Can always create a brand new store name
  assert.equal(
    canUploadToStore('নতুন শপ', existingStores, 'member-1', SAMPLE_PRODUCTS),
    true,
  );
});


