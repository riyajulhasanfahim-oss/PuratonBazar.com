import type { CategoryId } from '../types/marketplace';

interface CategoryIconProps {
  id: CategoryId | 'more';
  className?: string;
}

export function CategoryIcon({ id, className = 'w-9 h-9' }: CategoryIconProps) {
  switch (id) {
    case 'mobile':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="6" width="20" height="36" rx="4" fill="#152238" />
          <rect x="16" y="9" width="16" height="29" rx="2" fill="url(#mobGrad)" />
          <rect x="21" y="7.2" width="6" height="1.2" rx="0.6" fill="#4B5563" />
          <circle cx="24" cy="40" r="1.2" fill="#64748B" />
          <defs>
            <linearGradient id="mobGrad" x1="16" y1="9" x2="32" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'laptop':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="11" width="30" height="20" rx="2.5" fill="#1E293B" />
          <rect x="11.5" y="13.5" width="25" height="15" rx="1" fill="#334155" />
          <path d="M12 28L25 14H36V28H12Z" fill="#0F172A" opacity="0.35" />
          <path d="M5 32.5C5 31.6716 5.67157 31 6.5 31H41.5C42.3284 31 43 31.6716 43 32.5V34C43 35.1046 42.1046 36 41 36H7C5.89543 36 5 35.1046 5 34V32.5Z" fill="#475569" />
          <rect x="19" y="32" width="10" height="1.5" rx="0.75" fill="#94A3B8" />
        </svg>
      );

    case 'cycle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="13" cy="31" r="7.5" stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="35" cy="31" r="7.5" stroke="#1E293B" strokeWidth="2.8" />
          <circle cx="13" cy="31" r="1.8" fill="#64748B" />
          <circle cx="35" cy="31" r="1.8" fill="#64748B" />
          <path
            d="M13 31L21 20H30L35 31M21 20L24 31H13M30 20L29 16H33"
            stroke="#DC2626"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18 17.5H23" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'furniture':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15 9C15 7.89543 15.8954 7 17 7H31C32.1046 7 33 7.89543 33 9V25H15V9Z"
            fill="#C06C22"
          />
          <rect x="18" y="10" width="12" height="12" rx="1.5" fill="#D98236" />
          <path d="M13 24H35L37 30H11L13 24Z" fill="#B45E14" />
          <rect x="13" y="30" width="3.2" height="12" rx="1" fill="#7C3F0D" />
          <rect x="31.8" y="30" width="3.2" height="12" rx="1" fill="#7C3F0D" />
          <rect x="17" y="29" width="2.4" height="9" rx="0.8" fill="#9A4E11" />
          <rect x="28.6" y="29" width="2.4" height="9" rx="0.8" fill="#9A4E11" />
        </svg>
      );

    case 'electronics':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="19" r="11" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="2.2" />
          <path d="M24 19C20.5 14 21 9.5 24 9.5C27 9.5 27.5 14 24 19Z" fill="#2563EB" />
          <path d="M24 19C29 21 33 19 32 23C31 26.5 26 24.5 24 19Z" fill="#2563EB" />
          <path d="M24 19C19 21 15 19 16 23C17 26.5 22 24.5 24 19Z" fill="#2563EB" />
          <circle cx="24" cy="19" r="11" stroke="#1E3A8A" strokeWidth="1" strokeDasharray="2 2" opacity="0.45" />
          <circle cx="24" cy="19" r="2.6" fill="#0F172A" />
          <rect x="22" y="30" width="4" height="7" rx="1" fill="#1E3A8A" />
          <ellipse cx="24" cy="39" rx="9" ry="3.2" fill="#1E293B" />
        </svg>
      );

    case 'fashion':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M17 10L10 15L12.5 22L16.5 20V38H31.5V20L35.5 22L38 15L31 10C29.5 12.2 26.9 13.5 24 13.5C21.1 13.5 18.5 12.2 17 10Z"
            fill="#DC2626"
          />
          <path
            d="M17 10C18.5 12.2 21.1 13.5 24 13.5C26.9 13.5 29.5 12.2 31 10"
            stroke="#991B1B"
            strokeWidth="1.8"
          />
        </svg>
      );

    case 'books':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="10" width="14" height="28" rx="2" fill="#15803D" />
          <rect x="24" y="13" width="14" height="25" rx="2" fill="#0F766E" />
          <rect x="13" y="16" width="8" height="2" rx="1" fill="#DCFCE7" />
          <rect x="27" y="19" width="8" height="2" rx="1" fill="#CCFBF1" />
        </svg>
      );

    case 'home':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="19" width="20" height="19" rx="4" fill="#EA580C" />
          <rect x="17" y="10" width="14" height="9" rx="2" fill="#FDBA74" />
          <circle cx="24" cy="29" r="3.5" fill="#FFF7ED" />
        </svg>
      );

    case 'more':
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="17" cy="17" r="6" fill="#0B4F71" />
          <circle cx="31" cy="17" r="6" fill="#0B4F71" />
          <circle cx="17" cy="31" r="6" fill="#0B4F71" />
          <circle cx="31" cy="31" r="6" fill="#0B4F71" />
        </svg>
      );
  }
}

export function ProductFallbackGraphic({
  variant,
  title,
}: {
  variant?: 'phone' | 'laptop' | 'cycle' | 'furniture' | 'fan' | 'fashion' | 'books' | 'home';
  title: string;
}) {
  const palette: Record<string, string> = {
    phone: 'from-blue-50 to-indigo-100',
    laptop: 'from-slate-100 to-sky-100',
    cycle: 'from-red-50 to-amber-50',
    furniture: 'from-amber-50 to-orange-100',
    fan: 'from-sky-50 to-blue-100',
    fashion: 'from-rose-50 to-red-100',
    books: 'from-emerald-50 to-teal-100',
    home: 'from-orange-50 to-amber-100',
  };
  const iconMap: Record<string, CategoryId> = {
    phone: 'mobile',
    laptop: 'laptop',
    cycle: 'cycle',
    furniture: 'furniture',
    fan: 'electronics',
    fashion: 'fashion',
    books: 'books',
    home: 'home',
  };
  const bg = palette[variant ?? 'home'] ?? 'from-emerald-50 to-green-100';
  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${bg} flex flex-col items-center justify-center p-4 text-center`}
    >
      <CategoryIcon id={iconMap[variant ?? 'home'] ?? 'home'} className="w-20 h-20 drop-shadow-sm" />
      <span className="mt-2 text-xs font-medium text-slate-600 line-clamp-1">{title}</span>
    </div>
  );
}
