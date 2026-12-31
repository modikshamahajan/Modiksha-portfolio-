import { ActiveView } from '../types/clinic';

interface ClinicHeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onNewBooking: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'booking', label: 'Book Visit' },
  { id: 'dashboard', label: 'Schedule' },
  { id: 'services', label: 'Services' },
];

export function ClinicHeader({ activeView, onNavigate, onNewBooking }: ClinicHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E6F0] bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('booking');
          }}
          className="whitespace-nowrap shrink-0 font-display text-xl font-bold tracking-tight text-[#0F172A]"
        >
          SlotSync
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 sm:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#3730A3]' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-[19px] left-0 h-[2px] bg-[#3730A3]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onNewBooking}
            className="whitespace-nowrap shrink-0 rounded-lg bg-[#3730A3] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#312E81] sm:text-sm"
          >
            New Booking
          </button>
        </div>
      </div>

      {/* Mobile compact navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex border-t border-[#E3E6F0] bg-white px-2 sm:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[42px] flex-1 whitespace-nowrap border-b-2 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#3730A3] text-[#3730A3]'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
