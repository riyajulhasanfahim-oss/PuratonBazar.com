import { Home, MessageCircle, Plus, ShoppingCart, User } from 'lucide-react';
import type { ActiveTab } from '../types/marketplace';
import { toBengaliDigits } from '../utils/marketplace';

interface BottomNavProps {
  activeTab: ActiveTab;
  unreadMessages: number;
  cartCount: number;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenSell: () => void;
  onOpenCart: () => void;
}

export function BottomNav({
  activeTab,
  unreadMessages,
  cartCount,
  onSelectTab,
  onOpenSell,
  onOpenCart,
}: BottomNavProps) {
  return (
    <nav
      aria-label="প্রধান নেভিগেশন"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-3px_14px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-5 items-end px-1 sm:px-4 h-[72px] pb-1 relative">
        {/* Tab 1: হোম */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`relative h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'home' ? 'text-[#0b8000]' : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'home' && (
            <span
              className="absolute top-0 left-3 right-3 h-[3px] bg-[#0b8000] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <Home
            className={`w-6 h-6 ${activeTab === 'home' ? 'fill-[#0b8000] stroke-[#0b8000]' : 'stroke-[2]'}`}
          />
          <span className="text-[11.5px] sm:text-[13px] font-bold leading-none whitespace-nowrap">
            হোম
          </span>
        </button>

        {/* Tab 2: মেসেজ */}
        <button
          type="button"
          onClick={() => onSelectTab('messages')}
          aria-current={activeTab === 'messages' ? 'page' : undefined}
          aria-label={`মেসেজ (${unreadMessages} টি অপঠিত)`}
          className={`relative h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'messages'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'messages' && (
            <span
              className="absolute top-0 left-3 right-3 h-[3px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <div className="relative">
            <MessageCircle
              className={`w-6 h-6 ${
                activeTab === 'messages'
                  ? 'fill-[#ff6600] stroke-[#ff6600]'
                  : 'stroke-[2]'
              }`}
            />
            {unreadMessages > 0 && (
              <span
                data-testid="nav-msg-badge"
                className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ec1c24] text-white text-[10px] font-bold flex items-center justify-center leading-none border border-white tabular-nums"
              >
                {toBengaliDigits(unreadMessages)}
              </span>
            )}
          </div>
          <span className="text-[11.5px] sm:text-[13px] font-bold leading-none whitespace-nowrap">
            মেসেজ
          </span>
        </button>

        {/* Tab 3 (Elevated Center): পণ্য আপলোড */}
        <button
          type="button"
          onClick={onOpenSell}
          className="h-full flex flex-col items-center justify-end pb-1 cursor-pointer group"
        >
          <span className="-mt-7 mb-1 w-14 h-14 sm:w-[58px] sm:h-[58px] rounded-full bg-gradient-to-b from-[#16a008] to-[#087200] text-white flex items-center justify-center shadow-lg border-4 border-white group-hover:scale-105 group-active:scale-95 transition-transform">
            <Plus className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.6]" />
          </span>
          <span className="text-[11px] sm:text-[13px] font-bold text-[#142014] leading-none whitespace-nowrap group-hover:text-[#0b8000]">
            পণ্য আপলোড
          </span>
        </button>

        {/* Tab 4: কার্ট */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-current={activeTab === 'cart' ? 'page' : undefined}
          aria-label={`কার্ট খুলুন (${cartCount} টি পণ্য)`}
          className={`relative h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'cart'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'cart' && (
            <span
              className="absolute top-0 left-3 right-3 h-[3px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <div className="relative">
            <ShoppingCart
              className={`w-6 h-6 ${
                activeTab === 'cart'
                  ? 'fill-[#ff6600] stroke-[#ff6600]'
                  : 'stroke-[2]'
              }`}
            />
            {cartCount > 0 && (
              <span
                data-testid="cart-badge"
                className="absolute -top-2.5 -right-3 min-w-[19px] h-[19px] px-1 rounded-full bg-[#ec1c24] text-white text-[10.5px] font-bold flex items-center justify-center leading-none border border-white tabular-nums"
              >
                {toBengaliDigits(cartCount)}
              </span>
            )}
          </div>
          <span className="text-[11.5px] sm:text-[13px] font-bold leading-none whitespace-nowrap">
            কার্ট
          </span>
        </button>

        {/* Tab 5: প্রোফাইল */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`relative h-full flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
            activeTab === 'profile'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'profile' && (
            <span
              className="absolute top-0 left-3 right-3 h-[3px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <User
            className={`w-6 h-6 ${
              activeTab === 'profile' ? 'fill-[#ff6600] stroke-[#ff6600]' : 'stroke-[2]'
            }`}
          />
          <span className="text-[11.5px] sm:text-[13px] font-bold leading-none whitespace-nowrap">
            প্রোফাইল
          </span>
        </button>
      </div>
    </nav>
  );
}
