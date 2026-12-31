import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl bg-[#4d3221] border-2 border-[#d99216] px-4 py-2 text-xs font-bold text-[#fffdf8] shadow-xl">
      <WifiOff className="w-4 h-4 text-[#ffcf54]" />
      <span>وضع عدم الاتصال — تعمل اللعبة بسلاسة من الذاكرة المحلية</span>
    </div>
  );
}
