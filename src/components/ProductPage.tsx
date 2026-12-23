import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Heart,
  MapPin,
  MessageSquare,
  PackageCheck,
  Search,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Tag,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type { DeliveryZone, Product } from '../types/marketplace';
import {
  calculateDiscount,
  formatTaka,
  getRelatedProducts,
  isValidImageUrl,
  toBengaliDigits,
} from '../utils/marketplace';
import { BrandLogo } from './BrandLogo';
import { ProductFallbackGraphic } from './CategoryIcons';
import { ProductCard } from './ProductCard';

interface ProductPageProps {
  product: Product;
  allProducts: Product[];
  wishlistIds: string[];
  getCartQty: (productId: string) => number;
  cartCount: number;
  inCartQty: number;
  isWishlisted: boolean;
  onBack: () => void;
  onSearchSubmit: (query: string) => void;
  onOpenCart: () => void;
  onOpenWishlistTab: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product, deliveryZone: DeliveryZone) => void;
  onToggleWishlist: (productId: string) => void;
  onVisitStore: (storeName: string, storeId?: string) => void;
  storeLogoUrl?: string;
  onMessageSeller: (product: Product) => void;
  onShowToast: (msg: string) => void;
  onDeleteUserListing?: (productId: string) => void;
}

const DELIVERY_LOCATIONS: Array<{ label: string; zone: DeliveryZone; eta: string }> = [
  { label: 'কক্সবাজার, বাংলাদেশ', zone: 'outside', eta: '২-৪ দিনের মধ্যে (সারা বাংলাদেশ)' },
  { label: 'ঢাকা, বাংলাদেশ', zone: 'dhaka', eta: '১-২ দিনের মধ্যে (ঢাকা মেট্রো)' },
  { label: 'চট্টগ্রাম, বাংলাদেশ', zone: 'outside', eta: '২-৩ দিনের মধ্যে (সারা বাংলাদেশ)' },
  { label: 'সিলেট, বাংলাদেশ', zone: 'outside', eta: '২-৪ দিনের মধ্যে (সারা বাংলাদেশ)' },
  { label: 'রাজশাহী, বাংলাদেশ', zone: 'outside', eta: '২-৪ দিনের মধ্যে (সারা বাংলাদেশ)' },
  { label: 'খুলনা, বাংলাদেশ', zone: 'outside', eta: '২-৪ দিনের মধ্যে (সারা বাংলাদেশ)' },
];

/* Distinct camera zoom/crop presets so all 5 gallery thumbnails feel interactive without extra external assets */
const GALLERY_FRAMES = [
  { id: 0, label: 'সম্পূর্ণ ভিউ', imgClass: 'object-center scale-100 brightness-100' },
  { id: 1, label: 'পেছনের অংশ', imgClass: 'object-top scale-[1.22] brightness-[1.03]' },
  { id: 2, label: 'পাশের কোণ', imgClass: 'object-left scale-[1.35] contrast-[1.04]' },
  { id: 3, label: 'বিস্তারিত ক্লোজআপ', imgClass: 'object-right scale-[1.32] saturate-[1.08]' },
  { id: 4, label: 'নিচের অংশ', imgClass: 'object-bottom scale-[1.24] brightness-[0.98]' },
];

function GiftOfferIllustration() {
  return (
    <svg
      viewBox="0 0 140 84"
      fill="none"
      className="w-[104px] h-[64px] sm:w-[128px] sm:h-[76px] shrink-0"
      aria-hidden="true"
    >
      {/* Confetti accents */}
      <circle cx="20" cy="24" r="3" fill="#60A5FA" />
      <circle cx="34" cy="58" r="2.6" fill="#F59E0B" />
      <circle cx="118" cy="20" r="3" fill="#34D399" />
      <circle cx="122" cy="54" r="2.8" fill="#F43F5E" />
      <rect x="26" y="34" width="8" height="3.5" rx="1.5" transform="rotate(-24 26 34)" fill="#FACC15" />
      <rect x="108" y="36" width="8" height="3.5" rx="1.5" transform="rotate(28 108 36)" fill="#60A5FA" />
      <path d="M12 46C17 44 17 50 22 49" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M114 66C120 62 124 68 129 63" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      {/* Gift box shadow */}
      <ellipse cx="70" cy="76" rx="28" ry="4.5" fill="#F43F5E" opacity="0.18" />
      {/* Gift box body */}
      <rect x="46" y="36" width="48" height="38" rx="4" fill="#F41A3A" />
      <rect x="46" y="36" width="22" height="38" rx="3" fill="#E11D48" />
      {/* Lid */}
      <rect x="42" y="28" width="56" height="12" rx="3" fill="#FF385C" />
      {/* Vertical ribbon */}
      <rect x="65" y="28" width="10" height="46" fill="#FFD600" />
      {/* Top bow */}
      <path
        d="M70 28C63 14 48 15 51 24C53 29 63 29 70 28Z"
        fill="#FFE600"
        stroke="#EAB308"
        strokeWidth="1.2"
      />
      <path
        d="M70 28C77 14 92 15 89 24C87 29 77 29 70 28Z"
        fill="#FACC15"
        stroke="#EAB308"
        strokeWidth="1.2"
      />
      <circle cx="70" cy="27" r="4" fill="#F59E0B" />
    </svg>
  );
}

export function ProductPage({
  product,
  allProducts,
  wishlistIds,
  getCartQty,
  cartCount,
  inCartQty,
  isWishlisted,
  onBack,
  onSearchSubmit,
  onOpenCart,
  onOpenWishlistTab,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onVisitStore,
  storeLogoUrl,
  onMessageSeller,
  onShowToast,
  onDeleteUserListing,
}: ProductPageProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [storeLogoFailed, setStoreLogoFailed] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [descExpanded, setDescExpanded] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(() => {
    const match = DELIVERY_LOCATIONS.find((l) => l.label === product.location);
    return match ?? DELIVERY_LOCATIONS[0];
  });

  useEffect(() => {
    setActiveSlide(0);
    setFailedUrls({});
    setStoreLogoFailed(false);
    setDescExpanded(false);
    setShowLocationPicker(false);
    const match = DELIVERY_LOCATIONS.find((l) => l.label === product.location);
    setSelectedDelivery(match ?? DELIVERY_LOCATIONS[0]);
  }, [product.id, product.location]);

  const customImages = useMemo(
    () => (product.images ?? []).map((u) => u.trim()).filter(Boolean),
    [product.images],
  );
  const hasCustomGallery = customImages.length > 0;
  const totalSlides = hasCustomGallery ? customImages.length : GALLERY_FRAMES.length;
  const safeSlide = Math.min(activeSlide, Math.max(0, totalSlides - 1));
  const activeImageUrl = hasCustomGallery
    ? customImages[safeSlide]
    : product.image;
  const activeImgFailed = activeImageUrl ? Boolean(failedUrls[activeImageUrl]) : true;
  const displayStoreName = product.storeName?.trim() || product.sellerName;
  const isCustomStore = Boolean(product.storeName && product.storeName.trim() !== 'পুরাতন বাজার');

  const relatedProducts = useMemo(
    () => getRelatedProducts(allProducts, product, 4),
    [allProducts, product],
  );

  const discount = calculateDiscount(product.originalPrice, product.price);
  const rating = product.rating ?? 4.6;
  const reviewCount = product.reviewCount ?? '১২৫ রিভিউ';
  const soldLabel = product.soldLabel ?? '12.5k+ বিক্রি';
  const categoryLabel =
    CATEGORIES.find((c) => c.id === product.category)?.label ?? product.category;

  const handleHeaderSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchValue.trim()) return;
    onSearchSubmit(searchValue.trim());
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/#product-${product.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback silently handled
    }
    onShowToast('পণ্যের লিঙ্ক কপি করা হয়েছে!');
  };

  const frame = GALLERY_FRAMES[safeSlide] ?? GALLERY_FRAMES[0];

  return (
    <div className="min-h-screen bg-[#f5f8f5] text-[#142014] flex flex-col">
      {/* Top Green Header matching screenshot */}
      <header className="sticky top-0 z-30 bg-gradient-to-b from-[#077800] to-[#0c8701] text-white shadow-sm">
        <div className="max-w-[1200px] mx-auto px-3 sm:px-5 pt-2.5 pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBack}
                aria-label="পিছনে ফিরে যান"
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
              </button>
              <BrandLogo onClick={onBack} />
            </div>

            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => document.getElementById('pdp-search-input')?.focus()}
                aria-label="পণ্য অনুসন্ধান"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
              >
                <Search className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`কার্ট খুলুন (${cartCount} টি পণ্য)`}
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ec1c24] text-white text-[10.5px] font-bold flex items-center justify-center leading-none border border-white/80 tabular-nums">
                    {toBengaliDigits(cartCount)}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenWishlistTab}
                aria-label="পছন্দের তালিকা খুলুন"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2] ${
                    isWishlisted ? 'fill-white text-white' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Rounded White Pill Search Bar */}
          <form
            onSubmit={handleHeaderSearch}
            className="mt-2 flex items-center bg-white rounded-full px-4 py-1.5 shadow-xs"
            role="search"
          >
            <Search className="w-5 h-5 text-gray-800 shrink-0 mr-2.5" aria-hidden="true" />
            <label htmlFor="pdp-search-input" className="sr-only">
              অন্য পণ্য খুঁজুন
            </label>
            <input
              id="pdp-search-input"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="কী খুঁজছেন? যেমন: মোবাইল, সাইকেল, ফার্নিচার..."
              className="flex-1 min-w-0 text-[13.5px] sm:text-[15px] text-gray-900 placeholder:text-gray-500 bg-transparent outline-none py-1"
            />
          </form>
        </div>
      </header>

      {/* Main Product Order Page Content */}
      <main className="flex-1 w-full max-w-[1200px] mx-auto px-3 sm:px-5 pt-3 sm:pt-5 pb-28 space-y-3.5 sm:space-y-4">
        {/* Top 2-Column Split: Image Gallery + Product Info */}
        <section className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] gap-4 sm:gap-6 items-start">
            {/* LEFT: Main Image Gallery + Thumbnails */}
            <div className="space-y-2.5">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
                {activeImageUrl && !activeImgFailed ? (
                  <img
                    src={activeImageUrl}
                    alt={`${product.title} — ${hasCustomGallery ? `ছবি ${safeSlide + 1}` : frame.label}`}
                    decoding="async"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedUrls((prev) => ({ ...prev, [activeImageUrl]: true }))
                    }
                    className={`w-full h-full object-cover transition-transform duration-300 ${
                      hasCustomGallery ? 'object-center scale-100' : frame.imgClass
                    }`}
                  />
                ) : (
                  <ProductFallbackGraphic
                    variant={product.fallbackVariant}
                    title={product.title}
                  />
                )}

                {/* Top-Left Red Condition Ribbon matching screenshot */}
                <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
                  <div className="-rotate-[6deg] bg-gradient-to-r from-[#d8141c] to-[#f41c24] text-white px-3.5 py-1 rounded-lg shadow-md text-center leading-tight border border-white/30">
                    <div className="text-[11.5px] sm:text-[12.5px] font-bold">ব্যবহৃত</div>
                    <div className="text-[10.5px] sm:text-[11.5px] font-semibold">
                      {product.conditionLabelBn === 'ব্যবহৃত'
                        ? 'ভালো অবস্থা'
                        : product.conditionLabelBn}
                    </div>
                  </div>
                </div>

                {/* Bottom-Left Slide Counter Pill (e.g. 1/4 or 1/5) */}
                <div
                  data-testid="gallery-counter"
                  className="absolute bottom-3 left-3 bg-black/65 text-white text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-full backdrop-blur-xs tabular-nums"
                >
                  {safeSlide + 1}/{totalSlides}
                </div>
              </div>

              {/* Interactive Thumbnails */}
              <div
                className={`grid gap-2 ${
                  hasCustomGallery
                    ? customImages.length <= 2
                      ? 'grid-cols-4'
                      : customImages.length === 3
                        ? 'grid-cols-3'
                        : 'grid-cols-4'
                    : 'grid-cols-5'
                }`}
              >
                {hasCustomGallery
                  ? customImages.map((imgUrl, idx) => {
                      const isActive = idx === safeSlide;
                      const thumbFailed = Boolean(failedUrls[imgUrl]);
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`ছবি ${idx + 1}`}
                          aria-pressed={isActive}
                          className={`aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 transition cursor-pointer ${
                            isActive
                              ? 'border-[#0b8000] ring-2 ring-[#0b8000]/20'
                              : 'border-gray-200 hover:border-gray-400 opacity-85 hover:opacity-100'
                          }`}
                        >
                          {!thumbFailed ? (
                            <img
                              src={imgUrl}
                              alt={`${product.title} ছবি ${idx + 1}`}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedUrls((prev) => ({ ...prev, [imgUrl]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500">
                              {idx + 1}
                            </div>
                          )}
                        </button>
                      );
                    })
                  : GALLERY_FRAMES.map((thumb, idx) => {
                      const isActive = idx === safeSlide;
                      return (
                        <button
                          key={thumb.id}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`ছবি ${idx + 1}: ${thumb.label}`}
                          aria-pressed={isActive}
                          className={`aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 transition cursor-pointer ${
                            isActive
                              ? 'border-[#0b8000] ring-2 ring-[#0b8000]/20'
                              : 'border-gray-200 hover:border-gray-400 opacity-85 hover:opacity-100'
                          }`}
                        >
                          {product.image && !failedUrls[product.image] ? (
                            <img
                              src={product.image}
                              alt={thumb.label}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedUrls((prev) => ({
                                  ...prev,
                                  [product.image as string]: true,
                                }))
                              }
                              className={`w-full h-full object-cover ${thumb.imgClass}`}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500">
                              {idx + 1}
                            </div>
                          )}
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* RIGHT: Title, Rating, Price, Delivery Pill, Trust Box, Description */}
            <div className="flex flex-col space-y-3">
              <div>
                <h1 className="text-[28px] sm:text-[34px] font-bold text-[#101810] leading-[1.12] tracking-tight">
                  {product.title}
                  <span className="block sm:inline sm:ml-2">({product.condition})</span>
                </h1>

                {/* Rating Row */}
                <div className="mt-2 flex items-center gap-2 text-sm sm:text-[15px]">
                  <div className="flex items-center gap-0.5 text-[#f5b400]" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 sm:w-[18px] sm:h-[18px] ${
                          star <= Math.round(rating)
                            ? 'fill-[#f5b400] text-[#f5b400]'
                            : 'fill-gray-200 text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-gray-900 tabular-nums">{rating}</span>
                  <span className="text-gray-600">({reviewCount})</span>
                </div>
              </div>

              {/* Price Row with Discount Badge */}
              <div className="flex items-center flex-wrap gap-2.5 tabular-nums">
                <span className="text-[30px] sm:text-[36px] font-bold text-[#0b8000] leading-none">
                  {formatTaka(product.price)}
                </span>
                {discount.amount > 0 && (
                  <>
                    <span className="text-base sm:text-lg text-gray-500 line-through font-medium">
                      {formatTaka(product.originalPrice)}
                    </span>
                    <span className="bg-[#f0121a] text-white text-xs sm:text-sm font-bold px-2.5 py-1 rounded-full leading-none">
                      {discount.percent}% ছাড়
                    </span>
                  </>
                )}
              </div>

              {/* Fast Delivery Strip */}
              <div className="bg-[#e6f7e2] border border-[#c8ebc0] rounded-lg px-3 py-2 flex items-center gap-2 text-[#0b8000] font-bold text-[15px] sm:text-base">
                <Zap className="w-5 h-5 fill-[#0b8000] text-[#0b8000] shrink-0" />
                <span>দ্রুত ডেলিভারি</span>
              </div>

              {/* 3-Column Trust Mini-Cards */}
              <div className="rounded-xl border border-gray-200 bg-white grid grid-cols-3 divide-x divide-gray-200 py-3">
                <div className="flex flex-col items-center text-center px-2 gap-1.5">
                  <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-[#0b8000] fill-[#0b8000]/15" />
                  <span className="text-[12px] sm:text-[13.5px] font-bold text-[#182418] leading-tight">
                    বিশ্বস্ত
                    <br />
                    বিক্রেতা
                  </span>
                </div>
                <div className="flex flex-col items-center text-center px-2 gap-1.5">
                  <PackageCheck className="w-7 h-7 sm:w-8 sm:h-8 text-[#0b8000]" />
                  <span className="text-[12px] sm:text-[13.5px] font-bold text-[#182418] leading-tight">
                    ৭ দিনের
                    <br />
                    রিটার্ন
                  </span>
                </div>
                <div className="flex flex-col items-center text-center px-2 gap-1.5">
                  <Banknote className="w-7 h-7 sm:w-8 sm:h-8 text-[#0b8000]" />
                  <span className="text-[12px] sm:text-[13.5px] font-bold text-[#182418] leading-tight">
                    ক্যাশ
                    <br />
                    অন ডেলিভারি
                  </span>
                </div>
              </div>

              {/* Product Description with আরো দেখুন Toggle */}
              <div className="pt-1 border-t border-gray-100">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[17px] sm:text-[19px] font-bold text-[#142014]">
                    পণ্যের বিবরণ
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDescExpanded((prev) => !prev)}
                    className="text-sm font-bold text-[#0b8000] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>{descExpanded ? 'কম দেখুন' : 'আরও দেখুন'}</span>
                    {descExpanded ? (
                      <ChevronUp className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </button>
                </div>

                <p
                  className={`mt-1.5 text-[14.5px] sm:text-[15px] text-gray-700 leading-relaxed ${
                    descExpanded ? '' : 'line-clamp-3'
                  }`}
                >
                  {product.description}
                </p>

                {descExpanded && (
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:text-sm bg-gray-50 rounded-xl border border-gray-200 p-3">
                    <div>
                      <dt className="text-gray-500">ক্যাটাগরি</dt>
                      <dd className="font-bold text-gray-900">{categoryLabel}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">অবস্থা</dt>
                      <dd className="font-bold text-gray-900">
                        {product.conditionLabelBn} ({product.condition})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">অবস্থান</dt>
                      <dd className="font-bold text-gray-900">{product.location}</dd>
                    </div>
                    <div>
                      <dt className="text-gray-500">পোস্ট হয়েছে</dt>
                      <dd className="font-bold text-gray-900">{product.postedAt}</dd>
                    </div>
                  </dl>
                )}

                {product.isUserListing && onDeleteUserListing && (
                  <button
                    type="button"
                    onClick={() => onDeleteUserListing(product.id)}
                    className="mt-3 text-xs font-bold text-[#ec1c24] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    আমার এই বিজ্ঞাপনটি মুছে ফেলুন
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Special Offer Banner (Soft Pink Gradient + Gift Box SVG) */}
        <section
          aria-label="বিশেষ অফার"
          className="rounded-2xl bg-gradient-to-r from-[#ffecec] via-[#fff2f2] to-[#ffe6e6] border border-[#ffd0d0] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 overflow-hidden"
        >
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
              <Tag className="w-8 h-8 sm:w-10 sm:h-10 text-[#ec1c24] fill-[#ec1c24] -rotate-12" />
            </div>
            <div className="min-w-0">
              <div className="text-[19px] sm:text-[23px] font-bold text-[#ec1c24] leading-tight">
                বিশেষ অফার!
              </div>
              <div className="text-[13px] sm:text-[15px] text-[#3a1f1f] font-medium mt-0.5">
                আজই অর্ডার করুন এবং পান আকর্ষণীয় ছাড়।
              </div>
            </div>
          </div>
          <GiftOfferIllustration />
        </section>

        {/* Delivery Info Card */}
        <section
          aria-label="ডেলিভারি তথ্য"
          className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center gap-2 text-[#0b8000] font-bold text-[17px] sm:text-[19px]">
            <Truck className="w-6 h-6 shrink-0" />
            <span>ডেলিভারি তথ্য</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[15px] sm:text-base font-bold text-[#182418]">
              <MapPin className="w-5 h-5 text-[#0b8000] shrink-0" />
              <span>{selectedDelivery.label}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowLocationPicker((v) => !v)}
              className="px-3.5 py-1 rounded-lg border-[1.5px] border-[#0b8000] text-[#0b8000] text-sm font-bold hover:bg-[#e6f6e2] transition cursor-pointer shrink-0"
            >
              পরিবর্তন
            </button>
          </div>

          {showLocationPicker && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {DELIVERY_LOCATIONS.map((loc) => (
                <button
                  key={loc.label}
                  type="button"
                  onClick={() => {
                    setSelectedDelivery(loc);
                    setShowLocationPicker(false);
                    onShowToast(`ডেলিভারি এলাকা "${loc.label}" নির্বাচিত হয়েছে`);
                  }}
                  className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold text-left cursor-pointer transition ${
                    selectedDelivery.label === loc.label
                      ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                      : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 text-[14.5px] sm:text-[15.5px] text-gray-800 font-medium">
            <Calendar className="w-5 h-5 text-[#0b8000] shrink-0" />
            <span>ডেলিভারি: {selectedDelivery.eta}</span>
          </div>
        </section>

        {/* Seller / Store Card */}
        <section
          aria-label="বিক্রেতার তথ্য"
          className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex items-center justify-between gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-b from-[#0b8000] to-[#065700] border-[3px] border-[#8cd47e] overflow-hidden flex flex-col items-center justify-center shrink-0 text-white shadow-xs">
              {storeLogoUrl && isValidImageUrl(storeLogoUrl) && !storeLogoFailed ? (
                <img
                  src={storeLogoUrl}
                  alt={`${displayStoreName} লোগো`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setStoreLogoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : isCustomStore ? (
                <Store className="w-7 h-7 text-[#ffe928] stroke-[2.2]" />
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5 text-[#ffe928] fill-[#ffe928]" />
                  <span className="text-[9.5px] font-bold leading-none mt-0.5 text-[#ffe928]">
                    পুরাতন
                  </span>
                  <span className="text-[9px] font-bold leading-none text-white">বাজার</span>
                </>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="pdp-store-name"
                  className="text-[18px] sm:text-[21px] font-bold text-[#142014] truncate"
                >
                  {displayStoreName}
                </span>
                {(product.sellerVerified ?? true) && (
                  <BadgeCheck className="w-5 h-5 text-[#1877f2] fill-[#1877f2] stroke-white shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700 font-semibold mt-0.5 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <span className="font-bold text-gray-900">{rating}</span>
                  <Star className="w-4 h-4 fill-[#f5b400] text-[#f5b400]" />
                </span>
                <span className="text-gray-300">|</span>
                <span>{soldLabel}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onVisitStore(displayStoreName, product.storeId)}
            data-testid="visit-store-btn"
            className="px-3.5 sm:px-5 py-2 rounded-full border-[1.5px] border-[#0b8000] text-[#0b8000] text-xs sm:text-sm font-bold hover:bg-[#e6f6e2] transition flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>দোকান ভিজিট করুন</span>
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </section>

        {/* Daraz-style Related Products Section */}
        {relatedProducts.length > 0 && (
          <section
            aria-label="সম্পর্কিত পণ্যসমূহ"
            className="pt-2 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-1.5 h-6 rounded-full bg-[#ff6600] shrink-0"
                  aria-hidden="true"
                />
                <h2 className="text-[19px] sm:text-[22px] font-bold text-[#142014] truncate">
                  সম্পর্কিত পণ্যসমূহ
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onVisitStore(displayStoreName, product.storeId)}
                className="text-xs sm:text-sm font-bold text-[#0b8000] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>আরও দেখুন</span>
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </button>
            </div>

            <div
              data-testid="related-products-grid"
              className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4"
            >
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isWishlisted={wishlistIds.includes(item.id)}
                  inCartQty={getCartQty(item.id)}
                  onOpenDetail={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onBuyNow={(p) => onBuyNow(p, selectedDelivery.zone)}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Order Action Bar matching screenshot */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
        <div className="max-w-[1200px] mx-auto px-2 sm:px-5 py-2 sm:py-2.5 flex items-center gap-1 sm:gap-2.5">
          {/* 3 Compact Icon Actions */}
          <button
            type="button"
            onClick={() => onMessageSeller(product)}
            className="w-[46px] sm:w-[68px] h-[50px] sm:h-[52px] rounded-xl border border-gray-200 hover:bg-gray-50 flex flex-col items-center justify-center gap-0.5 text-[#142014] cursor-pointer shrink-0 transition"
          >
            <MessageSquare className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-[#0b8000]" />
            <span className="text-[10px] sm:text-[11.5px] font-bold leading-none whitespace-nowrap">
              মেসেজ
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-pressed={isWishlisted}
            className={`w-[46px] sm:w-[82px] h-[50px] sm:h-[52px] rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer shrink-0 transition px-0.5 ${
              isWishlisted
                ? 'border-[#ec1c24] bg-[#fff1f2] text-[#ec1c24]'
                : 'border-gray-200 hover:bg-gray-50 text-[#142014]'
            }`}
          >
            <Heart
              className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${
                isWishlisted ? 'fill-[#ec1c24] text-[#ec1c24]' : ''
              }`}
            />
            <span className="text-[10px] sm:text-[11px] font-bold leading-none whitespace-nowrap sm:hidden">
              পছন্দ
            </span>
            <span className="hidden sm:inline text-[11px] font-bold leading-none whitespace-nowrap">
              পছন্দের তালিকায়
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="w-[46px] sm:w-[66px] h-[50px] sm:h-[52px] rounded-xl border border-gray-200 hover:bg-gray-50 flex flex-col items-center justify-center gap-0.5 text-[#142014] cursor-pointer shrink-0 transition"
          >
            <Share2 className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            <span className="text-[10px] sm:text-[11.5px] font-bold leading-none whitespace-nowrap">
              শেয়ার
            </span>
          </button>

          {/* Orange Add to Cart Button */}
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="flex-1 min-w-0 h-[50px] sm:h-[52px] px-1.5 sm:px-4 rounded-xl bg-gradient-to-r from-[#ff6a00] to-[#ff8e1a] hover:brightness-105 active:scale-[0.99] text-white font-bold text-[12.5px] sm:text-[16px] flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm cursor-pointer whitespace-nowrap transition"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="sm:hidden">
              {inCartQty > 0 ? `কার্ট (${toBengaliDigits(inCartQty)})` : 'কার্টে যোগ'}
            </span>
            <span className="hidden sm:inline">
              {inCartQty > 0 ? `কার্টে আছে (${toBengaliDigits(inCartQty)})` : 'কার্টে যোগ করুন'}
            </span>
          </button>

          {/* Red Buy Now Button */}
          <button
            type="button"
            onClick={() => onBuyNow(product, selectedDelivery.zone)}
            className="flex-1 min-w-0 h-[50px] sm:h-[52px] px-1.5 sm:px-4 rounded-xl bg-gradient-to-r from-[#ec0e16] to-[#ff2028] hover:brightness-105 active:scale-[0.99] text-white font-bold text-[12.5px] sm:text-[16px] flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm cursor-pointer whitespace-nowrap transition"
          >
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white stroke-white shrink-0" />
            <span>এখনই কিনুন</span>
          </button>
        </div>
      </div>
    </div>
  );
}
