import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CloudUpload, ImagePlus, X } from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type {
  CategoryId,
  ListingFormInput,
  ListingValidationErrors,
  Product,
  ProductCondition,
} from '../types/marketplace';
import { calculateDiscount, validateListingInput } from '../utils/marketplace';

interface SellModalProps {
  onClose: () => void;
  onCreateListing: (product: Product) => void;
}

const CONDITION_LABELS: Record<ProductCondition, string> = {
  Used: 'ব্যবহৃত',
  'Like New': 'প্রায় নতুন',
  Refurbished: 'পরীক্ষিত ও সচল',
};

const FALLBACK_BY_CATEGORY: Record<
  Exclude<CategoryId, 'all'>,
  Product['fallbackVariant']
> = {
  mobile: 'phone',
  laptop: 'laptop',
  cycle: 'cycle',
  furniture: 'furniture',
  electronics: 'fan',
  fashion: 'fashion',
  books: 'books',
  home: 'home',
};

export function SellModal({ onClose, onCreateListing }: SellModalProps) {
  const [form, setForm] = useState<ListingFormInput>({
    title: '',
    category: 'mobile',
    condition: 'Used',
    price: '',
    originalPrice: '',
    location: '',
    sellerName: '',
    sellerPhone: '',
    description: '',
  });
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<ListingValidationErrors>({});

  const liveDiscount = calculateDiscount(
    Number(form.originalPrice) || 0,
    Number(form.price) || 0,
  );

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateListingInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const price = Number(form.price);
    const originalPrice = form.originalPrice.trim() ? Number(form.originalPrice) : price;
    const newProduct: Product = {
      id: `user-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      condition: form.condition,
      conditionLabelBn: CONDITION_LABELS[form.condition],
      price,
      originalPrice,
      image: imagePreview || undefined,
      fallbackVariant: FALLBACK_BY_CATEGORY[form.category],
      location: form.location.trim(),
      sellerName: form.sellerName.trim(),
      sellerPhone: form.sellerPhone.replace(/[\s-]/g, ''),
      postedAt: 'এইমাত্র',
      description:
        form.description.trim() ||
        'ব্যবহৃত কিন্তু ভালো অবস্থায় আছে। বিস্তারিত জানতে বিক্রেতার সাথে যোগাযোগ করুন।',
      isUserListing: true,
      createdAt: Date.now(),
    };

    onCreateListing(newProduct);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sell-modal-title"
    >
      <div
        className="animate-modal-in bg-white w-full max-w-xl max-h-[92vh] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Green Header */}
        <div className="bg-gradient-to-r from-[#0a7a00] to-[#169e08] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CloudUpload className="w-6 h-6" />
            <div>
              <h2 id="sell-modal-title" className="text-xl font-bold leading-tight">
                পণ্য আপলোড করুন
              </h2>
              <p className="text-xs text-white/90">মাত্র কয়েক মিনিটে বিনামূল্যে বিজ্ঞাপন দিন</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto flex-1 p-5 space-y-4">
          {/* Image Picker */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1.5">
              পণ্যের ছবি (ঐচ্ছিক)
            </label>
            <label className="flex items-center gap-4 p-3 rounded-xl border-2 border-dashed border-gray-300 hover:border-[#0b8000] bg-gray-50 cursor-pointer transition">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="আপলোড করা পণ্যের প্রিভিউ"
                  className="w-16 h-16 rounded-lg object-cover border border-gray-200 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-[#e6f6e2] text-[#0b8000] flex items-center justify-center shrink-0">
                  <ImagePlus className="w-7 h-7" />
                </div>
              )}
              <div className="text-sm text-gray-700">
                <div className="font-semibold text-[#0b8000]">
                  {imagePreview ? 'অন্য ছবি নির্বাচন করুন' : 'ডিভাইস থেকে ছবি আপলোড করুন'}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">JPG, PNG বা WEBP ছবি</div>
              </div>
              <input type="file" accept="image/*" onChange={handleImageFile} className="sr-only" />
            </label>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="sell-title" className="block text-sm font-bold text-gray-800 mb-1">
              পণ্যের নাম *
            </label>
            <input
              id="sell-title"
              type="text"
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setErrors({ ...errors, title: undefined });
              }}
              placeholder="যেমন: Redmi Note 11 Pro, কাঠের আলমারি..."
              className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] ${
                errors.title
                  ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                  : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.title}</p>
            )}
          </div>

          {/* Category + Condition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sell-category" className="block text-sm font-bold text-gray-800 mb-1">
                ক্যাটাগরি
              </label>
              <select
                id="sell-category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as Exclude<CategoryId, 'all'> })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white outline-none focus:border-[#0b8000] text-[15px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sell-condition"
                className="block text-sm font-bold text-gray-800 mb-1"
              >
                পণ্যের অবস্থা
              </label>
              <select
                id="sell-condition"
                value={form.condition}
                onChange={(e) =>
                  setForm({ ...form, condition: e.target.value as ProductCondition })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 bg-white outline-none focus:border-[#0b8000] text-[15px]"
              >
                <option value="Used">ব্যবহৃত (Used)</option>
                <option value="Like New">প্রায় নতুন (Like New)</option>
                <option value="Refurbished">পরীক্ষিত ও সচল (Refurbished)</option>
              </select>
            </div>
          </div>

          {/* Price + Original Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sell-price" className="block text-sm font-bold text-gray-800 mb-1">
                বিক্রয়মূল্য (৳) *
              </label>
              <input
                id="sell-price"
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => {
                  setForm({ ...form, price: e.target.value });
                  setErrors({ ...errors, price: undefined });
                }}
                placeholder="যেমন: 8500"
                className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] tabular-nums ${
                  errors.price
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.price && (
                <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.price}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="sell-original-price"
                className="block text-sm font-bold text-gray-800 mb-1"
              >
                আগের/নতুন দাম (৳)
              </label>
              <input
                id="sell-original-price"
                type="number"
                min="1"
                value={form.originalPrice}
                onChange={(e) => {
                  setForm({ ...form, originalPrice: e.target.value });
                  setErrors({ ...errors, originalPrice: undefined });
                }}
                placeholder="যেমন: 10000"
                className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] tabular-nums ${
                  errors.originalPrice
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.originalPrice ? (
                <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.originalPrice}</p>
              ) : (
                liveDiscount.amount > 0 && (
                  <p className="mt-1 text-xs font-bold text-[#0b8000] tabular-nums">
                    ব্যাজ প্রিভিউ: {liveDiscount.label}
                  </p>
                )
              )}
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="sell-location" className="block text-sm font-bold text-gray-800 mb-1">
              এলাকা / শহর *
            </label>
            <input
              id="sell-location"
              type="text"
              value={form.location}
              onChange={(e) => {
                setForm({ ...form, location: e.target.value });
                setErrors({ ...errors, location: undefined });
              }}
              placeholder="যেমন: মিরপুর, ঢাকা"
              className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] ${
                errors.location
                  ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                  : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
              }`}
            />
            {errors.location && (
              <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.location}</p>
            )}
          </div>

          {/* Seller Name + Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sell-name" className="block text-sm font-bold text-gray-800 mb-1">
                বিক্রেতার নাম *
              </label>
              <input
                id="sell-name"
                type="text"
                value={form.sellerName}
                onChange={(e) => {
                  setForm({ ...form, sellerName: e.target.value });
                  setErrors({ ...errors, sellerName: undefined });
                }}
                placeholder="আপনার নাম"
                className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] ${
                  errors.sellerName
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.sellerName && (
                <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.sellerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="sell-phone" className="block text-sm font-bold text-gray-800 mb-1">
                মোবাইল নম্বর *
              </label>
              <input
                id="sell-phone"
                type="tel"
                value={form.sellerPhone}
                onChange={(e) => {
                  setForm({ ...form, sellerPhone: e.target.value });
                  setErrors({ ...errors, sellerPhone: undefined });
                }}
                placeholder="01712345678"
                className={`w-full px-3.5 py-2.5 rounded-xl border outline-none text-[15px] tabular-nums ${
                  errors.sellerPhone
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.sellerPhone && (
                <p className="mt-1 text-xs font-medium text-[#ec1c24]">{errors.sellerPhone}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="sell-desc" className="block text-sm font-bold text-gray-800 mb-1">
              বিস্তারিত বিবরণ
            </label>
            <textarea
              id="sell-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="পণ্যটি কতদিন ব্যবহৃত, কী কী সাথে থাকছে লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 outline-none focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15 text-[15px] resize-none"
            />
          </div>
          </div>

          {/* Pinned Submit Footer */}
          <div className="px-5 py-3.5 border-t border-gray-200 bg-gray-50 flex gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#0a7a00] to-[#16a008] hover:brightness-105 text-white font-bold shadow-sm cursor-pointer"
            >
              বিজ্ঞাপন প্রকাশ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
