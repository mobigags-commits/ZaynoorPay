import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../brand/Logo';
import { ApiClient } from '../../services/api';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import {
  Send,
  CreditCard,
  QrCode,
  User,
  Bell,
  ArrowUpRight,
  ArrowDownLeft,
  Smartphone,
  Eye,
  EyeOff,
  ChevronRight,
  CheckCircle,
  X,
  Maximize2,
  Minimize2,
  Download,
  Zap,
  ShieldCheck,
  Sparkles,
  Lock,
  Unlock,
  ArrowLeft,
  AlertCircle,
} from 'lucide-react';
import { CurrencyCode } from '../../types';

export const MobileAppSimulator: React.FC = () => {
  const {
    user,
    transactions,
    performTransaction,
    openReceipt,
    setAppMode,
    language,
    setLanguage,
    ownerWallet,
    ownerDeposit,
    ownerWithdraw,
    navigate,
  } = useApp();

  const { isInstallable, isInstalled, install } = usePWAInstall();

  const [activeTab, setActiveTab] = useState<'home' | 'transfers' | 'qr' | 'cards' | 'profile'>('home');
  const [fullScreenApp, setFullScreenApp] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 640 ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as unknown as { standalone?: boolean })?.standalone === true
    );
  });

  const [balanceVisible, setBalanceVisible] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>('USD');

  // In-App Bottom Sheets ('none' | 'send' | 'deposit' | 'withdraw' | 'owner')
  const [activeSheet, setActiveSheet] = useState<'none' | 'send' | 'deposit' | 'withdraw' | 'owner'>('none');
  const [sheetError, setSheetError] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Send Form
  const [recipient, setRecipient] = useState('');
  const [sendAmount, setSendAmount] = useState('');

  // Deposit Form
  const [depositRail, setDepositRail] = useState('JazzCash');
  const [depositAmount, setDepositAmount] = useState('');
  const [depositRef, setDepositRef] = useState('0300-8492019');

  // Withdraw Form
  const [withdrawRail, setWithdrawRail] = useState('JazzCash');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAccount, setWithdrawAccount] = useState('0300-8492019');

  // Owner Treasury Quick Action
  const [ownerWdAmt, setOwnerWdAmt] = useState('500');
  const [ownerWdRail, setOwnerWdRail] = useState('HBL Corporate Settlement');

  // Virtual Card Controls
  const [cardFrozen, setCardFrozen] = useState(false);
  const [showCardDetails, setShowCardDetails] = useState(false);

  // Mobile Topup State
  const [topupCarrier, setTopupCarrier] = useState('Jazz');
  const [topupPhone, setTopupPhone] = useState('0300-8492019');
  const [topupAmount, setTopupAmount] = useState('10');

  // QR Scan Simulator State
  const [isScanning, setIsScanning] = useState(false);

  const isUrdu = language === 'ur';

  const showToast = (msg: string) => {
    setErrorNotice('');
    setSuccessNotice(msg);
    setTimeout(() => setSuccessNotice(''), 4000);
  };

  const showErrorToast = (msg: string) => {
    setSuccessNotice('');
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(''), 4500);
  };

  const handleQuickSend = (e: React.FormEvent) => {
    e.preventDefault();
    setSheetError('');
    const numAmount = parseFloat(sendAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setSheetError(isUrdu ? 'درست رقم درج کریں۔' : 'Please enter a valid amount.');
      return;
    }
    if (!recipient.trim()) {
      setSheetError(isUrdu ? 'وصول کنندہ کا نام یا آئی ڈی درج کریں۔' : 'Please enter recipient identifier.');
      return;
    }

    const res = performTransaction({
      type: 'send',
      amount: numAmount,
      currency: selectedCurrency,
      recipient,
      category: 'transfer',
      note: 'ZaynoorPay Mobile App Transfer',
      customFee: 0.25,
    });

    if (res.success) {
      showToast(`Sent ${selectedCurrency} ${numAmount} to ${recipient}!`);
      setSendAmount('');
      setRecipient('');
      setActiveSheet('none');
    } else {
      setSheetError(res.error || 'Transaction failed');
    }
  };

  const handleMobileDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSheetError('');
    const numAmount = parseFloat(depositAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setSheetError(isUrdu ? 'براہ کرم 0 سے بڑی رقم درج کریں۔' : 'Enter a deposit amount greater than zero.');
      return;
    }
    setSubmitting(true);
    const res = performTransaction({
      type: 'add_money',
      amount: numAmount,
      currency: selectedCurrency,
      recipient: `${user.name} Mobile Wallet`,
      category: 'deposit',
      note: `Mobile App Deposit via ${depositRail} (${depositRef})`,
      customFee: 0,
    });

    if (res.success) {
      await ApiClient.submitDeposit({
        amount: numAmount,
        currency: selectedCurrency,
        method: depositRail,
        referenceNumber: `APP-DEP-${Date.now().toString().slice(-6)}`,
        proofSlipNote: `Mobile App deposit from ${depositRef}`,
      });
      showToast(`Deposited ${selectedCurrency} ${numAmount.toLocaleString()} via ${depositRail}!`);
      setDepositAmount('');
      setActiveSheet('none');
    } else {
      setSheetError(res.error || 'Deposit failed');
    }
    setSubmitting(false);
  };

  const handleMobileWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setSheetError('');
    const numAmount = parseFloat(withdrawAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setSheetError(isUrdu ? 'براہ کرم درست رقم درج کریں۔' : 'Enter a valid withdrawal amount.');
      return;
    }
    if (!withdrawAccount.trim()) {
      setSheetError(isUrdu ? 'اکاؤنٹ یا موبائل نمبر درج کریں۔' : 'Destination account/number required.');
      return;
    }

    setSubmitting(true);
    const res = performTransaction({
      type: 'withdraw',
      amount: numAmount,
      currency: selectedCurrency,
      recipient: `${withdrawRail} (${withdrawAccount})`,
      recipientAccount: withdrawAccount,
      category: 'withdrawal',
      note: `Mobile App Cashout via ${withdrawRail}`,
      customFee: 0,
    });

    if (res.success) {
      await ApiClient.submitWithdrawal({
        amount: numAmount,
        currency: selectedCurrency,
        method: withdrawRail,
        recipientAccount: withdrawAccount,
        pinCode: '2026',
      });
      showToast(`Withdrew ${selectedCurrency} ${numAmount.toLocaleString()} to ${withdrawRail}!`);
      setWithdrawAmount('');
      setActiveSheet('none');
    } else {
      setSheetError(res.error || 'Withdrawal failed');
    }
    setSubmitting(false);
  };

  const handleOwnerQuickWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setSheetError('');
    const num = parseFloat(ownerWdAmt);
    if (isNaN(num) || num <= 0) {
      setSheetError('Enter valid payout amount.');
      return;
    }
    const res = ownerWithdraw({
      amount: num,
      currency: 'USD',
      method: ownerWdRail,
      account: 'Verified Founder Payout Account',
    });
    if (res.success) {
      showToast(`Owner payout of $${num.toLocaleString()} dispatched!`);
      setActiveSheet('none');
    } else {
      setSheetError(res.error || 'Payout failed');
    }
  };

  const handleMobileTopup = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(topupAmount);
    if (!Number.isFinite(num) || num <= 0) {
      showErrorToast(isUrdu ? 'درست رقم درج کریں۔' : 'Enter a valid recharge amount greater than zero.');
      return;
    }
    if (!topupPhone.trim()) {
      showErrorToast(isUrdu ? 'موبائل نمبر درج کریں۔' : 'Enter a valid mobile phone number.');
      return;
    }
    const res = performTransaction({
      type: 'mobile_topup',
      amount: num,
      currency: 'USD',
      recipient: `${topupCarrier} (${topupPhone})`,
      category: 'mobile',
      note: `Mobile App ${topupCarrier} Recharge`,
    });
    if (res.success) {
      showToast(`Recharged ${topupCarrier} ${topupPhone} ($${num.toFixed(2)})`);
    } else {
      showErrorToast(res.error || 'Mobile recharge failed');
    }
  };

  const handleSimulateQrScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const res = performTransaction({
        type: 'merchant_qr',
        amount: 22.5,
        currency: 'USD',
        recipient: 'Metro Express Market (Till #812)',
        category: 'merchant',
        note: 'Mobile App QR Scan payment',
      });
      if (res.success) {
        showToast('QR Merchant Payment Completed ($22.50)!');
      } else {
        showErrorToast(res.error || 'QR Merchant Payment failed');
      }
    }, 1500);
  };

  const appViewport = (
    <div
      className={`w-full h-full bg-[#101A33] flex flex-col relative text-slate-100 select-none overflow-hidden ${
        fullScreenApp ? 'min-h-screen max-w-md mx-auto sm:border-x sm:border-slate-800' : 'rounded-[44px]'
      }`}
    >
      {/* Top Status / App Bar */}
      {!fullScreenApp ? (
        <div className="pt-2 px-6 flex items-center justify-between text-[11px] font-semibold text-slate-300 z-30">
          <span>9:41</span>
          <div className="w-24 h-5 bg-black rounded-full mx-auto flex items-center justify-end px-2 gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700" />
          </div>
          <div className="flex items-center gap-1.5 text-[10px]">
            <span>5G</span>
            <div className="w-4 h-2 border border-slate-300 rounded-xs p-0.5 flex items-center">
              <div className="w-full h-full bg-emerald-400 rounded-xs" />
            </div>
          </div>
        </div>
      ) : (
        <div className="px-4 py-2.5 bg-[#0B1224] border-b border-slate-800 flex items-center justify-between text-xs z-30">
          <div className="flex items-center gap-2">
            <Logo variant="icon" size="sm" />
            <span className="font-extrabold tracking-tight text-white">ZaynoorPay App</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
              LIVE
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isInstallable && !isInstalled && (
              <button
                onClick={install}
                className="px-2.5 py-1 rounded-lg bg-[#D6B36A] text-[#101A33] font-bold text-[10px] flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Install</span>
              </button>
            )}
            <button
              onClick={() => setFullScreenApp(false)}
              className="hidden sm:flex p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              title="Phone Frame View"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setAppMode('web')}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-semibold cursor-pointer"
            >
              {isUrdu ? 'ویب موڈ' : 'Web'}
            </button>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      {successNotice && (
        <div className="absolute top-12 left-3 right-3 z-40 bg-emerald-600 text-white p-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span className="truncate font-medium">{successNotice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="absolute top-12 left-3 right-3 z-40 bg-rose-600 text-white p-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="truncate font-medium">{errorNotice}</span>
        </div>
      )}

      {/* Main Scrollable App Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-6">
        {activeTab === 'home' && (
          <>
            {/* App Greeting Header */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <Logo variant="icon" size="sm" />
                <div>
                  <span className="text-[10px] text-slate-400 block leading-tight">
                    {isUrdu ? 'خوش آمدید،' : 'Welcome back,'}
                  </span>
                  <span className="text-xs font-bold text-white">{user.name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')}
                  className="text-[10px] bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-md text-[#D6B36A] font-semibold cursor-pointer"
                >
                  {language === 'en' ? 'اردو' : 'EN'}
                </button>
                <button
                  onClick={() => {
                    setAppMode('web');
                    navigate('/notifications');
                  }}
                  className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center relative cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="w-3.5 h-3.5 text-slate-300" />
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#C8102E] rounded-full" />
                </button>
              </div>
            </div>

            {/* Balance Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#C8102E] via-[#850D22] to-[#101A33] border border-white/15 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-white/80">
                <div className="flex items-center gap-1.5">
                  <span>{isUrdu ? 'دستیاب بیلنس' : 'Available Balance'}</span>
                  <button
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    aria-label="Toggle visibility"
                    className="cursor-pointer"
                  >
                    {balanceVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <select
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
                  className="bg-black/30 border border-white/20 text-white text-[11px] rounded-lg px-2 py-0.5 focus:outline-hidden"
                >
                  <option value="USD">USD ($)</option>
                  <option value="PKR">PKR (Rs)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="AED">AED (د.إ)</option>
                  <option value="SAR">SAR (﷼)</option>
                </select>
              </div>

              <div className="mt-2">
                <h3 className="text-2xl font-black tracking-tight text-white tabular-nums">
                  {balanceVisible ? (
                    <>
                      {selectedCurrency}{' '}
                      {(user.balances[selectedCurrency] || 0).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </>
                  ) : (
                    '••••••••'
                  )}
                </h3>
              </div>

              <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-[10px] text-white/75">
                <span>Tier {user.tier} Verified</span>
                <span className="font-mono text-[#D6B36A]">Ref: ZN-{user.id.slice(4, 9)}</span>
              </div>
            </div>

            {/* 4 Primary Action Buttons (All Functional In-App!) */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <button
                onClick={() => {
                  setSheetError('');
                  setActiveSheet('send');
                }}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-[#C8102E] flex items-center justify-center text-white">
                  <Send className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium text-slate-200">{isUrdu ? 'بھیجیں' : 'Send'}</span>
              </button>

              <button
                onClick={() => {
                  setSheetError('');
                  setActiveSheet('deposit');
                }}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                  <ArrowDownLeft className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium text-slate-200">{isUrdu ? 'ڈپازٹ' : 'Deposit'}</span>
              </button>

              <button
                onClick={() => {
                  setSheetError('');
                  setActiveSheet('withdraw');
                }}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-[#D6B36A] flex items-center justify-center text-[#101A33]">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium text-slate-200">{isUrdu ? 'ودڈرا' : 'Withdraw'}</span>
              </button>

              <button
                onClick={() => setActiveTab('qr')}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-[#D6B36A]">
                  <QrCode className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-medium text-slate-200">{isUrdu ? 'کیو آر' : 'Scan QR'}</span>
              </button>
            </div>

            {/* Virtual Card Preview */}
            <div className="p-3 rounded-xl bg-[#1B2947] border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#D6B36A]/20 rounded-lg text-[#D6B36A]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-white block">Titanium Virtual Debit</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    •••• 3456 | {cardFrozen ? 'FROZEN' : 'Active'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('cards')}
                className="text-xs text-[#D6B36A] font-medium flex items-center cursor-pointer"
              >
                Manage <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Owner Earnings & Treasury In-App Banner */}
            <div
              onClick={() => {
                setSheetError('');
                setActiveSheet('owner');
              }}
              className="p-3 rounded-xl bg-gradient-to-r from-[#D6B36A]/20 via-[#101A33] to-[#C8102E]/20 border border-[#D6B36A]/40 cursor-pointer hover:border-[#D6B36A] transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#D6B36A] text-[#101A33] flex items-center justify-center font-black text-sm">
                  $
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-white">
                      {isUrdu ? 'اونر ارننگ و والٹ' : 'Owner Treasury & Earnings'}
                    </span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                      Zero Inv
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-300">
                    USD ${ownerWallet.balances.USD.toLocaleString()} • Tap to Withdraw
                  </span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#D6B36A]" />
            </div>

            {/* Recent Activity List */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-white">
                  {isUrdu ? 'حالیہ ٹرانزیکشنز' : 'Recent Transactions'}
                </span>
                <button
                  onClick={() => setActiveTab('transfers')}
                  className="text-[#D6B36A] text-[11px] cursor-pointer"
                >
                  {isUrdu ? 'مزید خدمات' : 'Bills & Topup'}
                </button>
              </div>

              <div className="space-y-2">
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    onClick={() => openReceipt(tx)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-between cursor-pointer border border-white/5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          tx.type === 'receive' || tx.type === 'add_money'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {tx.type === 'receive' || tx.type === 'add_money' ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div>
                        <span className="text-xs font-medium text-white block truncate max-w-[140px]">
                          {tx.recipient}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {tx.timestamp.slice(5)}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-xs font-bold tabular-nums font-mono ${
                          tx.type === 'receive' || tx.type === 'add_money'
                            ? 'text-emerald-400'
                            : 'text-white'
                        }`}
                      >
                        {tx.type === 'receive' || tx.type === 'add_money' ? '+' : '-'}
                        {tx.currency} {tx.amount.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB: Transfers, Bills & Mobile Top-Ups */}
        {activeTab === 'transfers' && (
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-white">
              {isUrdu ? 'ادائیگیاں، بلز اور موبائل لوڈ' : 'Transfers, Bills & Mobile Load'}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setSheetError('');
                  setActiveSheet('send');
                }}
                className="py-2.5 bg-[#C8102E] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Money</span>
              </button>
              <button
                onClick={() => {
                  setSheetError('');
                  setActiveSheet('deposit');
                }}
                className="py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
                <span>Add Cash</span>
              </button>
            </div>

            {/* Mobile Top-Up Card */}
            <form onSubmit={handleMobileTopup} className="p-3 bg-white/5 rounded-xl border border-white/10 space-y-2.5 text-xs">
              <div className="flex items-center gap-1.5 text-[#D6B36A] font-bold">
                <Zap className="w-3.5 h-3.5" />
                <span>Instant Mobile Recharge</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={topupCarrier}
                  onChange={(e) => setTopupCarrier(e.target.value)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                >
                  <option value="Jazz">Jazz 4G</option>
                  <option value="Zong">Zong 4G</option>
                  <option value="Telenor">Telenor</option>
                  <option value="Ufone">Ufone</option>
                </select>
                <input
                  type="number"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  placeholder="USD"
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                />
              </div>
              <input
                type="text"
                value={topupPhone}
                onChange={(e) => setTopupPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#D6B36A] text-[#101A33] font-bold cursor-pointer"
              >
                Recharge Now
              </button>
            </form>

            {/* Quick Bill Actions */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">Quick Utility Clearances</span>
              {[
                { name: 'LESCO Electricity', fee: 142.0, cat: 'Electricity' },
                { name: 'SNGPL Sui Gas', fee: 45.0, cat: 'Gas' },
                { name: 'PTCL Smart Broadband', fee: 38.0, cat: 'Internet' },
              ].map((b, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-medium text-white block">{b.name}</span>
                    <span className="text-[10px] text-slate-400">{b.cat}</span>
                  </div>
                  <button
                    onClick={() => {
                      const res = performTransaction({
                        type: 'bill_payment',
                        amount: b.fee,
                        currency: 'USD',
                        recipient: b.name,
                        category: 'utility',
                        note: `${b.cat} bill clearance`,
                      });
                      if (res.success) {
                        showToast(`Paid ${b.name}!`);
                      } else {
                        showErrorToast(res.error || 'Bill payment failed');
                      }
                    }}
                    className="px-2.5 py-1 bg-[#101A33] border border-[#D6B36A]/50 text-[#D6B36A] text-[11px] rounded-lg font-semibold cursor-pointer"
                  >
                    Pay ${b.fee}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: QR Code Scan */}
        {activeTab === 'qr' && (
          <div className="space-y-4 pt-2 text-center">
            <h3 className="text-sm font-bold text-white">Contactless QR Payments</h3>

            <div className="p-4 bg-white rounded-2xl max-w-[200px] mx-auto shadow-md">
              <div className="w-40 h-40 bg-slate-900 rounded-lg p-2 flex items-center justify-center relative overflow-hidden">
                <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-current">
                  <rect x="5" y="5" width="25" height="25" rx="4" />
                  <rect x="9" y="9" width="17" height="17" fill="#101A33" />
                  <rect x="13" y="13" width="9" height="9" />
                  <rect x="70" y="5" width="25" height="25" rx="4" />
                  <rect x="74" y="9" width="17" height="17" fill="#101A33" />
                  <rect x="78" y="13" width="9" height="9" />
                  <rect x="5" y="70" width="25" height="25" rx="4" />
                  <rect x="9" y="74" width="17" height="17" fill="#101A33" />
                  <rect x="13" y="78" width="9" height="9" />
                  <circle cx="50" cy="50" r="10" fill="#D6B36A" />
                  <rect x="36" y="20" width="6" height="16" />
                  <rect x="56" y="24" width="8" height="8" />
                  <rect x="44" y="72" width="12" height="6" />
                  <rect x="72" y="52" width="8" height="18" />
                </svg>
              </div>
              <span className="text-[10px] text-slate-800 font-mono mt-2 block font-bold">
                ZN-PAY-{user.id.slice(4, 9)}
              </span>
            </div>

            <p className="text-[11px] text-slate-400">
              Show this QR to receive funds or scan any merchant QR code to pay instantly.
            </p>

            <button
              onClick={handleSimulateQrScan}
              disabled={isScanning}
              className="w-full py-2.5 bg-[#D6B36A] text-[#101A33] rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              {isScanning ? 'Scanning EMV Terminal...' : 'Simulate Camera POS Scan ($22.50)'}
            </button>
          </div>
        )}

        {/* TAB: Cards */}
        {activeTab === 'cards' && (
          <div className="space-y-4 pt-2">
            <h3 className="text-sm font-bold text-white">Payment Cards</h3>

            <div
              className={`p-4 rounded-2xl border shadow-xl space-y-4 transition-all ${
                cardFrozen
                  ? 'bg-slate-900 border-rose-500/40 opacity-75'
                  : 'bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 border-[#D6B36A]/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-widest text-[#D6B36A] uppercase font-bold">
                  ZAYNOORPAY TITANIUM
                </span>
                <span className="text-xs font-bold text-white">{cardFrozen ? 'FROZEN' : 'VISA'}</span>
              </div>

              <div className="w-8 h-6 bg-gradient-to-r from-amber-200 to-amber-400 rounded-sm" />

              <div className="text-center font-mono text-sm tracking-wider text-slate-100 font-semibold">
                {showCardDetails ? '4123 8810 9920 3456' : '4123 •••• •••• 3456'}
              </div>

              <div className="flex justify-between items-end text-[10px] text-slate-400">
                <div>
                  <span className="block text-[8px] uppercase">Cardholder</span>
                  <span className="text-slate-200 font-medium">{user.name}</span>
                </div>
                <div>
                  <span className="block text-[8px] uppercase">CVV / Exp</span>
                  <span className="text-slate-200 font-medium">
                    {showCardDetails ? '812 · 10/29' : '••• · 10/29'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => setShowCardDetails(!showCardDetails)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {showCardDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showCardDetails ? 'Hide Numbers' : 'Reveal Card'}</span>
              </button>
              <button
                onClick={() => {
                  setCardFrozen(!cardFrozen);
                  showToast(!cardFrozen ? 'Card temporarily frozen.' : 'Card reactivated.');
                }}
                className={`p-2.5 rounded-xl border font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  cardFrozen
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                }`}
              >
                {cardFrozen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{cardFrozen ? 'Unfreeze Card' : 'Freeze Card'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB: Profile & Owner Controls */}
        {activeTab === 'profile' && (
          <div className="space-y-3 pt-2">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-[#C8102E] mx-auto flex items-center justify-center text-xl font-bold text-white border-2 border-[#D6B36A]">
                {user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <h4 className="text-sm font-bold text-white mt-1.5">{user.name}</h4>
              <span className="text-[10px] text-slate-400">{user.email}</span>
            </div>

            <div className="p-3 bg-white/5 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">KYC Status</span>
                <span className="text-emerald-400 font-semibold uppercase">{user.kycStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Account Tier</span>
                <span className="text-[#D6B36A] font-semibold">Tier {user.tier} Verified</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Owner Earnings Balance</span>
                <span className="text-emerald-400 font-mono font-bold">
                  ${ownerWallet.balances.USD.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setSheetError('');
                setActiveSheet('owner');
              }}
              className="w-full py-2.5 bg-[#D6B36A] text-[#101A33] text-xs rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Owner Earnings & Payouts</span>
            </button>

            <button
              onClick={() => {
                setAppMode('web');
                navigate('/admin');
              }}
              className="w-full py-2 bg-white/10 hover:bg-white/15 text-xs text-white rounded-xl font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#D6B36A]" />
              <span>Open Admin Web Console</span>
            </button>

            <button
              onClick={() => setAppMode('web')}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Switch to Desktop Web View
            </button>
          </div>
        )}
      </div>

      {/* IN-APP BOTTOM SHEETS */}
      {activeSheet !== 'none' && (
        <div className="absolute inset-0 bg-black/75 backdrop-blur-xs z-50 flex flex-col justify-end">
          <div className="bg-[#101A33] border-t border-slate-700 rounded-t-3xl p-5 space-y-3 text-slate-200 max-h-[85%] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                {activeSheet === 'send' && 'Send Money'}
                {activeSheet === 'deposit' && 'Deposit Funds into Wallet'}
                {activeSheet === 'withdraw' && 'Withdraw Funds'}
                {activeSheet === 'owner' && 'Owner Zero-Investment Treasury'}
              </h4>
              <button onClick={() => setActiveSheet('none')} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {sheetError && (
              <p className="text-[11px] text-rose-300 bg-rose-500/20 border border-rose-500/30 p-2 rounded-lg">
                {sheetError}
              </p>
            )}

            {activeSheet === 'send' && (
              <form onSubmit={handleQuickSend} className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Recipient (Phone or Zaynoor ID)</label>
                  <input
                    type="text"
                    placeholder="e.g. Farhan Tariq or ZN-7712"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Amount ({selectedCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={sendAmount}
                    onChange={(e) => setSendAmount(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#C8102E] hover:bg-[#850D22] text-white rounded-xl font-bold cursor-pointer"
                >
                  Confirm & Send Funds
                </button>
              </form>
            )}

            {activeSheet === 'deposit' && (
              <form onSubmit={handleMobileDeposit} className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Deposit Method</label>
                  <select
                    value={depositRail}
                    onChange={(e) => setDepositRail(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="JazzCash">JazzCash Instant</option>
                    <option value="EasyPaisa">EasyPaisa Wallet</option>
                    <option value="Raast / Bank Transfer">Raast / Bank Transfer</option>
                    <option value="Visa / Mastercard">Debit / Credit Card</option>
                    <option value="Binance USDT TRC-20">USDT (TRC-20)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Sender Account / Mobile</label>
                  <input
                    type="text"
                    value={depositRef}
                    onChange={(e) => setDepositRef(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Deposit Amount ({selectedCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 500"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer"
                >
                  {submitting ? 'Processing Deposit...' : 'Confirm Instant Deposit'}
                </button>
              </form>
            )}

            {activeSheet === 'withdraw' && (
              <form onSubmit={handleMobileWithdraw} className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Payout Method</label>
                  <select
                    value={withdrawRail}
                    onChange={(e) => setWithdrawRail(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="JazzCash">JazzCash Mobile Account</option>
                    <option value="EasyPaisa">EasyPaisa Account</option>
                    <option value="HBL / Bank Raast">Bank IBAN / Raast</option>
                    <option value="USDT TRC-20">Binance USDT (TRC-20)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Destination Account / IBAN</label>
                  <input
                    type="text"
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Withdraw Amount ({selectedCurrency})</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 200"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-[#D6B36A] hover:bg-[#c5a259] text-[#101A33] rounded-xl font-bold cursor-pointer"
                >
                  {submitting ? 'Dispatching Cashout...' : 'Withdraw Instantly (Zero Fee)'}
                </button>
              </form>
            )}

            {activeSheet === 'owner' && (
              <form onSubmit={handleOwnerQuickWithdraw} className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-[#D6B36A]/30 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Available Owner Treasury:</span>
                    <span className="font-mono font-bold text-emerald-400">
                      ${ownerWallet.balances.USD.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Zero-Investment All-Time:</span>
                    <span className="font-mono font-bold text-[#D6B36A]">
                      ${ownerWallet.totalEarnedAllTimeUsd.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Payout Account</label>
                  <select
                    value={ownerWdRail}
                    onChange={(e) => setOwnerWdRail(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="HBL Corporate Settlement">HBL Corporate Settlement</option>
                    <option value="JazzCash Direct Merchant Wallet">JazzCash Merchant Wallet</option>
                    <option value="EasyPaisa Master Account">EasyPaisa Master Account</option>
                    <option value="Binance USDT (TRC-20)">Binance USDT (TRC-20)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">Amount (USD)</label>
                  <input
                    type="number"
                    value={ownerWdAmt}
                    onChange={(e) => setOwnerWdAmt(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#D6B36A] text-[#101A33] font-bold rounded-xl cursor-pointer"
                  >
                    Withdraw Profit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      ownerDeposit({ amount: 250, currency: 'USD', source: 'Owner App Top-Up' });
                      showToast('Deposited $250 to Owner Treasury!');
                      setActiveSheet('none');
                    }}
                    className="px-3 py-2.5 bg-emerald-600 text-white font-bold rounded-xl cursor-pointer"
                  >
                    +$250
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Bottom App Navigation Bar */}
      <div className="bg-[#0B1224] border-t border-slate-800 px-3 py-2 flex items-center justify-between text-[10px] text-slate-400">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 cursor-pointer ${
            activeTab === 'home' ? 'text-[#D6B36A] font-bold' : 'hover:text-white'
          }`}
        >
          <div className="w-4 h-4 flex items-center justify-center">
            <Logo variant="icon" size="sm" />
          </div>
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveTab('transfers')}
          className={`flex flex-col items-center gap-1 cursor-pointer ${
            activeTab === 'transfers' ? 'text-[#D6B36A] font-bold' : 'hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Pay & Bills</span>
        </button>

        <button
          onClick={() => setActiveTab('qr')}
          className="flex flex-col items-center -mt-4 bg-[#C8102E] text-white p-2.5 rounded-full shadow-lg hover:scale-105 transition-transform cursor-pointer"
          aria-label="Scan QR"
        >
          <QrCode className="w-5 h-5" />
        </button>

        <button
          onClick={() => setActiveTab('cards')}
          className={`flex flex-col items-center gap-1 cursor-pointer ${
            activeTab === 'cards' ? 'text-[#D6B36A] font-bold' : 'hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Cards</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 cursor-pointer ${
            activeTab === 'profile' ? 'text-[#D6B36A] font-bold' : 'hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile</span>
        </button>
      </div>

      {!fullScreenApp && (
        <div className="pb-1 pt-0.5 flex justify-center bg-[#0B1224]">
          <div className="w-32 h-1 bg-white/20 rounded-full" />
        </div>
      )}
    </div>
  );

  // Full-Screen Mobile App Mode
  if (fullScreenApp) {
    return (
      <div className="min-h-screen bg-[#0B1224] flex flex-col">
        {appViewport}
      </div>
    );
  }

  // Interactive Phone Frame Mode on Desktop
  return (
    <div className="py-10 px-4 flex flex-col items-center justify-center min-h-[calc(100vh-5rem)] bg-slate-900 text-white">
      <div className="text-center max-w-lg mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D6B36A]/20 text-[#D6B36A] text-xs font-semibold mb-2">
          <Smartphone className="w-3.5 h-3.5" />
          <span>ZaynoorPay Installable Mobile App (Android · iOS · Desktop)</span>
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          {isUrdu ? 'زینور پے موبائل ایپ' : 'ZaynoorPay Mobile Wallet App'}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {isUrdu
            ? 'اب براہِ راست ایپ کے اندر ڈپازٹ، ودڈرا، بل ادائیگی، موبائل لوڈ، کیو آر اسکین اور اونر ارننگ استعمال کریں۔'
            : 'Use Deposit, Withdraw, Send, Utility Bills, Mobile Load, QR Pay, and Owner Earnings directly inside the mobile app.'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
          <button
            onClick={() => setFullScreenApp(true)}
            className="px-3.5 py-1.5 text-xs font-bold text-[#101A33] bg-[#D6B36A] hover:bg-[#e3c481] rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'فل اسکرین ایپ موڈ' : 'Full-Screen App Mode'}</span>
          </button>

          {isInstallable && !isInstalled && (
            <button
              onClick={install}
              className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'فون میں انسٹال کریں' : 'Install on Device'}</span>
            </button>
          )}

          <button
            onClick={() => setAppMode('web')}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ویب سائٹ پر واپس جائیں' : 'Back to Website'}</span>
          </button>
        </div>
      </div>

      {/* Smartphone Hardware Frame */}
      <div className="relative w-[375px] h-[780px] bg-black rounded-[52px] p-3.5 shadow-2xl ring-1 ring-white/20 shadow-black/80">
        <div className="absolute -left-[5px] top-28 w-[3px] h-9 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-[5px] top-42 w-[3px] h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -left-[5px] top-58 w-[3px] h-12 bg-slate-700 rounded-l-sm" />
        <div className="absolute -right-[5px] top-36 w-[3px] h-16 bg-slate-700 rounded-r-sm" />
        {appViewport}
      </div>
    </div>
  );
};
