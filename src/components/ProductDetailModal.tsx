import { useState } from 'react';
import {
  Check,
  Clock,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type { Product } from '../types/marketplace';
import { calculateDiscount, formatTaka, toBengaliDigits } from '../utils/marketplace';
import { ProductFallbackGraphic } from './CategoryIcons';

interface ProductDetailModalProps {
  product: Product;
  isWishlisted: boolean;
  inCartQty: number;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onDeleteUserListing?: (productId: string) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  inCartQty,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onDeleteUserListing,
}: ProductDetailModalProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const discount = calculateDiscount(product.originalPrice, product.price);
  const categoryName = CATEGORIES.find((c) => c.id === product.category)?.label ?? product.category;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
    >
      <div
        className="animate-modal-in bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-gray-200 bg-gray-50/70">
          <div className="text-sm font-semibold text-gray-600 flex items-center gap-2">
            <span>{categoryName}</span>
            <span aria-hidden="true">·</span>
            <span>{product.conditionLabelBn} ({product.condition})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Left Image */}
          <div className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
            {product.image && !imgFailed ? (
              <img
                src={product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <ProductFallbackGraphic variant={product.fallbackVariant} title={product.title} />
            )}
            {discount.amount > 0 && (
              <div className="absolute top-3 left-3 bg-[#109405] text-white text-sm font-bold px-3 py-1 rounded-lg shadow-sm tabular-nums">
                {discount.label} ({toBengaliDigits(discount.percent)}%)
              </div>
            )}
          </div>

          {/* Right Info */}
          <div className="flex flex-col">
            <h2
              id="product-detail-title"
              className="text-2xl sm:text-[26px] font-bold text-[#142014] leading-tight"
            >
              {product.title}
            </h2>

            <div className="mt-2 flex items-center gap-3 text-xs sm:text-sm text-gray-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-[#0b8000]" />
                {product.location}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-4 h-4 text-gray-400" />
                {product.postedAt}
              </span>
            </div>

            {/* Price */}
            <div className="mt-4 p-3.5 rounded-xl bg-[#e6f6e2]/70 border border-[#cde9c6] flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#0b8000]">
                {formatTaka(product.price)}
              </span>
              {discount.amount > 0 && (
                <span className="text-base text-gray-500 line-through">
                  {formatTaka(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <div className="mt-4">
              <h3 className="text-sm font-bold text-gray-800 mb-1">পণ্যের বিবরণ</h3>
              <p className="text-[15px] text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            {/* Seller Card */}
            <div className="mt-4 p-3 rounded-xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#0b8000]/10 text-[#0b8000] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-gray-900 truncate">
                    {product.sellerName}
                  </div>
                  <div className="text-xs text-[#0b8000] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    বিশ্বাসযোগ্য বিক্রেতা
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhone((v) => !v)}
                className="px-3 py-1.5 rounded-lg border border-[#0b8000] text-[#0b8000] text-xs font-bold hover:bg-[#e6f6e2] transition flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                {showPhone ? product.sellerPhone : 'নম্বর দেখুন'}
              </button>
            </div>

            {/* Action buttons */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="flex-1 min-w-[140px] min-h-[44px] px-4 rounded-xl border-2 border-[#0b8000] text-[#0b8000] font-bold hover:bg-[#e6f6e2] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {inCartQty > 0 ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>কার্টে আছে ({toBengaliDigits(inCartQty)})</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    <span>কার্টে নিন</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product)}
                className="flex-1 min-w-[140px] min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#ff821a] hover:brightness-105 text-white font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>এখনই কিনুন</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="পছন্দের তালিকায় রাখুন"
                className={`w-11 h-11 rounded-xl border flex items-center justify-center transition cursor-pointer shrink-0 ${
                  isWishlisted
                    ? 'bg-[#ec1c24] border-[#ec1c24] text-white'
                    : 'border-gray-300 text-gray-700 hover:border-[#ec1c24] hover:text-[#ec1c24]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            </div>

            {product.isUserListing && onDeleteUserListing && (
              <button
                type="button"
                onClick={() => onDeleteUserListing(product.id)}
                className="mt-3 text-xs font-semibold text-[#ec1c24] hover:underline flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                আমার এই বিজ্ঞাপনটি মুছে ফেলুন
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
