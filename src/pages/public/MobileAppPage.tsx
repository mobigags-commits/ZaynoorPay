import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PWAInstallButton } from '../../components/common/PWAInstallButton';
import {
  Smartphone,
  Download,
  ShieldCheck,
  Zap,
  QrCode,
  WifiOff,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  Share2,
  PlusSquare,
  Monitor,
} from 'lucide-react';

export const MobileAppPage: React.FC = () => {
  const { setAppMode, language } = useApp();
  const isUrdu = language === 'ur';
  const [copied, setCopied] = useState(false);

  const liveUrl = 'https://ais-pre-kw42mufrh4jkhu4b6h6fgd-787765763288.asia-east1.run.app';

  const handleCopy = () => {
    navigator.clipboard?.writeText(liveUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="py-12 bg-[#0B1224] text-white min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

        {/* Hero Section */}
        <div className="bg-gradient-to-br from-[#C8102E] via-[#850D22] to-[#101A33] rounded-3xl p-8 sm:p-12 border border-white/15 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#D6B36A]">
              <Smartphone className="w-4 h-4" />
              <span>{isUrdu ? 'اینڈرائیڈ، آئی فون اور ڈیسک ٹاپ ایپ' : 'ZaynoorPay Mobile & Desktop App (PWA)'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {isUrdu
                ? 'ZaynoorPay ایپ اب اپنے موبائل اور کمپیوٹر میں انسٹال کریں'
                : 'Install ZaynoorPay Mobile App on Any Device'}
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {isUrdu
                ? 'بغیر پلے اسٹور یا ایپ اسٹور کے فیس کے، براہِ راست اپنے اینڈرائیڈ، آئی فون یا کمپیوٹر کی ہوم اسکرین پر مکمل آف لائن سپورٹ، ڈپازٹ، ودڈرا، کیو آر اسکین اور اونر ارننگ ایپ انسٹال کریں۔'
                : 'Get the native standalone app experience directly on Android, iPhone, iPad, Windows, and macOS — complete with instant deposits, withdrawals, QR pay, offline mode, and owner treasury access.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <PWAInstallButton variant="banner" />

              <button
                onClick={() => setAppMode('mobile_app')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs border border-white/20 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D6B36A]" />
                <span>{isUrdu ? 'موبائل ایپ ابھی چلائیں' : 'Launch Interactive Mobile App'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#101A33]/90 rounded-2xl p-6 border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#D6B36A] uppercase tracking-wider">
                {isUrdu ? 'فون پر کھولنے کا لنک' : 'Direct Mobile Install Link'}
              </span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                HTTPS VERIFIED
              </span>
            </div>

            <p className="text-xs text-slate-300">
              {isUrdu
                ? 'اپنے موبائل کے کروم یا سفاری براؤزر میں یہ لنک کھول کر Add to Home Screen پر کلک کریں:'
                : 'Open this link on your phone Chrome or Safari browser and tap "Install App" or "Add to Home Screen":'}
            </p>

            <div className="p-3 rounded-xl bg-[#0B1224] border border-slate-700 flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-slate-200 truncate">{liveUrl}</span>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-[#D6B36A] text-[#101A33] font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Android Chrome Ready</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>iOS Safari Home Screen</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Offline Cache Active</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Zero Storage Bloat (&lt;2MB)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Step-by-Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#101A33] rounded-2xl p-6 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold">Android (Chrome / Edge)</h2>
            <ol className="text-xs text-slate-400 space-y-2 list-decimal list-inside">
              <li>Open ZaynoorPay in Google Chrome on your Android phone.</li>
              <li>Tap the <strong>Install App</strong> button in the top bar (or menu ⋮).</li>
              <li>Confirm <strong>Install</strong> to add the ZaynoorPay app icon to your phone.</li>
            </ol>
          </div>

          <div className="bg-[#101A33] rounded-2xl p-6 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#D6B36A]/20 text-[#D6B36A] flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold">iPhone &amp; iPad (iOS Safari)</h2>
            <ol className="text-xs text-slate-400 space-y-2 list-decimal list-inside">
              <li>Open the ZaynoorPay link in Safari browser.</li>
              <li>Tap the <strong>Share</strong> icon at the bottom of Safari.</li>
              <li>Tap <PlusSquare className="w-3.5 h-3.5 inline text-[#D6B36A]" /> <strong>Add to Home Screen</strong> to install.</li>
            </ol>
          </div>

          <div className="bg-[#101A33] rounded-2xl p-6 border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#C8102E]/20 text-[#C8102E] flex items-center justify-center">
              <Monitor className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold">Windows &amp; Mac Desktop</h2>
            <ol className="text-xs text-slate-400 space-y-2 list-decimal list-inside">
              <li>Open in Chrome, Edge, or Brave on your laptop/PC.</li>
              <li>Click the <strong>Install App</strong> icon in the address bar or header.</li>
              <li>Launch ZaynoorPay in its own dedicated standalone desktop window.</li>
            </ol>
          </div>
        </div>

        {/* App Capabilities Highlight */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Zap, title: 'Instant Transfers', desc: 'Send, deposit & withdraw in seconds' },
            { icon: QrCode, title: 'QR Contactless', desc: 'Scan & pay or receive via Zaynoor QR' },
            { icon: WifiOff, title: 'Offline Support', desc: 'Service Worker cached app shell' },
            { icon: ShieldCheck, title: 'Biometric & 2FA', desc: 'Hardware-grade wallet protection' },
          ].map((f, idx) => (
            <div key={idx} className="bg-[#101A33] p-5 rounded-2xl border border-slate-800 space-y-2">
              <f.icon className="w-5 h-5 text-[#D6B36A]" />
              <h3 className="font-bold text-sm">{f.title}</h3>
              <p className="text-xs text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
