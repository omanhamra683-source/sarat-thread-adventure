import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already running standalone
  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="h-10 px-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer bg-[#d99216] text-[#fffdf8] border-2 border-[#9f6709] hover:bg-[#c7830f] transition-colors"
        aria-label="تثبيت التطبيق على الجهاز"
      >
        <Download className="w-4 h-4" />
        <span className="hidden sm:inline">تثبيت اللعبة</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="h-10 px-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer bg-[#d99216] text-[#fffdf8] border-2 border-[#9f6709] hover:bg-[#c7830f] transition-colors"
          aria-label="طريقة تثبيت اللعبة على آيفون"
        >
          <Share className="w-4 h-4" />
          <span className="hidden sm:inline">تثبيت</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2a190f]/65 p-4">
            <div className="sarat-card w-full max-w-sm rounded-2xl p-6 text-right flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#352014]">
                  تثبيت اللعبة على الشاشة الرئيسية
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg hover:bg-[#efe5d5] cursor-pointer"
                  aria-label="إغلاق"
                >
                  <X className="w-5 h-5 text-[#6c5748]" />
                </button>
              </div>
              <ol className="text-sm text-[#4a3525] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح سفاري.
                </li>
                <li>
                  اختر <strong>إضافة إلى الشاشة الرئيسية</strong> لفتح اللعبة بملء الشاشة.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="sarat-btn-primary h-10 w-full rounded-xl text-sm font-extrabold cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
