import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  ChevronRight,
  Coins,
  CreditCard,
  ExternalLink,
  Gift,
  Headphones,
  Heart,
  HelpCircle,
  Link2,
  MapPin,
  MessageSquare,
  MessageSquareHeart,
  Package,
  PackagePlus,
  Percent,
  RotateCcw,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import type { OrderRecord, Product, StoreRecord, UserProfile } from '../types/marketplace';
import { formatTaka, isValidImageUrl, toBengaliDigits } from '../utils/marketplace';
import { ProductFallbackGraphic } from './CategoryIcons';

interface ProfileViewProps {
  profile: UserProfile;
  userListings: Product[];
  ownedStores: StoreRecord[];
  orders: OrderRecord[];
  wishlistCount: number;
  unreadMessages: number;
  recentlyViewedProducts: Product[];
  featuredProduct?: Product;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdateStoreLogo: (storeId: string, logoUrl: string) => void;
  onOpenStore: (storeName: string, storeId?: string) => void;
  onAddProductToStore: (storeName: string) => void;
  onBackHome: () => void;
  onOpenWishlist: () => void;
  onOpenMessages: () => void;
  onOpenSell: () => void;
  onOpenShop: (sortDiscount?: boolean) => void;
  onOpenProduct: (product: Product) => void;
  onDeleteListing: (id: string) => void;
  onShowToast: (msg: string) => void;
}

type ProfileModalType = 'none' | 'settings' | 'orders' | 'listings' | 'help' | 'pickup' | 'payment' | 'vouchers';

function PlayfulSmileAvatar({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Left wink eye */}
      <path
        d="M17 25L26 21L17 17"
        stroke="#2255CC"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right wink eye */}
      <path
        d="M47 25L38 21L47 17"
        stroke="#2255CC"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Happy curved smile */}
      <path
        d="M17 37C21 47 43 47 47 37"
        stroke="#2255CC"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Playful blush dots */}
      <circle cx="15" cy="33" r="3" fill="#FF7AA2" opacity="0.7" />
      <circle cx="49" cy="33" r="3" fill="#FF7AA2" opacity="0.7" />
    </svg>
  );
}

function EmptyBoxIllustration() {
  return (
    <svg viewBox="0 0 120 90" fill="none" className="w-[104px] h-[78px] sm:w-[122px] sm:h-[90px] shrink-0" aria-hidden="true">
      <ellipse cx="64" cy="78" rx="40" ry="7" fill="#FDE6D8" />
      {/* Back box flap */}
      <path d="M36 42L62 28L96 40L72 56L36 42Z" fill="#E8C39E" />
      {/* Soft bunny/cat peek */}
      <ellipse cx="66" cy="40" rx="16" ry="12" fill="#F7F8FA" stroke="#E2E8F0" strokeWidth="1.5" />
      <circle cx="77" cy="33" r="3.5" fill="#F472B6" opacity="0.6" />
      <path d="M54 34L48 22L59 29Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
      {/* Open box front */}
      <path d="M36 42L72 56V76L36 62V42Z" fill="#E2B488" />
      <path d="M72 56L96 40V60L72 76V56Z" fill="#C99666" />
      {/* Left front flap */}
      <path d="M36 42L24 52L60 66L72 56L36 42Z" fill="#F0CAA1" />
      {/* Right front flap */}
      <path d="M96 40L108 48L84 64L72 56L96 40Z" fill="#DCAC7C" />
      {/* Sparkle dots */}
      <circle cx="94" cy="18" r="3.2" fill="#EC4899" />
      <circle cx="105" cy="28" r="2.2" fill="#F59E0B" />
      <circle cx="30" cy="26" r="2.5" fill="#22C55E" />
    </svg>
  );
}

const AVATAR_PRESETS: Array<{ id: UserProfile['avatarPreset']; label: string; bg: string }> = [
  { id: 'smile', label: 'স্মাইলি', bg: 'bg-white' },
  { id: 'green', label: 'সবুজ', bg: 'bg-gradient-to-br from-[#d9f7d6] to-[#a7eab0]' },
  { id: 'amber', label: 'সোনালি', bg: 'bg-gradient-to-br from-[#fff2c7] to-[#ffd27f]' },
  { id: 'sky', label: 'নীল', bg: 'bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe]' },
];

export function ProfileView({
  profile,
  userListings,
  ownedStores,
  orders,
  wishlistCount,
  unreadMessages,
  recentlyViewedProducts,
  featuredProduct,
  onUpdateProfile,
  onUpdateStoreLogo,
  onOpenStore,
  onAddProductToStore,
  onBackHome,
  onOpenWishlist,
  onOpenMessages,
  onOpenSell,
  onOpenShop,
  onOpenProduct,
  onDeleteListing,
  onShowToast,
}: ProfileViewProps) {
  const [activeModal, setActiveModal] = useState<ProfileModalType>('none');
  const [formName, setFormName] = useState(profile.name);
  const [formPhone, setFormPhone] = useState(profile.phone);
  const [formEmail, setFormEmail] = useState(profile.email);
  const [formAddress, setFormAddress] = useState(profile.address);
  const [formPreset, setFormPreset] = useState<UserProfile['avatarPreset']>(profile.avatarPreset);
  const [logoDrafts, setLogoDrafts] = useState<Record<string, string>>({});
  const [logoErrors, setLogoErrors] = useState<Record<string, string>>({});
  const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const getLogoDraft = (store: StoreRecord) =>
    logoDrafts[store.id] !== undefined ? logoDrafts[store.id] : store.logoUrl ?? '';

  const handleSaveStoreLogo = (store: StoreRecord) => {
    const trimmed = getLogoDraft(store).trim();
    if (trimmed && !isValidImageUrl(trimmed)) {
      setLogoErrors((prev) => ({
        ...prev,
        [store.id]: 'সঠিক ডাইরেক্ট লিঙ্ক দিন (http:// বা https:// দিয়ে শুরু)।',
      }));
      return;
    }
    setLogoErrors((prev) => ({ ...prev, [store.id]: '' }));
    setBrokenLogos((prev) => ({ ...prev, [store.id]: false }));
    onUpdateStoreLogo(store.id, trimmed);
    onShowToast(
      trimmed
        ? `"${store.name}" এর লোগো সেভ হয়েছে!`
        : `"${store.name}" এর লোগো সরানো হয়েছে`,
    );
  };

  const openSettings = () => {
    setFormName(profile.name);
    setFormPhone(profile.phone);
    setFormEmail(profile.email);
    setFormAddress(profile.address);
    setFormPreset(profile.avatarPreset);
    setActiveModal('settings');
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim() || 'পুরাতন বাজার সদস্য';
    onUpdateProfile({
      name: trimmedName,
      phone: formPhone.trim(),
      email: formEmail.trim(),
      address: formAddress.trim(),
      avatarPreset: formPreset,
      emailUpdatesSubscribed: formEmail.trim().length > 0 ? true : profile.emailUpdatesSubscribed,
    });
    setActiveModal('none');
    onShowToast('প্রোফাইল তথ্য সফলভাবে আপডেট হয়েছে');
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      onShowToast('অনুগ্রহ করে ১.৫ এমবি এর ছোট ছবি নির্বাচন করুন');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ avatarDataUrl: reader.result });
        onShowToast('প্রোফাইল ছবি আপডেট হয়েছে!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReferralCopy = async () => {
    const code = `https://puratonbazar.bd/ref/${profile.memberId}`;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard may be blocked in some contexts
    }
    onUpdateProfile({ coins: profile.coins + 20 });
    onShowToast('রেফার লিংক কপি হয়েছে! বোনাস +২০ পয়েন্ট যুক্ত হয়েছে');
  };

  const latestOrder = orders[0];
  const presetBg = AVATAR_PRESETS.find((p) => p.id === profile.avatarPreset)?.bg ?? 'bg-white';

  const quickPerks = [
    {
      id: 'daily',
      label: 'ডেইলি ডিল',
      icon: Gift,
      gradient: 'from-[#22c55e] to-[#0b8000]',
      onClick: () => onOpenShop(true),
    },
    {
      id: 'delivery',
      label: 'ফ্রি ডেলিভারি',
      icon: Truck,
      gradient: 'from-[#38bdf8] to-[#2563eb]',
      onClick: () => onShowToast('ঢাকার ভেতরে ৳ ৫,০০০+ অর্ডারে ফ্রি ডেলিভারি!'),
    },
    {
      id: 'bundle',
      label: 'বান্ডেল অফার',
      icon: ShoppingBag,
      gradient: 'from-[#fb923c] to-[#ea580c]',
      onClick: () => onOpenShop(true),
    },
    {
      id: 'coins',
      label: 'লাকি কয়েন',
      icon: Coins,
      gradient: 'from-[#facc15] to-[#d97706]',
      onClick: () => {
        onUpdateProfile({ coins: profile.coins + 10 });
        onShowToast('আজকের বোনাস +১০ পয়েন্ট পেয়েছেন!');
      },
    },
    {
      id: 'save',
      label: 'বেশি বাঁচান',
      icon: Percent,
      gradient: 'from-[#f43f5e] to-[#e11d48]',
      onClick: () => onOpenShop(true),
    },
  ];

  const orderSteps = [
    { id: 'pay', label: 'পেমেন্ট বাকি', icon: Wallet, count: 0, onClick: () => setActiveModal('orders') },
    { id: 'ship', label: 'শিপমেন্ট বাকি', icon: Package, count: 0, onClick: () => setActiveModal('orders') },
    {
      id: 'receive',
      label: 'ডেলিভারি পথে',
      icon: Truck,
      count: orders.length,
      onClick: () => setActiveModal('orders'),
    },
    { id: 'review', label: 'রিভিউ করুন', icon: MessageSquare, count: 0, onClick: () => setActiveModal('orders') },
    { id: 'return', label: 'রিটার্ন ও রিফান্ড', icon: RotateCcw, count: 0, onClick: () => setActiveModal('help') },
  ];

  const serviceTiles = [
    {
      id: 'my-products',
      label: 'আমার পণ্য',
      icon: PackagePlus,
      bg: 'bg-[#e6f7e2]',
      color: 'text-[#0b8000]',
      badge: userListings.length,
      onClick: () => setActiveModal('listings'),
    },
    {
      id: 'wishlist',
      label: 'পছন্দের তালিকা',
      icon: Heart,
      bg: 'bg-[#ffe9ec]',
      color: 'text-[#e11d48]',
      badge: 0,
      onClick: onOpenWishlist,
    },
    {
      id: 'pickup',
      label: 'পিকআপ পয়েন্ট',
      icon: MapPin,
      bg: 'bg-[#fff2e0]',
      color: 'text-[#ea580c]',
      badge: 0,
      onClick: () => setActiveModal('pickup'),
    },
    {
      id: 'messages',
      label: 'বার্তাসমূহ',
      icon: MessageSquare,
      bg: 'bg-[#e6f3ff]',
      color: 'text-[#0284c7]',
      badge: unreadMessages,
      onClick: onOpenMessages,
    },
    {
      id: 'help',
      label: 'সহায়তা কেন্দ্র',
      icon: HelpCircle,
      bg: 'bg-[#e8f0ff]',
      color: 'text-[#2563eb]',
      badge: 0,
      onClick: () => setActiveModal('help'),
    },
    {
      id: 'contact',
      label: 'যোগাযোগ',
      icon: Headphones,
      bg: 'bg-[#f5e8ff]',
      color: 'text-[#7c3aed]',
      badge: 0,
      onClick: onOpenMessages,
    },
    {
      id: 'reviews',
      label: 'আমার রিভিউ',
      icon: MessageSquareHeart,
      bg: 'bg-[#e1f9ee]',
      color: 'text-[#059669]',
      badge: 0,
      onClick: () => setActiveModal('orders'),
    },
    {
      id: 'payment',
      label: 'পেমেন্ট',
      icon: CreditCard,
      bg: 'bg-[#e6f4ff]',
      color: 'text-[#0369a1]',
      badge: 0,
      onClick: () => setActiveModal('payment'),
    },
  ];

  return (
    <div className="w-full max-w-[960px] mx-auto pb-24 space-y-3">
      {/* Top Pastel Hero Profile Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#e7f8e4] via-[#fff5ec] to-[#fce7f3] rounded-b-[28px] sm:rounded-3xl sm:mt-3 border-b sm:border border-black/5 px-4 pt-4 pb-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        {/* Soft decorative ambient blobs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#bbf7d0]/45 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 left-8 w-36 h-36 rounded-full bg-[#fed7aa]/35 blur-2xl"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Avatar + Camera Upload */}
            <div className="relative shrink-0">
              <div
                className={`w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-full border-[3px] border-white shadow-md overflow-hidden flex items-center justify-center ${presetBg}`}
              >
                {profile.avatarDataUrl ? (
                  <img
                    src={profile.avatarDataUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <PlayfulSmileAvatar className="w-12 h-12 sm:w-14 sm:h-14" />
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="প্রোফাইল ছবি পরিবর্তন করুন"
                className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#3f4646] text-white border-2 border-white flex items-center justify-center shadow-sm hover:bg-[#0b8000] transition cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            {/* Name + Stats */}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1
                  data-testid="profile-display-name"
                  className="text-[22px] sm:text-[26px] font-bold text-[#142014] leading-tight truncate"
                >
                  {profile.name}
                </h1>
                <BadgeCheck className="w-5 h-5 text-[#0b8000] fill-[#0b8000] stroke-white shrink-0" />
              </div>

              <div className="text-[11.5px] sm:text-xs font-semibold text-gray-500 tabular-nums mt-0.5">
                আইডি: {toBengaliDigits(profile.memberId)}
              </div>

              {/* Inline stats row matching screenshot */}
              <div className="mt-1.5 flex items-center flex-wrap gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11.5px] sm:text-[13px] text-gray-700 font-medium">
                <button
                  type="button"
                  onClick={onOpenWishlist}
                  className="hover:text-[#0b8000] transition cursor-pointer whitespace-nowrap"
                >
                  <strong className="font-bold text-[#142014] tabular-nums">
                    {toBengaliDigits(wishlistCount)}
                  </strong>{' '}
                  পছন্দ
                </button>
                <span className="text-gray-300">•</span>
                <button
                  type="button"
                  onClick={() => onShowToast(`আপনি ${toBengaliDigits(profile.followedStoresCount)} টি দোকান অনুসরণ করছেন`)}
                  className="hover:text-[#0b8000] transition cursor-pointer whitespace-nowrap"
                >
                  <strong className="font-bold text-[#142014] tabular-nums">
                    {toBengaliDigits(profile.followedStoresCount)}
                  </strong>{' '}
                  দোকান
                </button>
                <span className="text-gray-300">•</span>
                <button
                  type="button"
                  onClick={() => setActiveModal('vouchers')}
                  className="hover:text-[#0b8000] transition cursor-pointer whitespace-nowrap"
                >
                  <strong className="font-bold text-[#142014] tabular-nums">
                    {toBengaliDigits(profile.vouchersCount)}
                  </strong>{' '}
                  ভাউচার
                </button>
              </div>
            </div>
          </div>

          {/* Right Action Icons (Back home / Settings) */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={openSettings}
              aria-label="প্রোফাইল সেটিংস"
              className="w-10 h-10 rounded-full bg-white/80 hover:bg-white border border-black/5 shadow-xs flex items-center justify-center text-[#1d2820] hover:text-[#0b8000] transition cursor-pointer"
            >
              <Settings className="w-5 h-5 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* Dual Promo Cards (Points + Invite/Refer) */}
        <div className="relative mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* Card 1: Points / 50% off */}
          <div className="bg-white/95 rounded-2xl border border-[#ffe1c6] p-2.5 sm:p-3.5 flex items-center gap-2 sm:gap-3 shadow-xs">
            <div className="w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] rounded-2xl bg-gradient-to-br from-[#ff3a79] to-[#ff6b35] text-white flex flex-col items-center justify-center shrink-0 shadow-sm leading-none">
              <span className="text-[10px] sm:text-[11px] font-semibold opacity-95">সর্বোচ্চ</span>
              <span className="text-[17px] sm:text-[22px] font-extrabold text-[#ffe928] tabular-nums">
                ৫০%
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold">ছাড়</span>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-0.5 text-[13.5px] sm:text-[16px] font-bold text-[#172017] leading-none">
                <span>পয়েন্ট</span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              </div>
              <div className="text-[11px] sm:text-[12.5px] font-bold text-[#ec1c24] truncate tabular-nums">
                {toBengaliDigits(profile.coins)} কয়েন জমা
              </div>
              <button
                type="button"
                onClick={() => onOpenShop(true)}
                className="w-full py-1 px-2 rounded-full bg-gradient-to-r from-[#ff4b6e] to-[#ff7645] hover:brightness-105 text-white text-[11px] sm:text-xs font-bold cursor-pointer transition whitespace-nowrap"
              >
                এখনই শপিং
              </button>
            </div>
          </div>

          {/* Card 2: Invite & Earn / Refer */}
          <div className="bg-white/95 rounded-2xl border border-[#d6f2d4] p-2.5 sm:p-3.5 flex items-center gap-2 sm:gap-3 shadow-xs">
            <div className="w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] rounded-2xl bg-gradient-to-br from-[#0b8000] to-[#19b50b] text-white flex flex-col items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
              <span className="absolute top-0 inset-x-0 bg-[#ffe928] text-[#142014] text-[8.5px] sm:text-[9.5px] font-extrabold text-center py-0.5 leading-none">
                বোনাস
              </span>
              <Gift className="w-6 h-6 sm:w-7 sm:h-7 mt-2.5 text-white" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-0.5 text-[13.5px] sm:text-[16px] font-bold text-[#172017] leading-none">
                <span>রেফার করুন</span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              </div>
              <div className="text-[11px] sm:text-[12.5px] font-bold text-[#0b8000] truncate">
                ইনভাইট ও জিতুন
              </div>
              <button
                type="button"
                onClick={handleReferralCopy}
                className="w-full py-1 px-2 rounded-full bg-gradient-to-r from-[#0b8000] to-[#16a30a] hover:brightness-105 text-white text-[11px] sm:text-xs font-bold cursor-pointer transition whitespace-nowrap"
              >
                আমন্ত্রণ জানান
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal 5 Playful Mini-Shortcut Tiles */}
        <div className="relative mt-4 flex items-start justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
          {quickPerks.map((perk) => {
            const Icon = perk.icon;
            return (
              <button
                key={perk.id}
                type="button"
                onClick={perk.onClick}
                className="flex flex-col items-center gap-1.5 min-w-[66px] sm:flex-1 group cursor-pointer"
              >
                <span
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${perk.gradient} text-white flex items-center justify-center shadow-sm border-2 border-white group-hover:scale-105 active:scale-95 transition-transform`}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
                </span>
                <span className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#1d261d] text-center leading-tight whitespace-nowrap">
                  {perk.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Subtle slider dots matching screenshot */}
        <div className="mt-1.5 flex items-center justify-center gap-1.5" aria-hidden="true">
          <span className="w-4 h-1.5 rounded-full bg-[#ff6600]" />
          <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
        </div>
      </section>

      {/* My Orders Card */}
      <section
        aria-label="আমার অর্ডারসমূহ"
        className="mx-3 sm:mx-0 bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 space-y-4 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#142014]">
            আমার অর্ডারসমূহ
          </h2>
          <button
            type="button"
            onClick={() => setActiveModal('orders')}
            className="text-xs sm:text-sm font-semibold text-gray-500 hover:text-[#0b8000] flex items-center gap-0.5 cursor-pointer"
          >
            <span>সব অর্ডার দেখুন</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Orange Order Status Icons */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {orderSteps.map((step) => {
            const Icon = step.icon;
            return (
              <button
                key={step.id}
                type="button"
                onClick={step.onClick}
                className="flex flex-col items-center gap-1.5 group cursor-pointer"
              >
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#fff3eb] group-hover:bg-[#ffe5d2] flex items-center justify-center transition">
                  <Icon className="w-6 h-6 text-[#ff6600] stroke-[2.2]" />
                  {step.count > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ec1c24] text-white text-[10px] font-bold flex items-center justify-center border border-white tabular-nums">
                      {toBengaliDigits(step.count)}
                    </span>
                  )}
                </div>
                <span className="text-[11px] sm:text-[12.5px] font-semibold text-gray-800 text-center leading-tight">
                  {step.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Delivery / Featured Update Strip */}
        <button
          type="button"
          onClick={() => setActiveModal('orders')}
          className="w-full text-left bg-[#f7f9f7] hover:bg-[#eff6ee] border border-gray-200/80 rounded-xl p-2.5 sm:p-3 flex items-center gap-3 transition cursor-pointer"
        >
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-gray-200 shrink-0">
            {featuredProduct?.image ? (
              <img
                src={featuredProduct.image}
                alt={featuredProduct.title}
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#0b8000]">
                <Truck className="w-6 h-6" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] sm:text-sm font-bold text-[#142014] flex items-center gap-0.5 truncate">
                {latestOrder ? 'ডেলিভারি প্রক্রিয়াধীন' : 'দ্রুত ও নিরাপদ ডেলিভারি'}
                <ChevronRight className="w-4 h-4 text-gray-500 shrink-0" />
              </span>
              <span className="text-[11px] text-gray-500 font-medium whitespace-nowrap shrink-0">
                {latestOrder ? latestOrder.id : '৬৪ জেলায়'}
              </span>
            </div>
            <p className="text-[12px] text-gray-600 truncate mt-0.5">
              {latestOrder
                ? `${latestOrder.items[0]?.title ?? 'পণ্য'} — ${latestOrder.status} (${formatTaka(latestOrder.grandTotal)})`
                : 'ক্যাশ অন ডেলিভারি ও ৭ দিনের সহজ রিটার্ন সুবিধাসহ অর্ডার ট্র্যাক করুন।'}
            </p>
          </div>
        </button>
      </section>

      {/* My Store & Logo Direct Link Card */}
      <section
        aria-label="আমার স্টোর ও লোগো"
        className="mx-3 sm:mx-0 bg-white rounded-2xl border border-[#cdebc6] p-3.5 sm:p-5 space-y-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#e6f7e2] text-[#0b8000] flex items-center justify-center shrink-0">
              <Store className="w-4.5 h-4.5 stroke-[2.2]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[16px] sm:text-[18px] font-bold text-[#142014] leading-tight">
                আমার স্টোর ও লোগো
              </h2>
              <p className="text-[11px] text-gray-500 truncate">
                শুধু আপনার স্টোরেই আপনি পণ্য আপলোড করতে পারবেন
              </p>
            </div>
          </div>

          <a
            href="https://postimages.org/bn/"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="profile-postimages-link"
            className="px-2.5 py-1 rounded-lg bg-[#ff6600] hover:bg-[#e85d00] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
          >
            <span>লোগো আপলোড</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {ownedStores.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/80 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-gray-800">
                এখনো কোনো স্টোর তৈরি করেননি
              </div>
              <div className="text-[11.5px] text-gray-500 mt-0.5">
                পণ্য আপলোড করলেই আপনার নিজস্ব স্টোর তৈরি হয়ে যাবে।
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenSell}
              className="px-3 py-1.5 rounded-lg bg-[#0b8000] hover:bg-[#096900] text-white text-[11.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
            >
              + স্টোর তৈরি
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {ownedStores.map((store) => {
              const draft = getLogoDraft(store);
              const previewUrl = draft.trim() || store.logoUrl || '';
              const showImg =
                isValidImageUrl(previewUrl) && !brokenLogos[`${store.id}:${previewUrl}`];
              const err = logoErrors[store.id];

              return (
                <div
                  key={store.id}
                  data-testid="profile-owned-store-card"
                  className="rounded-xl border border-gray-200 bg-[#fafcfa] p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl border border-[#b9e6b1] bg-white overflow-hidden flex items-center justify-center shrink-0">
                        {showImg ? (
                          <img
                            src={previewUrl}
                            alt={`${store.name} লোগো প্রিভিউ`}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenLogos((prev) => ({
                                ...prev,
                                [`${store.id}:${previewUrl}`]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Store className="w-5 h-5 text-[#0b8000]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-[14px] font-bold text-[#142014] truncate">
                            {store.name}
                          </span>
                          <BadgeCheck className="w-4 h-4 text-[#1877f2] fill-[#1877f2] stroke-white shrink-0" />
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">{store.location}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAddProductToStore(store.name)}
                        className="px-2.5 py-1 rounded-lg bg-[#e6f6e2] hover:bg-[#d6f0d0] text-[#096900] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        + পণ্য
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenStore(store.name, store.id)}
                        data-testid="profile-visit-store-btn"
                        className="px-2.5 py-1 rounded-lg border border-[#0b8000] text-[#0b8000] hover:bg-[#0b8000] hover:text-white text-[11px] font-bold cursor-pointer transition whitespace-nowrap"
                      >
                        স্টোর দেখুন
                      </button>
                    </div>
                  </div>

                  {/* Direct Link Input for Store Logo */}
                  <div className="space-y-1">
                    <label
                      htmlFor={`store-logo-url-${store.id}`}
                      className="flex items-center gap-1 text-[11px] font-bold text-gray-700"
                    >
                      <Link2 className="w-3.5 h-3.5 text-[#0b8000]" />
                      <span>স্টোর লোগোর ডাইরেক্ট লিঙ্ক</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1 min-w-0">
                        <input
                          id={`store-logo-url-${store.id}`}
                          type="url"
                          value={draft}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLogoDrafts((prev) => ({ ...prev, [store.id]: val }));
                            setLogoErrors((prev) => ({ ...prev, [store.id]: '' }));
                          }}
                          placeholder="https://i.postimg.cc/.../logo.png"
                          className={`w-full pl-2.5 pr-7 py-1.5 rounded-lg border bg-white text-[12px] outline-none ${
                            err
                              ? 'border-[#ec1c24] focus:ring-2 focus:ring-[#ec1c24]/20'
                              : 'border-gray-300 focus:border-[#0b8000]'
                          }`}
                        />
                        {draft && (
                          <button
                            type="button"
                            onClick={() => {
                              setLogoDrafts((prev) => ({ ...prev, [store.id]: '' }));
                              setLogoErrors((prev) => ({ ...prev, [store.id]: '' }));
                            }}
                            aria-label="লোগো লিঙ্ক মুছুন"
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveStoreLogo(store)}
                        data-testid="save-store-logo-btn"
                        className="px-3 py-1.5 rounded-lg bg-[#0b8000] hover:bg-[#096900] text-white text-[12px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        সেভ
                      </button>
                    </div>
                    {err && <p className="text-[10.5px] font-semibold text-[#ec1c24]">{err}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Viewed Card */}
      <section
        aria-label="সম্প্রতি দেখা"
        className="mx-3 sm:mx-0 bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 space-y-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#142014]">
            সম্প্রতি দেখা
          </h2>
          <button
            type="button"
            onClick={() => onOpenShop(false)}
            className="text-xs sm:text-sm font-semibold text-gray-500 hover:text-[#0b8000] flex items-center gap-0.5 cursor-pointer"
          >
            <span>আরও দেখুন</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {recentlyViewedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {recentlyViewedProducts.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenProduct(item)}
                className="text-left rounded-xl border border-gray-200 hover:border-[#0b8000] overflow-hidden bg-white transition cursor-pointer group"
              >
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <ProductFallbackGraphic variant={item.fallbackVariant} title={item.title} />
                  )}
                </div>
                <div className="p-2">
                  <div className="text-xs sm:text-[13px] font-bold text-[#142014] truncate">
                    {item.title}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#0b8000] tabular-nums mt-0.5">
                    {formatTaka(item.price)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="space-y-3 min-w-0">
              <p className="text-[13.5px] sm:text-[15px] text-gray-700 leading-snug max-w-[260px]">
                সম্প্রতি আপনার দেখা পছন্দের জিনিসগুলো আবার আবিষ্কার করুন!
              </p>
              <button
                type="button"
                onClick={onBackHome}
                className="px-5 py-2 rounded-lg bg-[#ff6600] hover:bg-[#e55c00] active:scale-95 text-white text-sm font-bold shadow-xs transition cursor-pointer"
              >
                কেনাকাটা চালিয়ে যান
              </button>
            </div>
            <EmptyBoxIllustration />
          </div>
        )}
      </section>

      {/* 4x2 Quick Services Grid */}
      <section
        aria-label="প্রয়োজনীয় সেবা"
        className="mx-3 sm:mx-0 bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 space-y-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]"
      >
        <div className="grid grid-cols-4 gap-x-2 gap-y-4 sm:gap-y-5">
          {serviceTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onClick}
                className="flex flex-col items-center gap-1.5 group cursor-pointer"
              >
                <div
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${tile.bg} ${tile.color} flex items-center justify-center group-hover:scale-105 active:scale-95 transition-transform`}
                >
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.1]" />
                  {tile.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ec1c24] text-white text-[10px] font-bold flex items-center justify-center border border-white tabular-nums">
                      {toBengaliDigits(tile.badge)}
                    </span>
                  )}
                </div>
                <span className="text-[11.5px] sm:text-[13px] font-semibold text-gray-800 text-center leading-tight">
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ----------- Profile Modals ----------- */}
      {activeModal !== 'none' && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveModal('none')}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="animate-modal-in bg-white w-full max-w-md max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#0b8000] text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                {activeModal === 'settings' && <Settings className="w-5 h-5" />}
                {activeModal === 'orders' && <Package className="w-5 h-5" />}
                {activeModal === 'listings' && <PackagePlus className="w-5 h-5" />}
                {activeModal === 'help' && <HelpCircle className="w-5 h-5" />}
                {activeModal === 'pickup' && <MapPin className="w-5 h-5" />}
                {activeModal === 'payment' && <CreditCard className="w-5 h-5" />}
                {activeModal === 'vouchers' && <Tag className="w-5 h-5" />}
                <span>
                  {activeModal === 'settings' && 'প্রোফাইল সেটিংস'}
                  {activeModal === 'orders' && 'আমার অর্ডারসমূহ'}
                  {activeModal === 'listings' && 'আমার আপলোড করা পণ্য'}
                  {activeModal === 'help' && 'সহায়তা কেন্দ্র'}
                  {activeModal === 'pickup' && 'পিকআপ পয়েন্ট'}
                  {activeModal === 'payment' && 'পেমেন্ট পদ্ধতি'}
                  {activeModal === 'vouchers' && 'আমার ভাউচারসমূহ'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal('none')}
                aria-label="বন্ধ করুন"
                className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {activeModal === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      অ্যাভাটার স্টাইল
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {AVATAR_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setFormPreset(p.id);
                            onUpdateProfile({ avatarDataUrl: undefined });
                          }}
                          className={`p-2 rounded-xl border-2 flex flex-col items-center gap-1 cursor-pointer transition ${
                            formPreset === p.id ? 'border-[#0b8000] bg-[#f1faf0]' : 'border-gray-200'
                          }`}
                        >
                          <span className={`w-9 h-9 rounded-full ${p.bg} border border-gray-200 flex items-center justify-center`}>
                            <PlayfulSmileAvatar className="w-6 h-6" />
                          </span>
                          <span className="text-[11px] font-semibold text-gray-700">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pf-name" className="block text-xs font-bold text-gray-700 mb-1">
                      আপনার নাম
                    </label>
                    <input
                      id="pf-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-phone" className="block text-xs font-bold text-gray-700 mb-1">
                      মোবাইল নম্বর
                    </label>
                    <input
                      id="pf-phone"
                      type="tel"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-email" className="block text-xs font-bold text-gray-700 mb-1">
                      ইমেইল (অফার আপডেটের জন্য)
                    </label>
                    <input
                      id="pf-email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="example@email.com"
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pf-addr" className="block text-xs font-bold text-gray-700 mb-1">
                      ডেলিভারি ঠিকানা
                    </label>
                    <input
                      id="pf-addr"
                      type="text"
                      value={formAddress}
                      onChange={(e) => setFormAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:border-[#0b8000] outline-none text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0b8000] hover:bg-[#096900] text-white font-bold text-sm cursor-pointer transition"
                  >
                    পরিবর্তন সংরক্ষণ করুন
                  </button>
                </form>
              )}

              {activeModal === 'orders' && (
                orders.length === 0 ? (
                  <div className="py-8 text-center space-y-2">
                    <Package className="w-12 h-12 text-gray-300 mx-auto" />
                    <p className="font-bold text-gray-800">এখনো কোনো অর্ডার নেই</p>
                    <p className="text-xs text-gray-500">আপনার পছন্দের পণ্য কার্টে যোগ করে অর্ডার করুন।</p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal('none');
                        onBackHome();
                      }}
                      className="mt-2 px-5 py-2 rounded-xl bg-[#ff6600] text-white text-sm font-bold cursor-pointer"
                    >
                      পণ্য দেখুন
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {orders.map((order) => (
                      <div key={order.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 space-y-1">
                        <div className="flex justify-between font-bold text-sm">
                          <span className="text-[#0b8000]">{order.id}</span>
                          <span className="tabular-nums">{formatTaka(order.grandTotal)}</span>
                        </div>
                        <div className="text-xs text-gray-700">
                          {order.items.map((i) => `${i.title} ×${toBengaliDigits(i.quantity)}`).join(', ')}
                        </div>
                        <div className="text-xs text-gray-500">{order.customer.address}</div>
                        <div className="text-xs font-bold text-[#096900] pt-0.5">{order.status}</div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {activeModal === 'listings' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal('none');
                      onOpenSell();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#e6f6e2] text-[#096900] border border-[#b9e6b1] font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#d8f1d2]"
                  >
                    <PackagePlus className="w-4 h-4" />
                    নতুন পণ্য আপলোড করুন
                  </button>
                  {userListings.length === 0 ? (
                    <p className="text-sm text-gray-500 py-6 text-center">
                      আপনি এখনো কোনো পণ্য আপলোড করেননি।
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {userListings.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border border-gray-200 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-gray-900 truncate">{item.title}</div>
                            <div className="text-xs font-semibold text-[#0b8000] tabular-nums">
                              {formatTaka(item.price)} · {item.location}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteListing(item.id)}
                            aria-label={`${item.title} মুছুন`}
                            className="p-2 text-gray-400 hover:text-[#ec1c24] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeModal === 'help' && (
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div className="font-bold text-gray-900">৭ দিনের সহজ রিটার্ন নীতি</div>
                    <p className="text-xs mt-1">পণ্য বর্ণনার সাথে না মিললে হাতে পাওয়ার ৭ দিনের মধ্যে রিটার্ন বা এক্সচেঞ্জ করতে পারবেন।</p>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div className="font-bold text-gray-900">নিরাপদ ক্যাশ অন ডেলিভারি</div>
                    <p className="text-xs mt-1">আগে পণ্য দেখে যাচাই করুন, তারপর ডেলিভারি ম্যানের কাছে মূল্য পরিশোধ করুন।</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal('none');
                      onOpenMessages();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#0b8000] text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    সাপোর্টে মেসেজ করুন
                  </button>
                </div>
              )}

              {activeModal === 'pickup' && (
                <div className="space-y-2.5 text-sm">
                  {[
                    { city: 'ঢাকা (ধানমন্ডি হাব)', addr: 'রোড ২৭, বাড়ি ১৪, ধানমন্ডি, ঢাকা-১২০৯' },
                    { city: 'চট্টগ্রাম (আগ্রাবাদ হাব)', addr: 'সিডিএ এভিনিউ, আগ্রাবাদ, চট্টগ্রাম' },
                    { city: 'কক্সবাজার পয়েন্ট', addr: 'মেইন রোড, বাজারঘাটা, কক্সবাজার' },
                  ].map((hub) => (
                    <div key={hub.city} className="p-3 rounded-xl border border-gray-200 bg-gray-50 flex items-start gap-2.5">
                      <MapPin className="w-5 h-5 text-[#ff6600] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-gray-900">{hub.city}</div>
                        <div className="text-xs text-gray-600 mt-0.5">{hub.addr}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === 'payment' && (
                <div className="space-y-2.5 text-sm">
                  <div className="p-3 rounded-xl border border-[#b9e6b1] bg-[#f1faf0] flex items-center justify-between">
                    <span className="font-bold text-[#0b8000]">ক্যাশ অন ডেলিভারি</span>
                    <span className="text-xs font-bold bg-[#0b8000] text-white px-2 py-0.5 rounded-full">চালু</span>
                  </div>
                  <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center justify-between">
                    <span className="font-bold text-gray-800">বিকাশ (bKash)</span>
                    <span className="text-xs font-semibold text-gray-500">চেকআউটে নির্বাচনযোগ্য</span>
                  </div>
                  <div className="p-3 rounded-xl border border-gray-200 bg-white flex items-center justify-between">
                    <span className="font-bold text-gray-800">নগদ (Nagad)</span>
                    <span className="text-xs font-semibold text-gray-500">চেকআউটে নির্বাচনযোগ্য</span>
                  </div>
                </div>
              )}

              {activeModal === 'vouchers' && (
                <div className="space-y-2.5">
                  <div className="p-3.5 rounded-xl border-2 border-dashed border-[#ff6600] bg-[#fff8f3] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-[#ff6600]">৳ ২০০ ছাড়</div>
                      <div className="text-xs text-gray-600">কোড: PURATON200 · ন্যূনতম ৳ ২,০০০</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onShowToast('ভাউচার কোড "PURATON200" কপি হয়েছে!')}
                      className="px-3 py-1.5 rounded-lg bg-[#ff6600] text-white text-xs font-bold cursor-pointer"
                    >
                      কপি
                    </button>
                  </div>
                  <div className="p-3.5 rounded-xl border-2 border-dashed border-[#0b8000] bg-[#f1faf0] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-base font-bold text-[#0b8000]">ফ্রি ডেলিভারি</div>
                      <div className="text-xs text-gray-600">কোড: FREESHIP · যেকোনো ইলেকট্রনিক্সে</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onShowToast('ভাউচার কোড "FREESHIP" কপি হয়েছে!')}
                      className="px-3 py-1.5 rounded-lg bg-[#0b8000] text-white text-xs font-bold cursor-pointer"
                    >
                      কপি
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 pt-1">
                    <Sparkles className="w-4 h-4 text-[#f59e0b]" />
                    <span>রেফার করে আরও পয়েন্ট ও ভাউচার জিতুন।</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Back Home link on desktop */}
      <div className="px-3 sm:px-0 flex justify-center pt-1">
        <button
          type="button"
          onClick={onBackHome}
          className="text-xs font-semibold text-gray-500 hover:text-[#0b8000] inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>হোমপেজে ফিরে যান</span>
        </button>
      </div>
    </div>
  );
}
