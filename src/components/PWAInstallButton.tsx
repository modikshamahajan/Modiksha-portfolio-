import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AccessibleModal } from './AccessibleModal';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-xs font-semibold text-[#3730A3] transition-colors hover:bg-[#E0E7FF]"
      >
        {isIOS && !isInstallable ? (
          <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>Install App</span>
      </button>

      <AccessibleModal
        open={showIOSGuide}
        title="Install SlotSync on iPhone or iPad"
        subtitle="Add SlotSync to your home screen for quick full-screen access and offline support."
        onClose={() => setShowIOSGuide(false)}
        maxWidthClass="max-w-md"
      >
        <ol className="space-y-4 text-sm text-[#334155]">
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-xs font-semibold text-[#3730A3]">
              1
            </span>
            <span className="pt-0.5 leading-relaxed">
              Tap the <Share className="mx-0.5 inline h-4 w-4 text-[#3730A3]" aria-hidden="true" />{' '}
              <strong className="font-semibold text-[#0F172A]">Share</strong> button in Safari&apos;s
              toolbar.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-xs font-semibold text-[#3730A3]">
              2
            </span>
            <span className="pt-0.5 leading-relaxed">
              Scroll down and choose{' '}
              <PlusSquare className="mx-0.5 inline h-4 w-4 text-[#3730A3]" aria-hidden="true" />{' '}
              <strong className="font-semibold text-[#0F172A]">Add to Home Screen</strong>.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EEF2FF] text-xs font-semibold text-[#3730A3]">
              3
            </span>
            <span className="pt-0.5 leading-relaxed">
              Tap <strong className="font-semibold text-[#0F172A]">Add</strong> in the top-right
              corner to launch SlotSync like a native app.
            </span>
          </li>
        </ol>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="min-h-[40px] rounded-lg bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#312E81]"
          >
            Got it
          </button>
        </div>
      </AccessibleModal>
    </>
  );
}
