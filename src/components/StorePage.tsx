import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Ticket,
  Trash2,
  User,
} from 'lucide-react';
import type { Product, StoreRecord } from '../types/marketplace';
import { isValidImageUrl, toBengaliDigits } from '../utils/marketplace';
import { ProductCard } from './ProductCard';

interface StorePageProps {
  store: StoreRecord;
  products: Product[];
  wishlistIds: string[];
  isFollowed: boolean;
  isOwner: boolean;
  getCartQty: (productId: string) => number;
  onBack: () => void;
  onToggleFollow: (storeId: string) => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onMessageStore: (store: StoreRecord, sampleProduct?: Product) => void;
  onAddProductToStore: (storeName: string) => void;
  onDeleteUserListing?: (productId: string) => void;
  onShowToast: (msg: string) => void;
}

type StoreTab = 'home' | 'products' | 'about';
type StoreSort = 'recent' | 'price-low' | 'price-high' | 'discount';

const BANNER_STYLES: Record<StoreRecord['bannerTone'], string> = {
  green: 'from-[#076600] via-[#0d8b03] to-[#1aa60f]',
  orange: 'from-[#c2410c] via-[#ea580c] to-[#f97316]',
  teal: 'from-[#0f766e] via-[#0d9488] to-[#14b8a6]',
  indigo: 'from-[#3730a3] via-[#4f46e5] to-[#6366f1]',
};

export function StorePage({
  store,
  products,
  wishlistIds,
  isFollowed,
  isOwner,
  getCartQty,
  onBack,
  onToggleFollow,
  onOpenProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onMessageStore,
  onAddProductToStore,
  onDeleteUserListing,
  onShowToast,
}: StorePageProps) {
  const [activeTab, setActiveTab] = useState<StoreTab>('home');
  const [storeQuery, setStoreQuery] = useState('');
  const [sortBy, setSortBy] = useState<StoreSort>('recent');
  const [logoFailed, setLogoFailed] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = storeQuery.trim().toLowerCase();
    const list = q
      ? products.filter((p) =>
          `${p.title} ${p.description} ${p.location}`.toLowerCase().includes(q),
        )
      : products;

    return [...list].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'discount') {
        const dA = Math.max(0, a.originalPrice - a.price);
        const dB = Math.max(0, b.originalPrice - b.price);
        return dB - dA;
      }
      return b.createdAt - a.createdAt;
    });
  }, [products, storeQuery, sortBy]);

  const liveFollowers = store.followers + (isFollowed ? 1 : 0);
  const hasUserListing = products.some((p) => p.isUserListing);

  const handleShareStore = async () => {
    const shareUrl = `${window.location.origin}/#store-${store.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback ignored inside sandboxed frames
    }
    onShowToast(`"${store.name}" স্টোরের লিঙ্ক কপি হয়েছে!`);
  };

  const handleCopyVoucher = async () => {
    try {
      await navigator.clipboard.writeText('PURATON200');
    } catch {
      // Ignore clipboard restriction
    }
    onShowToast('ভাউচার কোড "PURATON200" কপি হয়েছে!');
  };

  return (
    <div className="min-h-screen bg-[#f4f6f4] text-[#142014] flex flex-col pb-20">
      {/* Compact Sticky Top Search Bar */}
      <header className="sticky top-0 z-30 bg-[#087d00] text-white shadow-xs">
        <div className="max-w-[1200px] mx-auto px-2.5 sm:px-5 py-2 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="পিছনে ফিরে যান"
            className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.4]" />
          </button>

          <div className="flex-1 min-w-0 flex items-center bg-white rounded-full px-3 py-1.5 text-gray-800">
            <Search className="w-4 h-4 text-gray-500 shrink-0 mr-2" aria-hidden="true" />
            <input
              type="search"
              value={storeQuery}
              onChange={(e) => {
                setStoreQuery(e.target.value);
                if (e.target.value.trim()) setActiveTab('products');
              }}
              placeholder={`${store.name} এ খুঁজুন...`}
              aria-label={`${store.name} স্টোরে খুঁজুন`}
              className="flex-1 min-w-0 text-[12.5px] sm:text-[13.5px] bg-transparent outline-none placeholder:text-gray-400"
            />
          </div>

          <button
            type="button"
            onClick={handleShareStore}
            aria-label="স্টোর শেয়ার করুন"
            className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Daraz-style Store Banner Header */}
      <section
        aria-label="স্টোরের তথ্য"
        className={`bg-gradient-to-br ${BANNER_STYLES[store.bannerTone]} text-white`}
      >
        <div className="max-w-[1200px] mx-auto px-3 sm:px-5 pt-4 pb-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-white/95 text-[#0b8000] border-2 border-white/80 shadow-md overflow-hidden flex items-center justify-center shrink-0">
                {store.logoUrl && isValidImageUrl(store.logoUrl) && !logoFailed ? (
                  <img
                    src={store.logoUrl}
                    alt={`${store.name} লোগো`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="w-full h-full object-cover"
                    data-testid="store-page-logo"
                  />
                ) : (
                  <Store className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.2]" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1
                    data-testid="store-page-title"
                    className="text-[18px] sm:text-[23px] font-bold leading-tight truncate"
                  >
                    {store.name}
                  </h1>
                  {store.verified && (
                    <BadgeCheck
                      className="w-5 h-5 text-white fill-[#1877f2] shrink-0"
                      aria-label="ভেরিফায়েড স্টোর"
                    />
                  )}
                </div>

                <div className="mt-1 flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11.5px] sm:text-[13px] text-white/95 tabular-nums">
                  <span className="inline-flex items-center gap-0.5 font-bold whitespace-nowrap">
                    <Star className="w-3.5 h-3.5 fill-[#ffd43b] text-[#ffd43b]" />
                    {store.rating.toFixed(1)}
                  </span>
                  <span className="whitespace-nowrap">
                    • {toBengaliDigits(store.positiveSellerPct)}% পজিটিভ
                  </span>
                  <span data-testid="store-followers-count" className="whitespace-nowrap">
                    • {toBengaliDigits(liveFollowers)} ফলোয়ার
                  </span>
                </div>

                <div className="mt-0.5 flex items-center gap-1 text-[11px] sm:text-xs text-white/90">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{store.location}</span>
                </div>
              </div>
            </div>

            {/* Follow Button */}
            <button
              type="button"
              onClick={() => onToggleFollow(store.id)}
              aria-pressed={isFollowed}
              data-testid="store-follow-btn"
              className={`px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition whitespace-nowrap ${
                isFollowed
                  ? 'bg-white/20 text-white border border-white/70 hover:bg-white/30'
                  : 'bg-[#ff6600] text-white hover:bg-[#e85d00] shadow-sm'
              }`}
            >
              {isFollowed ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                  <span>ফলো করছেন</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
                  <span>ফলো করুন</span>
                </>
              )}
            </button>
          </div>

          {/* Store Quick Actions Strip */}
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onMessageStore(store, products[0])}
              className="px-3 py-1.5 rounded-lg bg-white text-[#142014] text-[12px] font-bold flex items-center gap-1.5 hover:bg-gray-100 cursor-pointer shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#0b8000]" />
              <span>স্টোরে মেসেজ দিন</span>
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={() => onAddProductToStore(store.name)}
                data-testid="store-add-product-btn"
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/40 text-white text-[12px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>এই স্টোরে পণ্য যোগ করুন</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Sticky Store Tabs */}
      <nav
        aria-label="স্টোর মেনু"
        className="sticky top-[52px] z-20 bg-white border-b border-gray-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
      >
        <div className="max-w-[1200px] mx-auto px-3 sm:px-5 grid grid-cols-3">
          {(
            [
              { id: 'home', label: 'হোম' },
              {
                id: 'products',
                label: `সব পণ্য (${toBengaliDigits(products.length)})`,
              },
              { id: 'about', label: 'পরিচিতি' },
            ] as Array<{ id: StoreTab; label: string }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 text-[13px] sm:text-[14px] font-bold border-b-[2.5px] transition cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-[#ff6600] text-[#ff6600]'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Tab Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-2.5 sm:px-5 pt-3 space-y-3">
        {activeTab === 'home' && (
          <>
            {/* Daraz-style Store Voucher Highlight */}
            <div className="rounded-xl bg-gradient-to-r from-[#fff5eb] to-[#ffe7d1] border border-[#ffd0a8] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#ff6600] text-white flex items-center justify-center shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] sm:text-[14px] font-bold text-[#c2410c] truncate">
                    স্টোর স্পেশাল ভাউচার • ৳ ২০০ ছাড়
                  </div>
                  <div className="text-[11px] text-gray-700 truncate">
                    কোড: <span className="font-bold tracking-wide">PURATON200</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyVoucher}
                className="px-3 py-1 rounded-full bg-[#ff6600] hover:bg-[#e85d00] text-white text-[11.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
              >
                সংগ্রহ করুন
              </button>
            </div>

            {/* Store Products Preview */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] sm:text-[19px] font-bold text-[#142014] flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full bg-[#0b8000]" aria-hidden="true" />
                  <span>স্টোরের পণ্যসমূহ</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-[12px] sm:text-[13px] font-bold text-[#0b8000] hover:underline cursor-pointer"
                >
                  সব দেখুন ({toBengaliDigits(products.length)})
                </button>
              </div>

              {products.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-10 px-4 text-center space-y-2">
                  <p className="text-[15px] font-bold text-gray-800">এই স্টোরে এখনো কোনো পণ্য নেই</p>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => onAddProductToStore(store.name)}
                      className="px-4 py-2 rounded-xl bg-[#0b8000] text-white text-xs font-bold cursor-pointer hover:bg-[#096900]"
                    >
                      + প্রথম পণ্য যোগ করুন
                    </button>
                  )}
                </div>
              ) : (
                <div
                  data-testid="store-products-grid"
                  className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4"
                >
                  {products.map((product) => (
                    <div key={product.id} className="flex flex-col gap-1">
                      <ProductCard
                        product={product}
                        isWishlisted={wishlistIds.includes(product.id)}
                        inCartQty={getCartQty(product.id)}
                        onOpenDetail={onOpenProduct}
                        onAddToCart={onAddToCart}
                        onBuyNow={onBuyNow}
                        onToggleWishlist={onToggleWishlist}
                      />
                      {isOwner && product.isUserListing && onDeleteUserListing && (
                        <button
                          type="button"
                          onClick={() => onDeleteUserListing(product.id)}
                          aria-label={`${product.title} মুছুন`}
                          className="w-full py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>বিজ্ঞাপন মুছুন</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Trust note */}
            <div className="bg-white rounded-xl border border-gray-200 px-3.5 py-2.5 flex items-center gap-2.5 text-[12px] text-gray-700">
              <ShieldCheck className="w-5 h-5 text-[#0b8000] shrink-0" />
              <span>
                {store.name} একটি যাচাইকৃত বিক্রেতা স্টোর। ক্যাশ অন ডেলিভারি ও ৭ দিনের রিটার্ন সুবিধা প্রযোজ্য।
              </span>
            </div>
          </>
        )}

        {activeTab === 'products' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2">
              <span className="text-[12.5px] font-bold text-gray-700 tabular-nums">
                {toBengaliDigits(filteredProducts.length)} টি পণ্য
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as StoreSort)}
                aria-label="সাজানোর ক্রম"
                className="px-2.5 py-1 rounded-lg border border-gray-300 bg-white text-[12px] font-semibold text-gray-700 outline-none focus:border-[#0b8000]"
              >
                <option value="recent">সর্বশেষ</option>
                <option value="price-low">কম দাম থেকে বেশি</option>
                <option value="price-high">বেশি দাম থেকে কম</option>
                <option value="discount">সর্বোচ্চ ছাড়</option>
              </select>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-10 px-4 text-center space-y-2">
                <p className="text-sm font-bold text-gray-800">কোনো পণ্য পাওয়া যায়নি</p>
                {storeQuery && (
                  <button
                    type="button"
                    onClick={() => setStoreQuery('')}
                    className="px-4 py-1.5 rounded-lg bg-[#0b8000] text-white text-xs font-bold cursor-pointer"
                  >
                    সব পণ্য দেখান
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    inCartQty={getCartQty(product.id)}
                    onOpenDetail={onOpenProduct}
                    onAddToCart={onAddToCart}
                    onBuyNow={onBuyNow}
                    onToggleWishlist={onToggleWishlist}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'about' && (
          <section className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3.5">
            <div>
              <h2 className="text-[16px] font-bold text-[#142014] mb-1">স্টোর পরিচিতি</h2>
              <p className="text-[13.5px] text-gray-700 leading-relaxed">{store.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-gray-100">
              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2.5">
                <User className="w-4.5 h-4.5 text-[#0b8000] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] text-gray-500">মালিক / বিক্রেতা</div>
                  <div className="text-[13px] font-bold text-gray-900 truncate">{store.ownerName}</div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2.5">
                <Phone className="w-4.5 h-4.5 text-[#0b8000] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] text-gray-500">যোগাযোগ নম্বর</div>
                  <div className="text-[13px] font-bold text-gray-900 tabular-nums truncate">
                    {store.phone}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2.5">
                <MapPin className="w-4.5 h-4.5 text-[#0b8000] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] text-gray-500">অবস্থান</div>
                  <div className="text-[13px] font-bold text-gray-900 truncate">{store.location}</div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-semibold text-gray-600">পজিটিভ সেলার রেটিং</span>
                <span className="font-bold text-[#0b8000] tabular-nums">
                  {toBengaliDigits(store.positiveSellerPct)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0b8000] to-[#26bd15]"
                  style={{ width: `${Math.min(100, store.positiveSellerPct)}%` }}
                />
              </div>
            </div>

            {isOwner && hasUserListing && (
              <div className="text-[11.5px] font-semibold text-[#096900] bg-[#eef9eb] border border-[#cceac5] rounded-lg px-3 py-2">
                এটি আপনার তৈরি করা স্টোর — শুধু আপনিই এই স্টোরে পণ্য যোগ বা মুছে ফেলতে পারবেন। প্রোফাইল থেকে স্টোরের লোগো পরিবর্তন করতে পারেন।
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
