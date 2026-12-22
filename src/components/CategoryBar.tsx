import { CATEGORIES } from '../data/seedData';
import type { CategoryId } from '../types/marketplace';
import { CategoryIcon } from './CategoryIcons';

interface CategoryBarProps {
  selectedCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  onSeeMore: () => void;
}

export function CategoryBar({
  selectedCategory,
  onSelectCategory,
  onSeeMore,
}: CategoryBarProps) {
  const featuredCategories = CATEGORIES.filter((c) => c.featured);

  return (
    <section aria-label="পণ্যের ক্যাটাগরি">
      <div className="flex sm:grid sm:grid-cols-7 gap-2 sm:gap-3.5 overflow-x-auto no-scrollbar pb-0.5 px-0.5">
        {featuredCategories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? 'all' : cat.id)}
              aria-pressed={isActive}
              className="flex flex-col items-center gap-1 min-w-[54px] sm:min-w-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b8000] rounded-xl"
            >
              <span
                className={`w-[46px] h-[46px] sm:w-[68px] sm:h-[68px] rounded-full flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5 ${
                  isActive
                    ? 'ring-[2.5px] ring-[#0b8000] ring-offset-1 sm:ring-offset-2 shadow-sm'
                    : 'shadow-[0_1px_2px_rgba(0,0,0,0.04)] group-hover:shadow-sm'
                }`}
                style={{ backgroundColor: cat.bgColor }}
              >
                <CategoryIcon id={cat.id} className="w-7 h-7 sm:w-10 sm:h-10" />
              </span>
              <span
                className={`text-[10.5px] sm:text-[13.5px] font-semibold whitespace-nowrap leading-tight transition-colors ${
                  isActive ? 'text-[#0b8000]' : 'text-[#1d261d] group-hover:text-[#0b8000]'
                }`}
              >
                {cat.label}
              </span>
            </button>
          );
        })}

        {/* 7th slot: আরও দেখুন */}
        <button
          type="button"
          onClick={onSeeMore}
          className="flex flex-col items-center gap-1 min-w-[54px] sm:min-w-0 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b8000] rounded-xl"
        >
          <span className="w-[46px] h-[46px] sm:w-[68px] sm:h-[68px] rounded-full bg-[#dff1ff] flex items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:shadow-sm">
            <CategoryIcon id="more" className="w-7 h-7 sm:w-10 sm:h-10" />
          </span>
          <span className="text-[10.5px] sm:text-[13.5px] font-semibold text-[#1d261d] group-hover:text-[#0b8000] whitespace-nowrap leading-tight">
            আরও দেখুন
          </span>
        </button>
      </div>
    </section>
  );
}
