import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#2E7D32] bg-[#2E7D32]/20 px-4 py-2 text-xs font-bold text-[#81C784] transition-colors hover:bg-[#2E7D32]/30 whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="h-4 w-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#383838] bg-[#252525] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#303030] whitespace-nowrap shrink-0 ${className}`}
        >
          <Download className="h-4 w-4" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-[#343434] bg-[#1C1C1C] p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/spin-funny-icon-1024_f4cb5fea.png"
                  alt="Spin The Wheel"
                  className="h-11 w-11 rounded-xl object-cover"
                />
                <h3 className="font-display text-base font-bold text-white">
                  Install Spin The Wheel
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#CCCCCC]">
                1. Tap the <strong className="text-white">Share</strong> button
                in Safari.
                <br />
                2. Scroll down and tap{' '}
                <strong className="text-white">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#2E7D32] py-2 text-sm font-bold text-white hover:bg-[#388E3C]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
