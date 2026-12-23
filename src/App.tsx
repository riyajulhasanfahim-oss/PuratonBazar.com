import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Star } from 'lucide-react';
import { ActionBanners } from './components/ActionBanners';
import { BottomNav } from './components/BottomNav';
import { CartDrawer } from './components/CartDrawer';
import { CartPage } from './components/CartPage';
import { CategoryBar } from './components/CategoryBar';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { MessagesView } from './components/MessagesView';
import { ProductCard } from './components/ProductCard';
import { ProductPage } from './components/ProductPage';
import { ProfileView } from './components/ProfileView';
import { CategoriesView, WishlistView } from './components/SecondaryViews';
import { SellModal } from './components/SellModal';
import { MenuDrawer, NotificationsModal } from './components/SideOverlays';
import { StorePage } from './components/StorePage';
import { TrustStrip } from './components/TrustStrip';
import {
  CATEGORIES,
  DEFAULT_USER_PROFILE,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRODUCTS,
} from './data/seedData';
import type {
  ActiveTab,
  CartItem,
  CategoryId,
  ConversationThread,
  DeliveryZone,
  NotificationItem,
  OrderRecord,
  Product,
  ProductCondition,
  SortOption,
  StoreRecord,
  UserProfile,
} from './types/marketplace';
import {
  canUploadToStore,
  createStoreId,
  filterAndSortProducts,
  getProductsForStore,
  getSellerAutoReply,
  getTotalUnreadMessages,
  isStoreOwnedByMember,
  toBengaliDigits,
} from './utils/marketplace';

const STORAGE_KEYS = {
  userListings: 'puraton_bazar_user_listings_v1',
  cart: 'puraton_bazar_cart_v1',
  wishlist: 'puraton_bazar_wishlist_v1',
  orders: 'puraton_bazar_orders_v1',
  notifications: 'puraton_bazar_notifications_v1',
  profile: 'puraton_bazar_profile_v1',
  conversations: 'puraton_bazar_conversations_v1',
  recentlyViewed: 'puraton_bazar_recently_viewed_v1',
  stores: 'puraton_bazar_stores_v1',
  followedStores: 'puraton_bazar_followed_stores_v1',
};

const STORE_BANNER_TONES: StoreRecord['bannerTone'][] = ['green', 'orange', 'teal', 'indigo'];

function pickBannerTone(name: string): StoreRecord['bannerTone'] {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return STORE_BANNER_TONES[sum % STORE_BANNER_TONES.length];
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [userListings, setUserListings] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.userListings, []),
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, []),
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, []),
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, []),
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS),
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE),
  );
  const [conversations, setConversations] = useState<ConversationThread[]>(() =>
    readStorage<ConversationThread[]>(STORAGE_KEYS.conversations, INITIAL_CONVERSATIONS),
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.recentlyViewed, []),
  );
  const [stores, setStores] = useState<StoreRecord[]>(() =>
    readStorage<StoreRecord[]>(STORAGE_KEYS.stores, []),
  );
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.followedStores, []),
  );

  // Navigation & filter state
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [activeStoreRef, setActiveStoreRef] = useState<{ id?: string; name: string } | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedCondition, setSelectedCondition] = useState<'all' | ProductCondition>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [showAllProducts, setShowAllProducts] = useState(false);

  // Overlay states
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSellOpen, setIsSellOpen] = useState(false);
  const [sellInitialStoreName, setSellInitialStoreName] = useState('');
  const [sellLockStoreName, setSellLockStoreName] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [cartDeliveryZone, setCartDeliveryZone] = useState<DeliveryZone>('dhaka');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const productsSectionRef = useRef<HTMLElement | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.userListings, JSON.stringify(userListings));
    } catch {
      // Ignore quota errors on large base64 uploads
    }
  }, [userListings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // Ignore storage errors
    }
  }, [notifications]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
    } catch {
      // Ignore storage errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recentlyViewed, JSON.stringify(recentlyViewedIds));
    } catch {
      // Ignore storage errors
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.stores, JSON.stringify(stores));
    } catch {
      // Ignore storage errors
    }
  }, [stores]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.followedStores, JSON.stringify(followedStoreIds));
    } catch {
      // Ignore storage errors
    }
  }, [followedStoreIds]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
        setIsSellOpen(false);
        setIsCartOpen(false);
        setIsMenuOpen(false);
        setIsNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Combine user listings (newest first) with seed products
  const allProducts = useMemo(
    () => [...userListings, ...INITIAL_PRODUCTS],
    [userListings],
  );

  const isFiltering =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedCondition !== 'all' ||
    sortBy !== 'recent';

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(allProducts, {
        query: searchQuery,
        category: selectedCategory,
        condition: selectedCondition,
        sortBy,
      }),
    [allProducts, searchQuery, selectedCategory, selectedCondition, sortBy],
  );

  // On initial default home view show exact 4 flagship cards matching the screenshot
  const visibleHomeProducts =
    showAllProducts || isFiltering ? filteredProducts : filteredProducts.slice(0, 4);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const unreadMessages = useMemo(
    () => getTotalUnreadMessages(conversations),
    [conversations],
  );

  const recentlyViewedProducts = useMemo(() => {
    const map = new Map(allProducts.map((p) => [p.id, p]));
    return recentlyViewedIds
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [allProducts, recentlyViewedIds]);

  const getCartQty = (productId: string) =>
    cart.find((item) => item.productId === productId)?.quantity ?? 0;

  const scrollToProducts = () => {
    window.setTimeout(() => {
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.productId === product.id);
      if (exists) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    showToast(`"${product.title}" কার্টে যোগ করা হয়েছে`);
  };

  const handleBuyNow = (product: Product, deliveryZone: DeliveryZone = 'dhaka') => {
    setCart((prev) => {
      const exists = prev.find((item) => item.productId === product.id);
      if (exists) return prev;
      return [...prev, { productId: product.id, quantity: 1 }];
    });
    setCartDeliveryZone(deliveryZone);
    setCartInitialStep('checkout');
    setIsCartOpen(true);
  };

  const handleOpenProductPage = (product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectThread = (threadId: string | null) => {
    setActiveThreadId(threadId);
    if (threadId) {
      setConversations((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t)),
      );
    }
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString('bn-BD', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const targetThread = conversations.find((t) => t.id === threadId);
    const linkedProduct = targetThread?.linkedProductId
      ? allProducts.find((p) => p.id === targetThread.linkedProductId)
      : undefined;

    setConversations((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              preview: text,
              dateLabel: 'আজ',
              messages: [
                ...t.messages,
                { id: `msg-${Date.now()}`, sender: 'me', text, timeLabel: nowTime },
              ],
            }
          : t,
      ),
    );

    const replyText = getSellerAutoReply(text, linkedProduct?.title);
    window.setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString('bn-BD', {
        hour: 'numeric',
        minute: '2-digit',
      });
      setConversations((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                preview: replyText,
                dateLabel: 'আজ',
                messages: [
                  ...t.messages,
                  {
                    id: `reply-${Date.now()}`,
                    sender: 'them',
                    text: replyText,
                    timeLabel: replyTime,
                  },
                ],
              }
            : t,
        ),
      );
    }, 650);
  };

  const handleMessageSeller = (product: Product) => {
    const existing = conversations.find(
      (c) => c.linkedProductId === product.id || c.senderName === product.sellerName,
    );
    if (existing) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? { ...c, linkedProductId: product.id, unreadCount: 0 }
            : c,
        ),
      );
      setActiveThreadId(existing.id);
    } else {
      const newThreadId = `conv-seller-${Date.now()}`;
      const newThread: ConversationThread = {
        id: newThreadId,
        senderName: product.sellerName,
        category: 'chat',
        avatarVariant: 'store',
        avatarBg: '#e8f5e9',
        avatarShort: product.sellerName.slice(0, 2),
        verified: product.sellerVerified ?? true,
        dateLabel: 'আজ',
        preview: `${product.title} সম্পর্কে জিজ্ঞাসা করুন`,
        unreadCount: 0,
        linkedProductId: product.id,
        messages: [
          {
            id: `welcome-${Date.now()}`,
            sender: 'them',
            text: `আসসালামু আলাইকুম! "${product.title}" সম্পর্কে কোনো প্রশ্ন থাকলে জানান।`,
            timeLabel: 'এইমাত্র',
          },
        ],
      };
      setConversations((prev) => [newThread, ...prev]);
      setActiveThreadId(newThreadId);
    }
    setSelectedProduct(null);
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleMarkAllMessagesRead = () => {
    setConversations((prev) => prev.map((t) => ({ ...t, unreadCount: 0 })));
    showToast('সব বার্তা পড়া হয়েছে হিসেবে চিহ্নিত হয়েছে');
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const product = allProducts.find((p) => p.id === productId);
      if (exists) {
        showToast(`"${product?.title ?? 'পণ্য'}" পছন্দের তালিকা থেকে সরানো হয়েছে`);
        return prev.filter((id) => id !== productId);
      }
      showToast(`"${product?.title ?? 'পণ্য'}" পছন্দের তালিকায় যুক্ত হয়েছে`);
      return [productId, ...prev];
    });
  };

  const handleOpenStore = (storeName: string, storeId?: string) => {
    const trimmed = storeName.trim();
    if (!trimmed) return;
    setSelectedProduct(null);
    setActiveStoreRef({ id: storeId ?? createStoreId(trimmed), name: trimmed });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleFollowStore = (storeId: string) => {
    setFollowedStoreIds((prev) => {
      const exists = prev.includes(storeId);
      setProfile((p) => ({
        ...p,
        followedStoresCount: Math.max(0, p.followedStoresCount + (exists ? -1 : 1)),
      }));
      showToast(exists ? 'স্টোর আনফলো করা হয়েছে' : 'স্টোরটি ফলো করা হয়েছে!');
      return exists ? prev.filter((id) => id !== storeId) : [...prev, storeId];
    });
  };

  const handleMessageStore = (store: StoreRecord, sampleProduct?: Product) => {
    const existing = conversations.find((c) => c.senderName === store.name);
    if (existing) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                linkedProductId: sampleProduct?.id ?? c.linkedProductId,
                unreadCount: 0,
              }
            : c,
        ),
      );
      setActiveThreadId(existing.id);
    } else {
      const newThreadId = `conv-store-${Date.now()}`;
      const newThread: ConversationThread = {
        id: newThreadId,
        senderName: store.name,
        category: 'chat',
        avatarVariant: 'store',
        avatarBg: '#e8f5e9',
        avatarShort: store.name.slice(0, 2),
        verified: store.verified,
        dateLabel: 'আজ',
        preview: `${store.name} এর সাথে চ্যাট শুরু করুন`,
        unreadCount: 0,
        linkedProductId: sampleProduct?.id,
        messages: [
          {
            id: `welcome-${Date.now()}`,
            sender: 'them',
            text: `আসসালামু আলাইকুম! "${store.name}" এ আপনাকে স্বাগতম। যেকোনো পণ্যের বিষয়ে জানতে মেসেজ করুন।`,
            timeLabel: 'এইমাত্র',
          },
        ],
      };
      setConversations((prev) => [newThread, ...prev]);
      setActiveThreadId(newThreadId);
    }
    setActiveStoreRef(null);
    setSelectedProduct(null);
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const ownedStores = useMemo(
    () => stores.filter((s) => isStoreOwnedByMember(s, profile.memberId, userListings)),
    [stores, profile.memberId, userListings],
  );

  const handleUpdateStoreLogo = (storeId: string, logoUrl: string) => {
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, logoUrl: logoUrl || undefined } : s)),
    );
  };

  const handleCreateListing = (newProduct: Product) => {
    const targetStoreName = newProduct.storeName?.trim() || newProduct.sellerName.trim();
    const targetStoreId = newProduct.storeId || createStoreId(targetStoreName);

    // Enforce store ownership guard before saving listing
    if (!canUploadToStore(targetStoreName, stores, profile.memberId, allProducts)) {
      showToast('এই স্টোরটি অন্য বিক্রেতার। শুধু স্টোরের মালিকই পণ্য আপলোড করতে পারবেন।');
      return;
    }

    setUserListings((prev) => [newProduct, ...prev]);
    setIsSellOpen(false);
    setSellInitialStoreName('');
    setSellLockStoreName(false);

    const existingStore = stores.find(
      (s) => s.id === targetStoreId || s.name.toLowerCase() === targetStoreName.toLowerCase(),
    );

    if (existingStore) {
      setStores((prev) =>
        prev.map((s) =>
          s.id === existingStore.id
            ? {
                ...s,
                ownerName: newProduct.sellerName,
                ownerMemberId: s.ownerMemberId ?? profile.memberId,
                phone: newProduct.sellerPhone,
                location: newProduct.location,
              }
            : s,
        ),
      );
    } else {
      const createdStore: StoreRecord = {
        id: targetStoreId,
        name: targetStoreName,
        ownerName: newProduct.sellerName,
        ownerMemberId: profile.memberId,
        phone: newProduct.sellerPhone,
        location: newProduct.location,
        description: `${targetStoreName} — পুরাতন বাজারের একটি যাচাইকৃত বিক্রেতা স্টোর। মানসম্মত পণ্য, ন্যায্য দাম ও দ্রুত ডেলিভারি।`,
        rating: 4.8,
        followers: 1,
        positiveSellerPct: 96,
        verified: true,
        bannerTone: pickBannerTone(targetStoreName),
        createdAt: Date.now(),
      };
      setStores((prev) => [createdStore, ...prev]);
    }

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: existingStore ? 'স্টোরে নতুন পণ্য যুক্ত হয়েছে!' : 'নতুন স্টোর তৈরি হয়েছে!',
        body: `"${targetStoreName}" স্টোরে আপনার "${newProduct.title}" পণ্যটি এখন লাইভ।`,
        timeAgo: 'এইমাত্র',
        read: false,
      },
      ...prev,
    ]);

    showToast(
      existingStore
        ? `"${targetStoreName}" স্টোরে পণ্য যুক্ত হয়েছে!`
        : `"${targetStoreName}" স্টোর তৈরি হয়েছে ও পণ্য যুক্ত হয়েছে!`,
    );

    setActiveTab('home');
    setSelectedProduct(null);
    setActiveStoreRef({ id: existingStore?.id ?? targetStoreId, name: targetStoreName });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleDeleteUserListing = (id: string) => {
    setUserListings((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
    setWishlistIds((prev) => prev.filter((w) => w !== id));
    if (selectedProduct?.id === id) setSelectedProduct(null);
    showToast('বিজ্ঞাপনটি মুছে ফেলা হয়েছে');
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setNotifications((prev) => [
      {
        id: `notif-order-${Date.now()}`,
        title: 'নতুন অর্ডার নিশ্চিত!',
        body: `অর্ডার ${order.id} গ্রহণ করা হয়েছে। আমাদের প্রতিনিধি শীঘ্রই যোগাযোগ করবেন।`,
        timeAgo: 'এইমাত্র',
        read: false,
      },
      ...prev,
    ]);
    showToast(`অর্ডার ${order.id} নিশ্চিত হয়েছে!`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedCondition('all');
    setSortBy('recent');
    setShowAllProducts(false);
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setActiveTab('home');
    setSelectedCategory(cat);
    if (cat !== 'all') {
      scrollToProducts();
    }
  };

  const activeCategoryLabel =
    selectedCategory === 'all'
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? null;

  const openCartDrawer = () => {
    setSelectedProduct(null);
    setActiveTab('cart');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openCheckoutDrawer = (zone: DeliveryZone = 'dhaka') => {
    setCartDeliveryZone(zone);
    setCartInitialStep('checkout');
    setIsCartOpen(true);
  };

  // Dedicated full-page Product Order Page when a product is selected
  if (selectedProduct) {
    const productStoreName = (selectedProduct.storeName ?? selectedProduct.sellerName)
      .trim()
      .toLowerCase();
    const productStore = stores.find(
      (s) =>
        (selectedProduct.storeId && s.id === selectedProduct.storeId) ||
        s.name.trim().toLowerCase() === productStoreName,
    );

    return (
      <>
        <ProductPage
          product={selectedProduct}
          allProducts={allProducts}
          wishlistIds={wishlistIds}
          getCartQty={getCartQty}
          cartCount={cartCount}
          inCartQty={getCartQty(selectedProduct.id)}
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          onBack={() => setSelectedProduct(null)}
          onSearchSubmit={(q) => {
            setSelectedProduct(null);
            setActiveTab('home');
            setSearchQuery(q);
            scrollToProducts();
          }}
          onOpenCart={openCartDrawer}
          onOpenWishlistTab={() => {
            setSelectedProduct(null);
            setActiveTab('wishlist');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onSelectProduct={handleOpenProductPage}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          onToggleWishlist={handleToggleWishlist}
          onVisitStore={(storeName, storeId) => handleOpenStore(storeName, storeId)}
          storeLogoUrl={productStore?.logoUrl}
          onMessageSeller={handleMessageSeller}
          onShowToast={showToast}
          onDeleteUserListing={handleDeleteUserListing}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast-up fixed bottom-[86px] left-1/2 -translate-x-1/2 z-40 bg-[#142014] text-white px-4 py-2.5 rounded-xl shadow-xl text-sm font-semibold whitespace-nowrap max-w-[92vw] truncate"
          >
            {toast}
          </div>
        )}

        {isCartOpen && (
          <CartDrawer
            cart={cart}
            products={allProducts}
            initialStep={cartInitialStep}
            initialDeliveryZone={cartDeliveryZone}
            onClose={() => setIsCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
      </>
    );
  }

  // Dedicated Daraz-style Seller Storefront view
  if (activeStoreRef) {
    const storeProducts = getProductsForStore(
      allProducts,
      activeStoreRef.name,
      activeStoreRef.id,
    );
    const savedStore = stores.find(
      (s) =>
        (activeStoreRef.id && s.id === activeStoreRef.id) ||
        s.name.toLowerCase() === activeStoreRef.name.toLowerCase(),
    );
    const firstProd = storeProducts[0];
    const resolvedStore: StoreRecord = savedStore ?? {
      id: activeStoreRef.id ?? createStoreId(activeStoreRef.name),
      name: activeStoreRef.name,
      ownerName: firstProd?.sellerName ?? activeStoreRef.name,
      phone: firstProd?.sellerPhone ?? '01700000000',
      location: firstProd?.location ?? 'ঢাকা, বাংলাদেশ',
      description: `${activeStoreRef.name} — পুরাতন বাজারের বিশ্বস্ত বিক্রেতা স্টোর। সরাসরি যাচাইকৃত পণ্য ও নিরাপদ ক্যাশ অন ডেলিভারি সুবিধা।`,
      rating: firstProd?.rating ?? 4.7,
      followers: 24,
      positiveSellerPct: 95,
      verified: firstProd?.sellerVerified ?? true,
      bannerTone: pickBannerTone(activeStoreRef.name),
      createdAt: firstProd?.createdAt ?? Date.now(),
    };

    const isStoreOwner = isStoreOwnedByMember(resolvedStore, profile.memberId, userListings);

    return (
      <>
        <StorePage
          store={resolvedStore}
          products={storeProducts}
          wishlistIds={wishlistIds}
          isFollowed={followedStoreIds.includes(resolvedStore.id)}
          isOwner={isStoreOwner}
          getCartQty={getCartQty}
          onBack={() => setActiveStoreRef(null)}
          onToggleFollow={handleToggleFollowStore}
          onOpenProduct={handleOpenProductPage}
          onAddToCart={handleAddToCart}
          onBuyNow={(p) => handleBuyNow(p)}
          onToggleWishlist={handleToggleWishlist}
          onMessageStore={handleMessageStore}
          onAddProductToStore={(storeName) => {
            if (!isStoreOwner) return;
            setSellInitialStoreName(storeName);
            setSellLockStoreName(true);
            setIsSellOpen(true);
          }}
          onDeleteUserListing={handleDeleteUserListing}
          onShowToast={showToast}
        />

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="animate-toast-up fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#142014] text-white px-4 py-2.5 rounded-xl shadow-xl text-sm font-semibold whitespace-nowrap max-w-[92vw] truncate"
          >
            {toast}
          </div>
        )}

        {isSellOpen && (
          <SellModal
            initialStoreName={sellInitialStoreName}
            lockStoreName={sellLockStoreName}
            stores={stores}
            currentMemberId={profile.memberId}
            allProducts={allProducts}
            onClose={() => {
              setIsSellOpen(false);
              setSellInitialStoreName('');
              setSellLockStoreName(false);
            }}
            onCreateListing={handleCreateListing}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            cart={cart}
            products={allProducts}
            initialStep={cartInitialStep}
            initialDeliveryZone={cartDeliveryZone}
            onClose={() => setIsCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
      </>
    );
  }

  const hideMainHeader =
    activeTab === 'profile' || activeTab === 'messages' || activeTab === 'cart';

  return (
    <div className="min-h-screen bg-[#f8faf8] text-[#172017] flex flex-col">
      {/* Sticky Green Header + Search Strip (hidden on dedicated Profile & Messages views) */}
      {!hideMainHeader && (
        <Header
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (activeTab !== 'home') setActiveTab('home');
          }}
          onSearchSubmit={() => {
            setActiveTab('home');
            scrollToProducts();
          }}
          unreadNotifications={unreadNotifications}
          onOpenMenu={() => setIsMenuOpen(true)}
          onOpenNotifications={() => setIsNotifOpen(true)}
          onOpenProfile={() => {
            setActiveTab('profile');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onLogoClick={() => {
            setActiveTab('home');
            resetFilters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Main Content Container */}
      <main
        className={
          hideMainHeader
            ? 'flex-1 w-full'
            : 'flex-1 w-full max-w-[1200px] mx-auto px-2.5 sm:px-5 pt-2 sm:pt-3 pb-[72px] sm:pb-[84px] space-y-2.5 sm:space-y-4'
        }
      >
        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            userListings={userListings}
            ownedStores={ownedStores}
            orders={orders}
            wishlistCount={wishlistIds.length}
            unreadMessages={unreadMessages}
            recentlyViewedProducts={recentlyViewedProducts}
            featuredProduct={allProducts[0]}
            onUpdateProfile={(patch) => setProfile((prev) => ({ ...prev, ...patch }))}
            onUpdateStoreLogo={handleUpdateStoreLogo}
            onOpenStore={(storeName, storeId) => handleOpenStore(storeName, storeId)}
            onAddProductToStore={(storeName) => {
              setSellInitialStoreName(storeName);
              setSellLockStoreName(true);
              setIsSellOpen(true);
            }}
            onBackHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenWishlist={() => {
              setActiveTab('wishlist');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenMessages={() => {
              setActiveThreadId(null);
              setActiveTab('messages');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenSell={() => setIsSellOpen(true)}
            onOpenShop={(sortDiscount) => {
              setActiveTab('home');
              setShowAllProducts(true);
              if (sortDiscount) setSortBy('discount');
              scrollToProducts();
            }}
            onOpenProduct={handleOpenProductPage}
            onDeleteListing={handleDeleteUserListing}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'messages' && (
          <MessagesView
            conversations={conversations}
            activeThreadId={activeThreadId}
            products={allProducts}
            profile={profile}
            onSelectThread={handleSelectThread}
            onSendMessage={handleSendMessage}
            onMarkAllRead={handleMarkAllMessagesRead}
            onUpdateEmail={(email) => {
              setProfile((prev) => ({ ...prev, email, emailUpdatesSubscribed: true }));
              showToast('ইমেইল আপডেট সফলভাবে চালু হয়েছে!');
            }}
            onOpenProduct={handleOpenProductPage}
            onBack={() => {
              setActiveThreadId(null);
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        )}

        {activeTab === 'cart' && (
          <CartPage
            cart={cart}
            products={allProducts}
            onOpenProduct={handleOpenProductPage}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveCartItem}
            onProceedCheckout={openCheckoutDrawer}
            onContinueShopping={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'categories' && (
          <CategoriesView
            products={allProducts}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setShowAllProducts(true);
              setActiveTab('home');
              scrollToProducts();
            }}
            onBackHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'wishlist' && (
          <WishlistView
            products={allProducts}
            wishlistIds={wishlistIds}
            getCartQty={getCartQty}
            onOpenDetail={handleOpenProductPage}
            onAddToCart={handleAddToCart}
            onBuyNow={(product) => handleBuyNow(product)}
            onToggleWishlist={handleToggleWishlist}
            onBackHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'home' && (
          <>
            {/* 1. Hero Banner Carousel */}
            <HeroCarousel
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                if (cat === 'all') setShowAllProducts(true);
                scrollToProducts();
              }}
            />

            {/* 2. Circular Category Shortcuts */}
            <CategoryBar
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              onSeeMore={() => setActiveTab('categories')}
            />

            {/* 3. Dual Green & Orange Action Banners */}
            <ActionBanners
              onSellClick={() => setIsSellOpen(true)}
              onShopClick={() => {
                setShowAllProducts(true);
                setSelectedCategory('all');
                scrollToProducts();
              }}
            />

            {/* 4. Recent Products Section */}
            <section
              ref={productsSectionRef}
              aria-label="সাম্প্রতিক পণ্যসমূহ"
              className="scroll-mt-[118px] space-y-2 sm:space-y-3"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <Star
                    className="w-5 h-5 sm:w-7 sm:h-7 text-[#109405] fill-[#109405] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[16.5px] sm:text-[23px] font-bold text-[#142014] truncate">
                    {activeCategoryLabel
                      ? `${activeCategoryLabel} পণ্যসমূহ`
                      : searchQuery.trim()
                        ? `"${searchQuery.trim()}" অনুসন্ধানের ফলাফল`
                        : 'সাম্প্রতিক পণ্যসমূহ'}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {isFiltering && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-[11.5px] sm:text-sm font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      ফিল্টার মুছুন
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowAllProducts((prev) => !prev)}
                    className="px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-lg border border-[#109405] bg-white hover:bg-[#e6f6e2] text-[#0b8000] text-[12px] sm:text-sm font-bold flex items-center gap-1 sm:gap-1.5 transition cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {showAllProducts && !isFiltering ? 'সংক্ষেপে দেখুন' : 'সব দেখুন'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Filter & Sort toolbar shown when viewing all or filtering */}
              {(showAllProducts || isFiltering) && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
                  <div className="text-sm font-semibold text-gray-700 tabular-nums">
                    মোট <strong className="text-[#0b8000]">{toBengaliDigits(filteredProducts.length)}</strong> টি পণ্য পাওয়া গেছে
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="filter-condition" className="sr-only">
                      অবস্থা অনুযায়ী বাছাই
                    </label>
                    <select
                      id="filter-condition"
                      value={selectedCondition}
                      onChange={(e) =>
                        setSelectedCondition(e.target.value as 'all' | ProductCondition)
                      }
                      className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 outline-none focus:border-[#0b8000]"
                    >
                      <option value="all">সব অবস্থা</option>
                      <option value="Used">ব্যবহৃত (Used)</option>
                      <option value="Like New">প্রায় নতুন (Like New)</option>
                      <option value="Refurbished">পরীক্ষিত (Refurbished)</option>
                    </select>

                    <label htmlFor="sort-products" className="sr-only">
                      সাজানোর ক্রম
                    </label>
                    <select
                      id="sort-products"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 outline-none focus:border-[#0b8000]"
                    >
                      <option value="recent">সর্বশেষ আপলোড</option>
                      <option value="price-low">কম দাম থেকে বেশি</option>
                      <option value="price-high">বেশি দাম থেকে কম</option>
                      <option value="discount">সর্বোচ্চ ছাড়</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 4-Column Product Grid matching screenshot on desktop/tablet, 2-col on small mobile */}
              {visibleHomeProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-14 px-4 text-center space-y-2">
                  <p className="text-lg font-bold text-gray-800">কোনো পণ্য পাওয়া যায়নি</p>
                  <p className="text-sm text-gray-500">
                    অন্য কীওয়ার্ড দিয়ে খুঁজুন অথবা ফিল্টার পরিষ্কার করুন।
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-2 px-5 py-2 rounded-xl bg-[#0b8000] text-white text-sm font-bold cursor-pointer hover:bg-[#096900]"
                  >
                    সব পণ্য দেখুন
                  </button>
                </div>
              ) : (
                <div
                  data-testid="product-grid"
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4"
                >
                  {visibleHomeProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isWishlisted={wishlistIds.includes(product.id)}
                      inCartQty={getCartQty(product.id)}
                      onOpenDetail={handleOpenProductPage}
                      onAddToCart={handleAddToCart}
                      onBuyNow={(p) => handleBuyNow(p)}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* 5. Trust Feature Bar */}
            <TrustStrip />

            {/* Subtle Footer Copyright */}
            <footer className="pt-2 pb-1 text-center text-xs text-gray-500">
              © ২০২৬ পুরাতন বাজার — পুরাতন জিনিস, নতুন সুযোগ।
            </footer>
          </>
        )}
      </main>

      {/* Fixed Bottom Tab Navigation (hidden inside active chat thread so compose bar sits flush) */}
      {!(activeTab === 'messages' && activeThreadId) && (
        <BottomNav
          activeTab={activeTab}
          unreadMessages={unreadMessages}
          cartCount={cartCount}
          onSelectTab={(tab) => {
            if (tab === 'messages') setActiveThreadId(null);
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
          onOpenSell={() => setIsSellOpen(true)}
          onOpenCart={openCartDrawer}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-up fixed bottom-[66px] sm:bottom-[76px] left-1/2 -translate-x-1/2 z-40 bg-[#142014] text-white px-4 py-2 rounded-xl shadow-xl text-xs sm:text-sm font-semibold whitespace-nowrap max-w-[92vw] truncate"
        >
          {toast}
        </div>
      )}

      {/* Modals & Drawers */}
      {isSellOpen && (
        <SellModal
          initialStoreName={sellInitialStoreName}
          lockStoreName={sellLockStoreName}
          stores={stores}
          currentMemberId={profile.memberId}
          allProducts={allProducts}
          onClose={() => {
            setIsSellOpen(false);
            setSellInitialStoreName('');
            setSellLockStoreName(false);
          }}
          onCreateListing={handleCreateListing}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          cart={cart}
          products={allProducts}
          initialStep={cartInitialStep}
          initialDeliveryZone={cartDeliveryZone}
          onClose={() => setIsCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveCartItem}
          onPlaceOrder={handlePlaceOrder}
        />
      )}

      {isMenuOpen && (
        <MenuDrawer
          onClose={() => setIsMenuOpen(false)}
          onSelectTab={setActiveTab}
          onSelectCategory={handleSelectCategory}
          onOpenSell={() => setIsSellOpen(true)}
        />
      )}

      {isNotifOpen && (
        <NotificationsModal
          notifications={notifications}
          onClose={() => setIsNotifOpen(false)}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />
      )}
    </div>
  );
}
