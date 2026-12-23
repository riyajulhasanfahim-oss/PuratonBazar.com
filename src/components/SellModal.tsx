import { useState, type FormEvent } from 'react';
import {
  CloudUpload,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Store,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type {
  CategoryId,
  ListingFormInput,
  ListingValidationErrors,
  Product,
  ProductCondition,
  StoreRecord,
} from '../types/marketplace';
import {
  calculateDiscount,
  canUploadToStore,
  createStoreId,
  isValidImageUrl,
  toBengaliDigits,
  validateListingInput,
} from '../utils/marketplace';

interface SellModalProps {
  initialStoreName?: string;
  lockStoreName?: boolean;
  stores?: StoreRecord[];
  currentMemberId?: string;
  allProducts?: Product[];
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

const POSTIMAGES_URL = 'https://postimages.org/bn/';

export function SellModal({
  initialStoreName = '',
  lockStoreName = false,
  stores = [],
  currentMemberId = '',
  allProducts = [],
  onClose,
  onCreateListing,
}: SellModalProps) {
  const [form, setForm] = useState<ListingFormInput>({
    title: '',
    category: 'mobile',
    condition: 'Used',
    price: '',
    originalPrice: '',
    location: '',
    sellerName: '',
    storeName: initialStoreName,
    sellerPhone: '',
    description: '',
  });
  const [imageUrls, setImageUrls] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [brokenPreviews, setBrokenPreviews] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<ListingValidationErrors>({});
  const [imageError, setImageError] = useState<string>('');

  const liveDiscount = calculateDiscount(
    Number(form.originalPrice) || 0,
    Number(form.price) || 0,
  );

  const validImagesCount = imageUrls.filter((u) => isValidImageUrl(u)).length;

  const updateImageUrl = (index: number, value: string) => {
    setImageUrls((prev) => {
      const next: [string, string, string, string] = [...prev];
      next[index] = value;
      return next;
    });
    setBrokenPreviews((prev) => ({ ...prev, [index]: false }));
    setImageError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateListingInput(form);
    const trimmedStore = (form.storeName ?? '').trim();

    if (trimmedStore.length < 2) {
      validationErrors.storeName = 'কমপক্ষে ২ অক্ষরের স্টোরের নাম লিখুন।';
    } else if (
      currentMemberId &&
      !canUploadToStore(trimmedStore, stores, currentMemberId, allProducts)
    ) {
      validationErrors.storeName =
        'এই স্টোরটি অন্য বিক্রেতার। শুধু স্টোরের মালিকই এতে পণ্য আপলোড করতে পারবেন।';
    }

    const trimmedUrls = imageUrls.map((u) => u.trim()).filter(Boolean);
    const invalidUrlExists = trimmedUrls.some((u) => !isValidImageUrl(u));
    if (invalidUrlExists) {
      setImageError('সঠিক ডাইরেক্ট ইমেজ লিঙ্ক দিন (http:// বা https:// দিয়ে শুরু)।');
    }

    if (Object.keys(validationErrors).length > 0 || invalidUrlExists) {
      setErrors(validationErrors);
      return;
    }

    const validUrls = trimmedUrls.filter((u) => isValidImageUrl(u));
    const price = Number(form.price);
    const originalPrice = form.originalPrice.trim() ? Number(form.originalPrice) : price;
    const storeId = createStoreId(trimmedStore);

    const newProduct: Product = {
      id: `user-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      condition: form.condition,
      conditionLabelBn: CONDITION_LABELS[form.condition],
      price,
      originalPrice,
      image: validUrls[0] || undefined,
      images: validUrls.length > 0 ? validUrls : undefined,
      fallbackVariant: FALLBACK_BY_CATEGORY[form.category],
      location: form.location.trim(),
      sellerName: form.sellerName.trim(),
      storeName: trimmedStore,
      storeId,
      sellerPhone: form.sellerPhone.replace(/[\s-]/g, ''),
      sellerVerified: true,
      rating: 4.8,
      reviewCount: 'নতুন স্টোর',
      soldLabel: 'নতুন বিক্রেতা',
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
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sell-modal-title"
    >
      <div
        className="animate-modal-in bg-white w-full sm:max-w-md max-h-[88dvh] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Green Header */}
        <div className="bg-gradient-to-r from-[#0a7a00] to-[#159b07] text-white px-4 py-2.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <CloudUpload className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <h2 id="sell-modal-title" className="text-[16px] font-bold leading-tight truncate">
                পণ্য আপলোড ও স্টোর তৈরি
              </h2>
              <p className="text-[11px] text-white/90 truncate">
                তথ্য দিলেই আপনার দারাজের মতো স্টোর তৈরি হবে
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Compact Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0">
          <div className="overflow-y-auto flex-1 px-3.5 py-3 space-y-2.5 touch-scroll">
            {/* Store Name (highlighted) */}
            <div className="bg-[#f3fbf1] border border-[#cdebc6] rounded-xl p-2.5">
              <label
                htmlFor="sell-store-name"
                className="flex items-center justify-between gap-2 text-[12px] font-bold text-[#096900] mb-1"
              >
                <span className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5" />
                  <span>দোকান / স্টোরের নাম *</span>
                </span>
                {lockStoreName && (
                  <span className="text-[10px] font-bold bg-[#0b8000] text-white px-2 py-0.5 rounded-full">
                    আপনার স্টোর
                  </span>
                )}
              </label>
              <input
                id="sell-store-name"
                type="text"
                readOnly={lockStoreName}
                value={form.storeName ?? ''}
                onChange={(e) => {
                  if (lockStoreName) return;
                  setForm({ ...form, storeName: e.target.value });
                  setErrors({ ...errors, storeName: undefined });
                }}
                placeholder="যেমন: রহিম গ্যাজেটস, ঢাকা ফার্নিচার মার্ট"
                className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] ${
                  lockStoreName
                    ? 'bg-[#e9f5e6] border-[#9ad490] text-[#095900] font-semibold cursor-default'
                    : errors.storeName
                      ? 'bg-white border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                      : 'bg-white border-[#9ad490] focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.storeName ? (
                <p className="mt-1 text-[11px] font-medium text-[#ec1c24]">{errors.storeName}</p>
              ) : (
                <p className="mt-1 text-[10.5px] text-[#286320]">
                  {lockStoreName
                    ? 'শুধু স্টোরের মালিক হিসেবে আপনিই এই স্টোরে পণ্য যোগ করতে পারবেন।'
                    : 'আপলোডে ক্লিক করলেই এই নামে আপনার স্টোর তৈরি হয়ে যাবে।'}
                </p>
              )}
            </div>

            {/* Postimages Upload Link + 4 Direct Image Link Inputs */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-gray-800 flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5 text-[#0b8000]" />
                    <span>পণ্যের ছবি (সর্বোচ্চ ৪টি লিঙ্ক)</span>
                  </div>
                  <p className="text-[10.5px] text-gray-500 leading-tight mt-0.5">
                    ছবি আপলোড করে Direct Link কপি করে নিচে বসান
                  </p>
                </div>

                <a
                  href={POSTIMAGES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="postimages-upload-link"
                  className="px-2.5 py-1.5 rounded-lg bg-[#ff6600] hover:bg-[#e85d00] text-white text-[11.5px] font-bold flex items-center gap-1 shrink-0 shadow-xs transition whitespace-nowrap"
                >
                  <span>ছবি আপলোড</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="space-y-1.5">
                {imageUrls.map((url, idx) => {
                  const trimmed = url.trim();
                  const showPreview = isValidImageUrl(trimmed) && !brokenPreviews[idx];
                  return (
                    <div key={idx} className="flex items-center gap-1.5">
                      <div className="w-8 h-8 rounded-lg border border-gray-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                        {showPreview ? (
                          <img
                            src={trimmed}
                            alt={`ছবি ${idx + 1} প্রিভিউ`}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenPreviews((prev) => ({ ...prev, [idx]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        )}
                      </div>

                      <div className="relative flex-1 min-w-0">
                        <input
                          id={`sell-img-url-${idx + 1}`}
                          type="url"
                          value={url}
                          onChange={(e) => updateImageUrl(idx, e.target.value)}
                          placeholder={
                            idx === 0
                              ? 'ছবি ১ (মূল) ডাইরেক্ট লিঙ্ক বসান...'
                              : `ছবি ${toBengaliDigits(idx + 1)} ডাইরেক্ট লিঙ্ক (ঐচ্ছিক)`
                          }
                          aria-label={`ছবি ${idx + 1} ডাইরেক্ট লিঙ্ক`}
                          className="w-full pl-2.5 pr-7 py-1.5 rounded-lg border border-gray-300 bg-white outline-none focus:border-[#0b8000] text-[12px] text-gray-800 placeholder:text-gray-400"
                        />
                        {url && (
                          <button
                            type="button"
                            onClick={() => updateImageUrl(idx, '')}
                            aria-label={`ছবি ${idx + 1} মুছুন`}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[10.5px]">
                {imageError ? (
                  <span className="font-semibold text-[#ec1c24]">{imageError}</span>
                ) : (
                  <span className="text-gray-500">
                    {validImagesCount > 0
                      ? `${toBengaliDigits(validImagesCount)}টি ছবি যুক্ত হয়েছে`
                      : 'খালি রাখলে ডিফল্ট ছবি দেখাবে'}
                  </span>
                )}
                <span className="text-gray-400 tabular-nums">
                  {toBengaliDigits(validImagesCount)}/৪
                </span>
              </div>
            </div>

            {/* Product Title */}
            <div>
              <label htmlFor="sell-title" className="block text-[12px] font-bold text-gray-800 mb-0.5">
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
                placeholder="যেমন: Redmi Note 11 Pro, কাঠের আলমারি"
                className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] ${
                  errors.title
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.title && (
                <p className="mt-0.5 text-[11px] font-medium text-[#ec1c24]">{errors.title}</p>
              )}
            </div>

            {/* Category + Condition (2-col even on mobile) */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="sell-category"
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
                  ক্যাটাগরি
                </label>
                <select
                  id="sell-category"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as Exclude<CategoryId, 'all'> })
                  }
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-300 bg-white outline-none focus:border-[#0b8000] text-[12.5px]"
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
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
                  অবস্থা
                </label>
                <select
                  id="sell-condition"
                  value={form.condition}
                  onChange={(e) =>
                    setForm({ ...form, condition: e.target.value as ProductCondition })
                  }
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-300 bg-white outline-none focus:border-[#0b8000] text-[12.5px]"
                >
                  <option value="Used">ব্যবহৃত (Used)</option>
                  <option value="Like New">প্রায় নতুন</option>
                  <option value="Refurbished">পরীক্ষিত ও সচল</option>
                </select>
              </div>
            </div>

            {/* Price + Original Price (2-col) */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="sell-price"
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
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
                  placeholder="8500"
                  className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] tabular-nums ${
                    errors.price
                      ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                      : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                  }`}
                />
                {errors.price && (
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#ec1c24]">{errors.price}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sell-original-price"
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
                  আগের দাম (৳)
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
                  placeholder="10000"
                  className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] tabular-nums ${
                    errors.originalPrice
                      ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                      : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                  }`}
                />
                {errors.originalPrice ? (
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#ec1c24]">
                    {errors.originalPrice}
                  </p>
                ) : (
                  liveDiscount.amount > 0 && (
                    <p className="mt-0.5 text-[10.5px] font-bold text-[#0b8000] tabular-nums">
                      ছাড়: {liveDiscount.label}
                    </p>
                  )
                )}
              </div>
            </div>

            {/* Seller Name + Phone (2-col) */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="sell-name"
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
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
                  className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] ${
                    errors.sellerName
                      ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                      : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                  }`}
                />
                {errors.sellerName && (
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#ec1c24]">
                    {errors.sellerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sell-phone"
                  className="block text-[12px] font-bold text-gray-800 mb-0.5"
                >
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
                  className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] tabular-nums ${
                    errors.sellerPhone
                      ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                      : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                  }`}
                />
                {errors.sellerPhone && (
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#ec1c24]">
                    {errors.sellerPhone}
                  </p>
                )}
              </div>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="sell-location"
                className="block text-[12px] font-bold text-gray-800 mb-0.5"
              >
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
                className={`w-full px-2.5 py-1.5 rounded-lg border outline-none text-[13px] ${
                  errors.location
                    ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                    : 'border-gray-300 focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15'
                }`}
              />
              {errors.location && (
                <p className="mt-0.5 text-[10.5px] font-medium text-[#ec1c24]">{errors.location}</p>
              )}
            </div>

            {/* Compact Description */}
            <div>
              <label
                htmlFor="sell-desc"
                className="block text-[12px] font-bold text-gray-800 mb-0.5"
              >
                সংক্ষিপ্ত বিবরণ
              </label>
              <textarea
                id="sell-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="কতদিন ব্যবহৃত ও কী কী সাথে থাকছে..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 outline-none focus:border-[#0b8000] focus:ring-2 focus:ring-[#0b8000]/15 text-[12.5px] resize-none"
              />
            </div>
          </div>

          {/* Pinned Compact Submit Footer */}
          <div className="px-3.5 py-2.5 border-t border-gray-200 bg-gray-50 flex gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-[13px] font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              data-testid="submit-listing-btn"
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#0a7a00] to-[#16a008] hover:brightness-105 text-white text-[13.5px] font-bold shadow-sm cursor-pointer"
            >
              আপলোড ও স্টোর দেখুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
