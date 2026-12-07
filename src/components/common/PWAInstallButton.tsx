import React, { useState } from 'react';
import { Download, Share2, PlusSquare, X, CheckCircle, Smartphone, Copy, Check } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useApp } from '../../context/AppContext';

export const PWAInstallButton: React.FC<{ variant?: 'header' | 'footer' | 'banner' }> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const { language, setAppMode } = useApp();
  const isUrdu = language === 'ur';

  const appShareUrl = typeof window !== 'undefined'
    ? window.location.origin
    : 'https://ais-pre-kw42mufrh4jkhu4b6h6fgd-787765763288.asia-east1.run.app';

  // If already running in standalone/installed mode, hide install prompt
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuideModal(true);
  };

  const handleCopyUrl = () => {
    navigator.clipboard?.writeText(appShareUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const modal = showGuideModal ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#101A33] border border-slate-700 p-6 text-white shadow-2xl relative space-y-4">
        <button
          onClick={() => setShowGuideModal(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close install guide"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#C8102E] to-[#850D22] border border-[#D6B36A]/40 flex items-center justify-center font-black text-[#D6B36A] text-xl">
            Z
          </div>
          <div>
            <h3 className="font-bold text-base">
              {isUrdu ? 'ZaynoorPay موبائل ایپ انسٹال کریں' : 'Install ZaynoorPay App'}
            </h3>
            <p className="text-xs text-slate-400">
              {isUrdu ? 'Android، iPhone اور Desktop پر مفت انسٹال کریں' : 'Works offline on Android, iPhone, and Desktop'}
            </p>
          </div>
        </div>

        {isIOS ? (
          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-800/70 border border-slate-700">
              <Share2 className="w-4 h-4 text-[#D6B36A] mt-0.5 shrink-0" />
              <span>1. Tap the <strong>Share</strong> icon in your Safari browser toolbar.</span>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-800/70 border border-slate-700">
              <PlusSquare className="w-4 h-4 text-[#D6B36A] mt-0.5 shrink-0" />
              <span>2. Scroll down and tap <strong>Add to Home Screen</strong>.</span>
            </div>
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-800/70 border border-slate-700">
              <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <span>3. Launch ZaynoorPay directly from your Home Screen like a native app.</span>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs text-slate-300">
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-800/70 border border-slate-700">
              <Download className="w-4 h-4 text-[#D6B36A] mt-0.5 shrink-0" />
              <span>
                {isUrdu
                  ? '1. موبائل یا کروم براؤزر کے مینو (⋮) میں جا کر "Install App" یا "Add to Home Screen" پر کلک کریں۔'
                  : '1. Open this link in Chrome / Edge and click "Install App" (or browser menu ⋮ → Add to Home Screen).'}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-slate-300 truncate">{appShareUrl}</span>
              <button
                onClick={handleCopyUrl}
                className="px-2.5 py-1 rounded-lg bg-[#D6B36A] text-[#101A33] font-bold text-[10px] shrink-0 flex items-center gap-1 cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            onClick={() => {
              setShowGuideModal(false);
              setAppMode('mobile_app');
            }}
            className="flex-1 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#850D22] font-bold text-white text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-[#D6B36A]" />
            <span>{isUrdu ? 'ابھی موبائل ایپ کھولیں' : 'Launch Mobile App Now'}</span>
          </button>
          <button
            onClick={() => setShowGuideModal(false)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-slate-200 text-xs transition cursor-pointer"
          >
            {isUrdu ? 'بند کریں' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (variant === 'header') {
    return (
      <>
        <button
          onClick={handleInstallClick}
          title={isUrdu ? 'ایپ انسٹال کریں' : 'Install ZaynoorPay Mobile & Desktop App'}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-[#D6B36A] to-amber-500 hover:brightness-105 text-[#101A33] shadow-sm transition cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden xl:inline">{isUrdu ? 'ایپ انسٹال کریں' : 'Install App'}</span>
          <span className="xl:hidden">{isUrdu ? 'ایپ' : 'Get App'}</span>
        </button>
        {modal}
      </>
    );
  }

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D6B36A] hover:bg-[#e3c481] text-[#101A33] font-bold text-xs transition shadow-md cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>{isUrdu ? 'اینڈرائیڈ، آئی فون اور ڈیسک ٹاپ ایپ انسٹال کریں' : 'Install Mobile & Desktop App (PWA)'}</span>
      </button>
      {modal}
    </>
  );
};
