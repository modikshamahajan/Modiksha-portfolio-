import { useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ClinicHeader } from './components/ClinicHeader';
import { CustomerBookingView } from './components/CustomerBookingView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ServicesAvailabilityView } from './components/ServicesAvailabilityView';
import { ClinicProvider } from './context/ClinicContext';
import { ActiveView } from './types/clinic';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('booking');
  const [focusTrigger, setFocusTrigger] = useState(0);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewBooking = () => {
    setActiveView('booking');
    setFocusTrigger((prev) => prev + 1);
  };

  return (
    <ClinicProvider>
      <div id="top" className="flex min-h-screen flex-col bg-[#F7F8FC] text-[#0F172A]">
        <ClinicHeader
          activeView={activeView}
          onNavigate={handleNavigate}
          onNewBooking={handleNewBooking}
        />
        <OfflineIndicator />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          {activeView === 'booking' && (
            <CustomerBookingView onNavigate={handleNavigate} focusTrigger={focusTrigger} />
          )}
          {activeView === 'dashboard' && <AdminDashboardView />}
          {activeView === 'services' && <ServicesAvailabilityView />}
        </main>

        <footer className="border-t border-[#E3E6F0] bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <p>
              <span className="font-semibold text-[#0F172A]">SlotSync</span>
              <span aria-hidden="true"> · </span>
              <span>Outpatient Consultation, Dental &amp; Diagnostics</span>
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleNavigate('booking')}
                className="transition-colors hover:text-[#0F172A]"
              >
                Book Visit
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="transition-colors hover:text-[#0F172A]"
              >
                Schedule
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('services')}
                className="transition-colors hover:text-[#0F172A]"
              >
                Services
              </button>
              <PWAInstallButton />
            </div>
          </div>
        </footer>
      </div>
    </ClinicProvider>
  );
}
