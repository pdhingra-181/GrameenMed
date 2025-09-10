"use client";

import { useState, useEffect } from 'react';

export function OfflineIndicator() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    // Set initial state
    if (typeof window !== 'undefined') {
        setIsOffline(!window.navigator.onLine);
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online',handleOnline);
    };
  }, []);

  if (!isOffline) {
    return null;
  }

  return (
    <div className="bg-yellow-400 text-black text-center p-2 fixed top-0 w-full z-[101]">
      ⚠️ Offline Mode: Data will sync later.
    </div>
  );
}
