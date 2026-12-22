import { ArrowLeft, Heart, LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type { CategoryId, Product } from '../types/marketplace';
import { toBengaliDigits } from '../utils/marketplace';
import { CategoryIcon } from './CategoryIcons';
import { ProductCard } from './ProductCard';

export function CategoriesView({
  products,
  onSelectCategory,
  onBackHome,
}: {
  products: Product[];
  onSelectCategory: (cat: CategoryId) => void;
  onBackHome: () => void;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-6 h-6 text-[#0b8000]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#142014]">সব ক্যাটাগরি</h2>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:border-[#0b8000] hover:text-[#0b8000] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          হোমে ফিরুন
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {CATEGORIES.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="bg-white rounded-2xl border border-gray-200 hover:border-[#0b8000] hover:shadow-md p-4 text-left transition flex flex-col gap-3 cursor-pointer"
            >
              <span
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: cat.bgColor }}
              >
                <CategoryIcon id={cat.id} className="w-9 h-9" />
              </span>
              <div>
                <div className="text-base font-bold text-gray-900">{cat.label}</div>
                <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{cat.description}</div>
                <div className="text-xs font-bold text-[#0b8000] mt-2 tabular-nums">
                  {toBengaliDigits(count)} টি পণ্য
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function WishlistView({
  products,
  wishlistIds,
  getCartQty,
  onOpenDetail,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onBackHome,
}: {
  products: Product[];
  wishlistIds: string[];
  getCartQty: (id: string) => number;
  onOpenDetail: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onToggleWishlist: (id: string) => void;
  onBackHome: () => void;
}) {
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-[#ec1c24] fill-[#ec1c24]" />
          <h2 className="text-xl sm:text-2xl font-bold text-[#142014]">
            পছন্দের তালিকা ({toBengaliDigits(saved.length)})
          </h2>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="px-3.5 py-1.5 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:border-[#0b8000] hover:text-[#0b8000] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          হোমে ফিরুন
        </button>
      </div>

      {saved.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-16 px-4 text-center space-y-3">
          <Heart className="w-12 h-12 mx-auto text-gray-300" />
          <h3 className="text-lg font-bold text-gray-800">পছন্দের তালিকায় কোনো পণ্য নেই</h3>
          <p className="text-sm text-gray-500">
            যেকোনো পণ্যের হার্ট আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-2 px-6 py-2.5 rounded-xl bg-[#0b8000] text-white text-sm font-bold cursor-pointer hover:bg-[#096900]"
          >
            পণ্য দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {saved.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              inCartQty={getCartQty(product.id)}
              onOpenDetail={onOpenDetail}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}
