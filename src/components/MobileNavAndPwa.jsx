import React, { useEffect, useState } from 'react';
import { DownloadCloud, WifiOff } from 'lucide-react';

export function usePwaStatus() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)');
    setIsStandalone(mq.matches || window.navigator.standalone === true);

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const promptInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
  };

  return { canInstall: !!installPrompt && !isStandalone, promptInstall, isOnline, isStandalone };
}

export function PwaHeaderBadges({ canInstall, promptInstall, isOnline }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {!isOnline && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
          <WifiOff className="w-3 h-3" />
          <span className="hidden xs:inline">Offline</span>
        </span>
      )}
      {canInstall && (
        <button
          onClick={promptInstall}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
        >
          <DownloadCloud className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Install</span>
        </button>
      )}
    </div>
  );
}

export function MobileBottomNav({ tabs, activeTab, onSelect }) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-lg shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition cursor-pointer ${
                active ? 'text-sky-600' : 'text-slate-500 active:text-slate-800'
              }`}
            >
              <span
                className={`px-3 py-1 rounded-full transition-colors ${
                  active ? 'bg-sky-50 text-sky-600' : ''
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span className="truncate max-w-[68px]">{t.shortLabel || t.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
