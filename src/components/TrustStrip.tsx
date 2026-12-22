import { Handshake, Headset, ShieldCheck, Users } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    line1: 'নিরাপদ',
    line2: 'লেনদেন',
  },
  {
    icon: Users,
    line1: 'সবার জন্য',
    line2: 'বিক্রি করার সুযোগ',
  },
  {
    icon: Handshake,
    line1: 'বিশ্বাসযোগ্য',
    line2: 'ব্যবহারকারী',
  },
  {
    icon: Headset,
    line1: 'সাপোর্ট',
    line2: 'সবসময়',
  },
];

export function TrustStrip() {
  return (
    <section
      aria-label="আমাদের নির্ভরযোগ্যতা"
      className="bg-gradient-to-r from-[#e4f5df] via-[#eaf8e6] to-[#e4f5df] border border-[#cde9c6] rounded-xl px-2 py-3.5 sm:px-5 sm:py-4"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-y-3 md:gap-y-0 md:divide-x divide-[#8ec982]">
        {TRUST_ITEMS.map(({ icon: Icon, line1, line2 }) => (
          <div
            key={line1}
            className="flex items-center justify-start md:justify-center gap-2.5 sm:gap-3 px-2.5 sm:px-4"
          >
            <Icon
              className="w-7 h-7 sm:w-9 sm:h-9 text-[#0b8000] shrink-0 stroke-[2]"
              aria-hidden="true"
            />
            <div className="text-[13px] sm:text-[14.5px] font-bold text-[#142314] leading-tight">
              <div className="whitespace-nowrap">{line1}</div>
              <div className="whitespace-nowrap font-semibold text-[#1d321d]">{line2}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
