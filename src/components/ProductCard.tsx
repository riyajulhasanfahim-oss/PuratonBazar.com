import { memo, useState } from 'react';
import { Check, Heart, ShoppingCart, Zap } from 'lucide-react';
import type { Product } from '../types/marketplace';
import { calculateDiscount, formatTaka, toBengaliDigits } from '../utils/marketplace';
import { ProductFallbackGraphic } from './CategoryIcons';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  inCartQty: number;
  onOpenDetail: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted,
  inCartQty,
  onOpenDetail,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const discount = calculateDiscount(product.originalPrice, product.price);

  return (
    <article className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-md hover:-translate-y-0.5 transition-[transform,box-shadow] duration-150 flex flex-col h-full">
      {/* Top Image Frame */}
      <div className="relative aspect-[4/3] sm:aspect-square bg-gray-50 overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`${product.title} এর বিস্তারিত দেখুন`}
          className="w-full h-full block cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0b8000]"
        >
          {product.image && !imgFailed ? (
            <img
              src={product.image}
              alt={product.title}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200"
            />
          ) : (
            <ProductFallbackGraphic variant={product.fallbackVariant} title={product.title} />
          )}
        </button>

        {/* Top-left Green Discount Ribbon matching screenshot */}
        {discount.amount > 0 && (
          <div className="absolute top-0 left-0 bg-[#109405] text-white text-[11.5px] sm:text-[13px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-br-lg shadow-xs pointer-events-none tabular-nums">
            {discount.label}
          </div>
        )}

        {/* Top-right Wishlist Heart Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `${product.title} পছন্দের তালিকা থেকে সরান`
              : `${product.title} পছন্দের তালিকায় রাখুন`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer shadow-xs ${
            isWishlisted
              ? 'bg-[#ec1c24] text-white'
              : 'bg-white/90 text-gray-600 hover:text-[#ec1c24] hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Product Body */}
      <div className="p-2 sm:p-3 flex flex-col flex-1">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#0b8000] rounded"
        >
          <h3 className="text-[14.5px] sm:text-[16px] font-bold text-[#111811] group-hover:text-[#0b8000] transition-colors leading-snug line-clamp-1">
            {product.title}
          </h3>
          <p className="text-[12.5px] sm:text-[13.5px] text-[#1f291f] font-medium leading-tight mt-0.5">
            ({product.condition})
          </p>
        </button>

        {/* Price Row */}
        <div className="mt-1.5 sm:mt-2 flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 tabular-nums">
          <span className="text-[16px] sm:text-[19px] font-bold text-[#0b8000] leading-none">
            {formatTaka(product.price)}
          </span>
          {discount.amount > 0 && (
            <span className="text-[11.5px] sm:text-[12.5px] text-gray-500 line-through font-medium">
              {formatTaka(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Compact Side-by-Side Cart & Buy Now Buttons */}
        <div className="mt-auto pt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            aria-label={`${product.title} কার্টে নিন`}
            className={`min-h-[34px] sm:min-h-[36px] px-1.5 py-1 rounded-lg border-[1.5px] flex items-center justify-center gap-1 text-[11.5px] sm:text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap ${
              inCartQty > 0
                ? 'bg-[#e6f6e2] border-[#0b8000] text-[#096900] hover:bg-[#d7f1d1]'
                : 'bg-white border-[#109405] text-[#0b8000] hover:bg-[#e6f6e2]'
            }`}
          >
            {inCartQty > 0 ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.6] shrink-0" />
                <span>কার্ট ({toBengaliDigits(inCartQty)})</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
                <span>কার্ট</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onBuyNow(product)}
            aria-label={`${product.title} বাই নাও`}
            className="min-h-[34px] sm:min-h-[36px] px-1.5 py-1 rounded-lg bg-gradient-to-r from-[#ff6200] to-[#ff801a] hover:brightness-105 active:scale-[0.98] text-white flex items-center justify-center gap-1 text-[11.5px] sm:text-[12.5px] font-bold transition cursor-pointer whitespace-nowrap shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 fill-white stroke-white shrink-0" />
            <span>বাই নাও</span>
          </button>
        </div>
      </div>
    </article>
  );
});
