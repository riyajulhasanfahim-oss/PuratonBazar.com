import { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, DeliveryZone, Product } from '../types/marketplace';
import {
  calculateCartTotals,
  calculateDiscount,
  DELIVERY_FEES,
  formatTaka,
  toBengaliDigits,
} from '../utils/marketplace';
import { ProductFallbackGraphic } from './CategoryIcons';

interface CartPageProps {
  cart: CartItem[];
  products: Product[];
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedCheckout: (zone: DeliveryZone) => void;
  onContinueShopping: () => void;
  onShowToast: (msg: string) => void;
}

interface VoucherOption {
  code: string;
  title: string;
  desc: string;
  discountAmount: number;
  freeDelivery: boolean;
  minOrder: number;
}

const VOUCHERS: VoucherOption[] = [
  {
    code: 'PURATON200',
    title: '৳ ২০০ ছাড়',
    desc: 'ন্যূনতম ৳ ২,০০০ টাকার অর্ডারে প্রযোজ্য',
    discountAmount: 200,
    freeDelivery: false,
    minOrder: 2000,
  },
  {
    code: 'FREESHIP',
    title: 'ফ্রি ডেলিভারি',
    desc: 'সারা বাংলাদেশে যেকোনো পণ্যের ডেলিভারি ফ্রি',
    discountAmount: 0,
    freeDelivery: true,
    minOrder: 0,
  },
];

function EmptyCartIllustration() {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      className="w-[152px] h-[118px] sm:w-[172px] sm:h-[134px] mx-auto"
      aria-hidden="true"
    >
      {/* Soft warm base shadow */}
      <ellipse cx="90" cy="118" rx="48" ry="8" fill="#FFF0E6" />
      {/* Tiny sparkle accents */}
      <circle cx="48" cy="36" r="4" stroke="#FDBA8C" strokeWidth="2.5" />
      <path d="M126 24V34M121 29H131" stroke="#FDBA8C" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M138 78V86M134 82H142" stroke="#FDE0C8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="84" r="3" fill="#FDE0C8" />

      {/* Back peach bag inside cart */}
      <path d="M74 34C74 26 88 26 88 34" stroke="#FDBA8C" strokeWidth="3" strokeLinecap="round" />
      <rect x="64" y="34" width="38" height="36" rx="4" fill="#FDE0C8" stroke="#FB923C" strokeWidth="2.2" />

      {/* Second white/peach bag */}
      <path d="M98 30C98 20 118 20 118 30" stroke="#FDBA8C" strokeWidth="3" strokeLinecap="round" />
      <rect x="86" y="32" width="44" height="44" rx="4" fill="#FFF5EE" stroke="#FB923C" strokeWidth="2.2" />

      {/* Vibrant orange shopping bag in front */}
      <path d="M84 52C84 43 99 43 99 52" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M76 52H106L110 92H72L76 52Z" fill="#FF6600" />
      <rect x="84" y="64" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.95" transform="rotate(-12 91 71)" />
      <circle cx="91" cy="71" r="2.8" fill="#FF6600" />

      {/* Cart handle & wire basket */}
      <path
        d="M36 44H50L64 98H126L142 54H54"
        stroke="#F97316"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Grid lines on basket */}
      <path d="M58 68H137" stroke="#FB923C" strokeWidth="2" />
      <path d="M61 83H131" stroke="#FB923C" strokeWidth="2" />
      <path d="M76 54L80 98" stroke="#FB923C" strokeWidth="1.8" />
      <path d="M95 54V98" stroke="#FB923C" strokeWidth="1.8" />
      <path d="M114 54L110 98" stroke="#FB923C" strokeWidth="1.8" />
      {/* Base rail */}
      <path d="M64 98L60 107H126" stroke="#F97316" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Wheels */}
      <circle cx="72" cy="113" r="6.5" fill="#FFFFFF" stroke="#F97316" strokeWidth="2.8" />
      <circle cx="114" cy="113" r="6.5" fill="#FFFFFF" stroke="#F97316" strokeWidth="2.8" />
    </svg>
  );
}

export function CartPage({
  cart,
  products,
  onOpenProduct,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
  onContinueShopping,
  onShowToast,
}: CartPageProps) {
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('dhaka');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => cart.map((c) => c.productId));
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherOption | null>(null);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);

  // Sync newly added items as selected
  const activeSelectedIds = useMemo(() => {
    const cartIds = new Set(cart.map((c) => c.productId));
    const kept = selectedIds.filter((id) => cartIds.has(id));
    if (kept.length === 0 && cart.length > 0) return cart.map((c) => c.productId);
    return kept;
  }, [cart, selectedIds]);

  const totals = useMemo(
    () => calculateCartTotals(cart, products, deliveryZone),
    [cart, products, deliveryZone],
  );

  const effectiveDeliveryFee = appliedVoucher?.freeDelivery ? 0 : totals.deliveryFee;
  const voucherDiscount =
    appliedVoucher && totals.subtotal >= appliedVoucher.minOrder
      ? appliedVoucher.discountAmount
      : 0;
  const finalTotal = Math.max(0, totals.subtotal + effectiveDeliveryFee - voucherDiscount);

  // Prioritize real product photos in the recommended grid just like screenshot
  const recommendedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      const aHasPhoto = a.image ? 1 : 0;
      const bHasPhoto = b.image ? 1 : 0;
      if (aHasPhoto !== bHasPhoto) return bHasPhoto - aHasPhoto;
      return b.createdAt - a.createdAt;
    });
    return sorted.slice(0, 4);
  }, [products]);

  const toggleSelect = (productId: string) => {
    setSelectedIds((prev) => {
      const current = activeSelectedIds;
      if (current.includes(productId)) {
        return current.filter((id) => id !== productId);
      }
      return [...current, productId];
    });
    void selectedIds;
  };

  const handleApplyVoucher = (voucher: VoucherOption) => {
    setAppliedVoucher(voucher);
    setIsVoucherModalOpen(false);
    onShowToast(`ভাউচার "${voucher.code}" সফলভাবে প্রয়োগ হয়েছে!`);
  };

  const isEmpty = totals.lines.length === 0;

  return (
    <div className="w-full max-w-[1000px] mx-auto pb-28">
      {/* Crisp White Header Bar matching screenshot */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100 px-3.5 sm:px-5 py-3 flex items-center gap-3">
        <h1 className="text-[20px] sm:text-[23px] font-bold text-[#142014] whitespace-nowrap shrink-0">
          আমার কার্ট
          {!isEmpty && (
            <span className="ml-1 text-[16px] text-gray-500 font-semibold tabular-nums">
              ({toBengaliDigits(totals.itemCount)})
            </span>
          )}
        </h1>

        <button
          type="button"
          onClick={() => setIsVoucherModalOpen(true)}
          className="flex-1 min-w-0 bg-[#f4f5f6] hover:bg-[#eceeef] rounded-lg px-3 py-2 flex items-center justify-between gap-2 transition cursor-pointer"
        >
          <span className="text-[13px] sm:text-sm font-medium text-gray-600 truncate">
            {appliedVoucher ? `ভাউচার: ${appliedVoucher.code}` : 'আমার ভাউচার'}
          </span>
          <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
        </button>
      </header>

      {/* Top Cart Section: Empty State OR Itemized Cart */}
      {isEmpty ? (
        <section
          aria-label="খালি কার্ট"
          className="bg-white py-9 sm:py-12 px-4 text-center space-y-3 border-b border-gray-100"
        >
          <EmptyCartIllustration />
          <p className="text-[15.5px] sm:text-[17px] font-medium text-gray-500">
            এই কার্টে কোন আইটেম নেই
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onContinueShopping}
              className="px-7 py-2.5 rounded-full border-[1.6px] border-[#ff6600] text-[#ff6600] hover:bg-[#fff3eb] active:scale-95 text-[15px] sm:text-base font-bold transition cursor-pointer"
            >
              কেনাকাটা চালিয়ে যান
            </button>
          </div>
        </section>
      ) : (
        <section aria-label="কার্টের পণ্যসমূহ" className="px-3 sm:px-4 pt-3 space-y-3">
          {/* Cart Item Cards */}
          <div className="space-y-2.5">
            {totals.lines.map(({ product, quantity, lineTotal }) => {
              const isChecked = activeSelectedIds.includes(product.id);
              const discount = calculateDiscount(product.originalPrice, product.price);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-gray-200 p-3 sm:p-3.5 flex items-start gap-2.5 sm:gap-3 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                >
                  <button
                    type="button"
                    onClick={() => toggleSelect(product.id)}
                    aria-label={`${product.title} নির্বাচন করুন`}
                    aria-pressed={isChecked}
                    className={`mt-7 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition ${
                      isChecked
                        ? 'bg-[#ff6600] border-[#ff6600] text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 shrink-0 cursor-pointer"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ProductFallbackGraphic
                        variant={product.fallbackVariant}
                        title={product.title}
                      />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left min-w-0 cursor-pointer"
                      >
                        <h2 className="text-[14.5px] sm:text-[16px] font-bold text-[#142014] truncate">
                          {product.title}
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {product.sellerName} · {product.conditionLabelBn}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`${product.title} সরান`}
                        className="p-1.5 text-gray-400 hover:text-[#ec1c24] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="tabular-nums">
                        <div className="text-[16px] sm:text-[18px] font-bold text-[#f24923] leading-none">
                          {formatTaka(lineTotal)}
                        </div>
                        {discount.amount > 0 && (
                          <div className="text-[11px] text-gray-400 line-through mt-1">
                            {formatTaka(product.originalPrice * quantity)}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`${product.title} সংখ্যা কমান`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs sm:text-sm font-bold tabular-nums">
                          {toBengaliDigits(quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`${product.title} সংখ্যা বাড়ান`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery Zone & Summary Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryZone('dhaka')}
                className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition ${
                  deliveryZone === 'dhaka'
                    ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                    : 'border-gray-200 text-gray-700'
                }`}
              >
                <div>ঢাকার ভিতরে</div>
                <div className="tabular-nums mt-0.5">{formatTaka(DELIVERY_FEES.dhaka)}</div>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryZone('outside')}
                className={`p-2.5 rounded-xl border text-left text-xs font-bold cursor-pointer transition ${
                  deliveryZone === 'outside'
                    ? 'border-[#0b8000] bg-[#e6f6e2] text-[#096900]'
                    : 'border-gray-200 text-gray-700'
                }`}
              >
                <div>ঢাকার বাইরে</div>
                <div className="tabular-nums mt-0.5">{formatTaka(DELIVERY_FEES.outside)}</div>
              </button>
            </div>

            {appliedVoucher && (
              <div className="flex items-center justify-between bg-[#fff6ef] border border-[#ffd3b5] rounded-xl px-3 py-2 text-xs font-bold text-[#ea580c]">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  ভাউচার {appliedVoucher.code} প্রয়োগ হয়েছে
                </span>
                <button
                  type="button"
                  onClick={() => setAppliedVoucher(null)}
                  className="text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  সরান
                </button>
              </div>
            )}

            <div className="space-y-1.5 text-sm border-t border-gray-100 pt-2.5 tabular-nums">
              <div className="flex justify-between text-gray-600">
                <span>পণ্যের মূল্য</span>
                <span className="font-semibold text-gray-900">{formatTaka(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>ডেলিভারি চার্জ</span>
                <span className="font-semibold text-[#0b8000]">
                  {effectiveDeliveryFee === 0 ? 'ফ্রি' : formatTaka(effectiveDeliveryFee)}
                </span>
              </div>
              {voucherDiscount > 0 && (
                <div className="flex justify-between text-[#ff6600]">
                  <span>ভাউচার ছাড়</span>
                  <span className="font-bold">− {formatTaka(voucherDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="font-bold text-gray-900">সর্বমোট বিল</span>
                <span className="text-[20px] font-bold text-[#f24923]">
                  {formatTaka(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onProceedCheckout(deliveryZone)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff6600] to-[#ff8524] hover:brightness-105 text-white font-bold text-base shadow-sm cursor-pointer transition"
            >
              চেকআউট করুন ({toBengaliDigits(totals.itemCount)})
            </button>
          </div>
        </section>
      )}

      {/* Recommended Products Grid matching screenshot's Daraz cards */}
      <section aria-label="আপনার জন্য নির্বাচিত পণ্য" className="px-3 sm:px-4 pt-4">
        <div
          data-testid="cart-recommended-grid"
          className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5"
        >
          {recommendedProducts.map((product, idx) => {
            const discount = calculateDiscount(product.originalPrice, product.price);
            const rating = product.rating ?? 4.7;
            const reviewNum = product.reviewCount ?? '৬ রিভিউ';
            const soldLabel = product.soldLabel ?? '১২২ বিক্রি হয়েছে';
            return (
              <article
                key={product.id}
                className="bg-white rounded-xl border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col hover:border-[#ff6600]/40 transition"
              >
                {/* Product Thumbnail */}
                <button
                  type="button"
                  onClick={() => onOpenProduct(product)}
                  className="relative aspect-square bg-[#f7f8f7] overflow-hidden cursor-pointer group w-full"
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <ProductFallbackGraphic
                      variant={product.fallbackVariant}
                      title={product.title}
                    />
                  )}

                  {/* Bottom-left teal Free Delivery ribbon on alternating cards like screenshot */}
                  {idx % 2 === 0 && (
                    <span className="absolute bottom-2 left-0 bg-[#0d7c66] text-white text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-r-md flex items-center gap-1 shadow-xs">
                      <Truck className="w-3 h-3 shrink-0" />
                      ফ্রি ডেলিভারি
                    </span>
                  )}
                </button>

                {/* Card Body */}
                <div className="p-2.5 flex flex-col flex-1 justify-between gap-1.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full text-left flex items-center gap-1 cursor-pointer"
                    >
                      <span
                        className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded text-white shrink-0 leading-none ${
                          idx % 2 === 0 ? 'bg-[#5b21b6]' : 'bg-[#0b8000]'
                        }`}
                      >
                        {idx % 2 === 0 ? 'সেরা' : 'যাচাই'}
                      </span>
                      <span className="text-[13px] sm:text-[14px] font-bold text-[#142014] truncate">
                        {product.title}
                      </span>
                    </button>

                    <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[16px] sm:text-[17px] font-bold text-[#f24923]">
                        {formatTaka(product.price)}
                      </span>
                      {discount.percent > 0 && (
                        <span className="text-[11.5px] font-semibold text-[#f24923]">
                          -{toBengaliDigits(discount.percent)}%
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Rating + Circular Orange Cart Button */}
                  <div className="flex items-center justify-between gap-1 pt-0.5">
                    <div className="flex items-center gap-1 min-w-0 text-[10.5px] sm:text-[11.5px] text-gray-500">
                      <Star className="w-3.5 h-3.5 fill-[#f5b400] text-[#f5b400] shrink-0" />
                      <span className="font-semibold text-gray-700 tabular-nums">{rating}</span>
                      <span className="truncate hidden sm:inline">({reviewNum})</span>
                      <span className="text-gray-300">|</span>
                      <span className="truncate">{soldLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      aria-label={`${product.title} কার্টে যোগ করুন`}
                      className="w-8 h-8 rounded-full bg-[#ff6600] hover:bg-[#e55a00] active:scale-95 text-white flex items-center justify-center shrink-0 shadow-xs transition cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4 stroke-[2.3]" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Voucher Selection Modal */}
      {isVoucherModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setIsVoucherModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="আমার ভাউচার"
        >
          <div
            className="animate-modal-in bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#ff6600] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <Tag className="w-5 h-5" />
                <span>আমার ভাউচারসমূহ</span>
              </div>
              <button
                type="button"
                onClick={() => setIsVoucherModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2.5">
              {VOUCHERS.map((voucher) => {
                const isSelected = appliedVoucher?.code === voucher.code;
                return (
                  <div
                    key={voucher.code}
                    className={`p-3.5 rounded-xl border-2 border-dashed flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'border-[#0b8000] bg-[#f1faf0]'
                        : 'border-[#ff6600] bg-[#fff8f3]'
                    }`}
                  >
                    <div>
                      <div className="text-base font-bold text-[#142014]">{voucher.title}</div>
                      <div className="text-xs text-gray-600">
                        কোড: <strong>{voucher.code}</strong> · {voucher.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyVoucher(voucher)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer shrink-0 ${
                        isSelected ? 'bg-[#0b8000]' : 'bg-[#ff6600] hover:bg-[#e55a00]'
                      }`}
                    >
                      {isSelected ? 'প্রয়োগ হয়েছে' : 'ব্যবহার করুন'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
