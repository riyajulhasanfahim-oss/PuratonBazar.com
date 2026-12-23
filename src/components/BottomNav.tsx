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
      className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-5 items-end px-1 sm:px-4 h-[54px] sm:h-[64px] pb-0.5 sm:pb-1 relative">
        {/* Tab 1: হোম */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          aria-current={activeTab === 'home' ? 'page' : undefined}
          className={`relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'home' ? 'text-[#0b8000]' : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'home' && (
            <span
              className="absolute top-0 left-3 right-3 h-[2.5px] bg-[#0b8000] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <Home
            className={`w-[19px] h-[19px] sm:w-[22px] sm:h-[22px] ${
              activeTab === 'home' ? 'fill-[#0b8000] stroke-[#0b8000]' : 'stroke-[2]'
            }`}
          />
          <span className="text-[10px] sm:text-[12px] font-bold leading-none whitespace-nowrap">
            হোম
          </span>
        </button>

        {/* Tab 2: মেসেজ */}
        <button
          type="button"
          onClick={() => onSelectTab('messages')}
          aria-current={activeTab === 'messages' ? 'page' : undefined}
          aria-label={`মেসেজ (${unreadMessages} টি অপঠিত)`}
          className={`relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'messages'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'messages' && (
            <span
              className="absolute top-0 left-3 right-3 h-[2.5px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <div className="relative">
            <MessageCircle
              className={`w-[19px] h-[19px] sm:w-[22px] sm:h-[22px] ${
                activeTab === 'messages'
                  ? 'fill-[#ff6600] stroke-[#ff6600]'
                  : 'stroke-[2]'
              }`}
            />
            {unreadMessages > 0 && (
              <span
                data-testid="nav-msg-badge"
                className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] sm:min-w-[17px] sm:h-[17px] px-1 rounded-full bg-[#ec1c24] text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center leading-none border border-white tabular-nums"
              >
                {toBengaliDigits(unreadMessages)}
              </span>
            )}
          </div>
          <span className="text-[10px] sm:text-[12px] font-bold leading-none whitespace-nowrap">
            মেসেজ
          </span>
        </button>

        {/* Tab 3 (Compact Elevated Center): আপলোড */}
        <button
          type="button"
          onClick={onOpenSell}
          aria-label="পণ্য আপলোড"
          className="h-full flex flex-col items-center justify-end pb-0.5 sm:pb-1 cursor-pointer group"
        >
          <span className="-mt-4 sm:-mt-5 mb-0.5 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#16a008] to-[#087200] text-white flex items-center justify-center shadow-md border-[3px] border-white group-hover:scale-105 group-active:scale-95 transition-transform">
            <Plus className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.8]" />
          </span>
          <span className="text-[9.5px] sm:text-[11.5px] font-bold text-[#142014] leading-none whitespace-nowrap group-hover:text-[#0b8000]">
            আপলোড
          </span>
        </button>

        {/* Tab 4: কার্ট */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-current={activeTab === 'cart' ? 'page' : undefined}
          aria-label={`কার্ট খুলুন (${cartCount} টি পণ্য)`}
          className={`relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'cart'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'cart' && (
            <span
              className="absolute top-0 left-3 right-3 h-[2.5px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <div className="relative">
            <ShoppingCart
              className={`w-[19px] h-[19px] sm:w-[22px] sm:h-[22px] ${
                activeTab === 'cart'
                  ? 'fill-[#ff6600] stroke-[#ff6600]'
                  : 'stroke-[2]'
              }`}
            />
            {cartCount > 0 && (
              <span
                data-testid="cart-badge"
                className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] sm:min-w-[17px] sm:h-[17px] px-1 rounded-full bg-[#ec1c24] text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center leading-none border border-white tabular-nums"
              >
                {toBengaliDigits(cartCount)}
              </span>
            )}
          </div>
          <span className="text-[10px] sm:text-[12px] font-bold leading-none whitespace-nowrap">
            কার্ট
          </span>
        </button>

        {/* Tab 5: প্রোফাইল */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          aria-current={activeTab === 'profile' ? 'page' : undefined}
          className={`relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
            activeTab === 'profile'
              ? 'text-[#ff6600]'
              : 'text-[#1c231c] hover:text-[#0b8000]'
          }`}
        >
          {activeTab === 'profile' && (
            <span
              className="absolute top-0 left-3 right-3 h-[2.5px] bg-[#ff6600] rounded-b-full"
              aria-hidden="true"
            />
          )}
          <User
            className={`w-[19px] h-[19px] sm:w-[22px] sm:h-[22px] ${
              activeTab === 'profile' ? 'fill-[#ff6600] stroke-[#ff6600]' : 'stroke-[2]'
            }`}
          />
          <span className="text-[10px] sm:text-[12px] font-bold leading-none whitespace-nowrap">
            প্রোফাইল
          </span>
        </button>
      </div>
    </nav>
  );
}
