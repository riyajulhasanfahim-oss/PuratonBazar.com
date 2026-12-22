import { ChevronRight, CloudUpload, ShoppingBag } from 'lucide-react';

interface ActionBannersProps {
  onSellClick: () => void;
  onShopClick: () => void;
}

export function ActionBanners({ onSellClick, onShopClick }: ActionBannersProps) {
  return (
    <section
      aria-label="প্রধান কার্যক্রম"
      className="grid grid-cols-2 gap-2 sm:gap-3.5"
    >
      {/* Left Green Card: বস্তু বিক্রি করুন */}
      <button
        type="button"
        onClick={onSellClick}
        className="w-full rounded-xl bg-gradient-to-r from-[#0e8c04] via-[#139c07] to-[#1aa80c] hover:brightness-[1.03] active:scale-[0.99] transition px-2.5 sm:px-5 py-2 sm:py-3.5 text-white flex items-center justify-between gap-1.5 sm:gap-3 shadow-xs cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b8000]"
      >
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <CloudUpload className="w-5 h-5 sm:w-7 sm:h-7 text-white stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] sm:text-[21px] font-bold leading-tight truncate">
              বস্তু বিক্রি করুন
            </div>
            <div className="text-[9.5px] sm:text-[13px] text-white/95 leading-snug truncate">
              সহজে পণ্য আপলোড করুন
            </div>
          </div>
        </div>
        <span className="hidden sm:flex w-8 h-8 rounded-full bg-white text-[#0b8000] items-center justify-center shrink-0 shadow-xs">
          <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[3]" />
        </span>
      </button>

      {/* Right Orange Card: কেনাকাটা করুন */}
      <button
        type="button"
        onClick={onShopClick}
        className="w-full rounded-xl bg-gradient-to-r from-[#ff6200] via-[#ff730a] to-[#ff851a] hover:brightness-[1.03] active:scale-[0.99] transition px-2.5 sm:px-5 py-2 sm:py-3.5 text-white flex items-center justify-between gap-1.5 sm:gap-3 shadow-xs cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6600]"
      >
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 sm:w-7 sm:h-7 text-white stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="text-[12.5px] sm:text-[21px] font-bold leading-tight truncate">
              কেনাকাটা করুন
            </div>
            <div className="text-[9.5px] sm:text-[13px] text-white/95 leading-snug truncate">
              সাশ্রয়ে পুরাতন পণ্য কিনুন
            </div>
          </div>
        </div>
        <span className="hidden sm:flex w-8 h-8 rounded-full bg-white text-[#ff6600] items-center justify-center shrink-0 shadow-xs">
          <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[3]" />
        </span>
      </button>
    </section>
  );
}
