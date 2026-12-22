import {
  Bell,
  CheckCheck,
  Heart,
  Home,
  LayoutGrid,
  MessageCircle,
  Package,
  PlusCircle,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import type {
  ActiveTab,
  CategoryId,
  NotificationItem,
  OrderRecord,
  Product,
} from '../types/marketplace';
import { formatTaka, toBengaliDigits } from '../utils/marketplace';
import { CategoryIcon } from './CategoryIcons';

/* ---------------- Slide-Out Menu Drawer ---------------- */
export function MenuDrawer({
  onClose,
  onSelectTab,
  onSelectCategory,
  onOpenSell,
}: {
  onClose: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onOpenSell: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex justify-start"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="সাইড মেনু"
    >
      <div
        className="animate-drawer-left bg-white w-[300px] max-w-[85vw] h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0b8000] text-white p-5 flex items-center justify-between">
          <div>
            <div className="text-xl font-bold">
              পুরাতন <span className="text-[#ffe928]">বাজার</span>
            </div>
            <div className="text-xs text-white/90">পুরাতন জিনিস, নতুন সুযোগ</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="মেনু বন্ধ করুন"
            className="w-9 h-9 rounded-full hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectTab('home');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e6f6e2] font-semibold text-gray-800 cursor-pointer"
          >
            <Home className="w-5 h-5 text-[#0b8000]" />
            হোম পেজ
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('categories');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e6f6e2] font-semibold text-gray-800 cursor-pointer"
          >
            <LayoutGrid className="w-5 h-5 text-[#0b8000]" />
            সব ক্যাটাগরি
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('wishlist');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e6f6e2] font-semibold text-gray-800 cursor-pointer"
          >
            <Heart className="w-5 h-5 text-[#0b8000]" />
            পছন্দের তালিকা
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('messages');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e6f6e2] font-semibold text-gray-800 cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 text-[#0b8000]" />
            বার্তাসমূহ
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTab('profile');
              onClose();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#e6f6e2] font-semibold text-gray-800 cursor-pointer"
          >
            <User className="w-5 h-5 text-[#0b8000]" />
            আমার প্রোফাইল
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSell();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#e6f6e2] text-[#096900] font-bold cursor-pointer mt-1"
          >
            <PlusCircle className="w-5 h-5" />
            বস্তু বিক্রি করুন
          </button>

          <div className="pt-4 pb-1 px-3 text-xs font-bold text-gray-500">জনপ্রিয় ক্যাটাগরি</div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelectCategory(cat.id);
                onClose();
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm font-semibold text-gray-700 cursor-pointer"
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: cat.bgColor }}
              >
                <CategoryIcon id={cat.id} className="w-5 h-5" />
              </span>
              {cat.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 text-xs text-gray-500 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0b8000] shrink-0" />
          নিরাপদ লেনদেন ও ২৪ ঘণ্টা সাপোর্ট
        </div>
      </div>
    </div>
  );
}

/* ---------------- Notifications Modal ---------------- */
export function NotificationsModal({
  notifications,
  onClose,
  onMarkAllRead,
}: {
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="নোটিফিকেশন"
    >
      <div
        className="animate-modal-in bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <Bell className="w-5 h-5 text-[#0b8000]" />
            নোটিফিকেশন
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-bold text-[#0b8000] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              সব পড়া হয়েছে
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto">
          {notifications.map((n) => (
            <div key={n.id} className={`p-4 ${n.read ? 'bg-white' : 'bg-[#f1faf0]'}`}>
              <div className="flex justify-between gap-2">
                <div className="font-bold text-sm text-gray-900">{n.title}</div>
                <span className="text-[11px] text-gray-500 whitespace-nowrap">{n.timeAgo}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{n.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Profile / Orders / My Listings Modal ---------------- */
export function ProfileModal({
  userListings,
  orders,
  wishlistCount,
  onClose,
  onDeleteListing,
  onOpenSell,
}: {
  userListings: Product[];
  orders: OrderRecord[];
  wishlistCount: number;
  onClose: () => void;
  onDeleteListing: (id: string) => void;
  onOpenSell: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="আমার প্রোফাইল"
    >
      <div
        className="animate-modal-in bg-white w-full max-w-lg max-h-[88vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#0a7a00] to-[#139c07] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold">আমার অ্যাকাউন্ট</h2>
              <p className="text-xs text-white/90">পুরাতন বাজার সদস্য</p>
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

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Quick Counts */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xl font-bold text-[#0b8000] tabular-nums">
                {toBengaliDigits(userListings.length)}
              </div>
              <div className="text-xs font-semibold text-gray-600">আমার বিজ্ঞাপন</div>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xl font-bold text-[#0b8000] tabular-nums">
                {toBengaliDigits(orders.length)}
              </div>
              <div className="text-xs font-semibold text-gray-600">মোট অর্ডার</div>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="text-xl font-bold text-[#0b8000] tabular-nums">
                {toBengaliDigits(wishlistCount)}
              </div>
              <div className="text-xs font-semibold text-gray-600">পছন্দের পণ্য</div>
            </div>
          </div>

          {/* My Listings */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-gray-900">আমার আপলোড করা পণ্য</h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSell();
                }}
                className="text-xs font-bold text-[#0b8000] hover:underline cursor-pointer"
              >
                + নতুন পণ্য
              </button>
            </div>
            {userListings.length === 0 ? (
              <p className="text-sm text-gray-500 p-3 rounded-xl bg-gray-50 border border-dashed border-gray-200 text-center">
                এখনো কোনো পণ্য আপলোড করেননি।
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
                      <div className="text-xs text-[#0b8000] font-semibold tabular-nums">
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

          {/* Orders */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#0b8000]" />
              সাম্প্রতিক অর্ডারসমূহ
            </h3>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500 p-3 rounded-xl bg-gray-50 border border-dashed border-gray-200 text-center">
                এখনো কোনো অর্ডার নেই।
              </p>
            ) : (
              <div className="space-y-2">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-3 rounded-xl border border-gray-200 bg-gray-50/60 text-sm"
                  >
                    <div className="flex justify-between font-bold">
                      <span className="text-[#0b8000]">{order.id}</span>
                      <span className="tabular-nums">{formatTaka(order.grandTotal)}</span>
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {order.items.map((i) => `${i.title} ×${toBengaliDigits(i.quantity)}`).join(', ')}
                    </div>
                    <div className="text-xs text-[#096900] font-semibold mt-1">
                      {order.status}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
