import { Bell, Menu, Search, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { toBengaliDigits } from '../utils/marketplace';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  unreadNotifications: number;
  onOpenMenu: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onLogoClick: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  unreadNotifications,
  onOpenMenu,
  onOpenNotifications,
  onOpenProfile,
  onLogoClick,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 shadow-sm">
      {/* Main Deep Green Header Bar */}
      <div className="bg-gradient-to-r from-[#077600] via-[#0b8000] to-[#0a7a00] text-white">
        <div className="max-w-[1200px] mx-auto px-2.5 sm:px-5 h-13 sm:h-[64px] flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="মেনু খুলুন"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center hover:bg-white/15 active:scale-95 transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#ffe928]"
            >
              <Menu className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
            </button>

            <BrandLogo onClick={onLogoClick} />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`নোটিফিকেশন (${unreadNotifications} টি অপঠিত)`}
              className="relative w-11 h-11 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffe928]"
            >
              <Bell className="w-6 h-6 stroke-[2]" />
              {unreadNotifications > 0 && (
                <span
                  data-testid="notif-badge"
                  className="absolute top-1.5 right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#ec1c24] text-white text-[11px] font-bold flex items-center justify-center leading-none border border-white/80 tabular-nums"
                >
                  {toBengaliDigits(unreadNotifications)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="আমার প্রোফাইল"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-white/90 flex items-center justify-center hover:bg-white/15 active:scale-95 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffe928]"
            >
              <User className="w-6 h-6 fill-white stroke-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar Strip */}
      <div className="bg-white border-b border-gray-200/80">
        <div className="max-w-[1200px] mx-auto px-2.5 sm:px-5 py-1.5 sm:py-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="flex items-center bg-white border border-gray-300 rounded-xl overflow-hidden focus-within:border-[#0b8000] focus-within:ring-2 focus-within:ring-[#0b8000]/15 transition"
            role="search"
          >
            <div className="pl-2.5 sm:pl-3.5 pr-1.5 sm:pr-2 text-gray-700 shrink-0" aria-hidden="true">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </div>
            <label htmlFor="marketplace-search" className="sr-only">
              পণ্য খুঁজুন
            </label>
            <input
              id="marketplace-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="কি খুঁজছেন? যেমন: মোবাইল, সাইকেল, ফার্নিচার..."
              className="flex-1 min-w-0 py-1.5 sm:py-2.5 text-[12.5px] sm:text-base text-gray-900 placeholder:text-gray-400 bg-transparent outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="অনুসন্ধান মুছুন"
                className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="h-full min-h-[36px] sm:min-h-[44px] px-4 sm:px-7 bg-[#0b8000] hover:bg-[#096900] active:bg-[#075800] text-white text-[13.5px] sm:text-base font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              খুঁজুন
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
