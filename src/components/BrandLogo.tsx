interface BrandLogoProps {
  onClick?: () => void;
}

export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe928] rounded-lg cursor-pointer shrink-0"
      aria-label="পুরাতন বাজার হোমে ফিরুন"
    >
      {/* Yellow shopping bag with green recycle emblem matching reference */}
      <svg
        width="40"
        height="40"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 drop-shadow-sm"
        aria-hidden="true"
      >
        <path
          d="M16 15C16 10.5817 19.5817 7 24 7C28.4183 7 32 10.5817 32 15"
          stroke="#FFE928"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M11 16.5C11 14.8431 12.3431 13.5 14 13.5H34C35.6569 13.5 37 14.8431 37 16.5L39 39.5C39.2 41.4 37.7 43 35.8 43H12.2C10.3 43 8.8 41.4 9 39.5L11 16.5Z"
          fill="#FFD600"
        />
        <path
          d="M27.5 13.5H34C35.6569 13.5 37 14.8431 37 16.5L39 39.5C39.2 41.4 37.7 43 35.8 43H26.5L27.5 13.5Z"
          fill="#0C7C00"
        />
        <circle cx="26.5" cy="29.5" r="10.5" fill="#0B8000" />
        {/* Crisp recycle arrows */}
        <path
          d="M26.5 22.8L29.1 27.1H23.9L26.5 22.8Z"
          fill="white"
        />
        <path
          d="M32.4 32.4L27.6 32.4L29.8 28.4L32.4 32.4Z"
          fill="white"
        />
        <path
          d="M20.6 32.4L23.2 28.2L25.4 32.4H20.6Z"
          fill="white"
        />
        <circle cx="26.5" cy="29.5" r="2.2" fill="#0B8000" />
      </svg>

      <div className="leading-none">
        <div className="text-[22px] sm:text-[26px] font-bold tracking-tight whitespace-nowrap flex items-baseline gap-1.5 drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]">
          <span className="text-white">পুরাতন</span>
          <span className="text-[#ffe928]">বাজার</span>
        </div>
        <div className="text-[11px] sm:text-[12px] font-medium text-white/95 tracking-normal mt-0.5 whitespace-nowrap">
          পুরাতন জিনিস, নতুন সুযোগ
        </div>
      </div>
    </button>
  );
}
