import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ApiClient } from '../../services/api';
import { 
  ArrowLeft, 
  ShieldAlert, 
  CheckCircle2, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  RefreshCw 
} from 'lucide-react';

export const AdminTransactionsAuditPage: React.FC = () => {
  const { openReceipt, navigate } = useApp();
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [txList, setTxList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.getTransactions();
      if (res.success && Array.isArray(res.data)) {
        setTxList(res.data);
      }
    } catch {
      // keep fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const filtered = txList.filter((t) => {
    const matchSearch =
      (t.referenceNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.recipient || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.sender || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.title || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="py-8 bg-[#0B1224] text-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/admin')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Overview</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={loadTransactions}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href="/api/admin/export/csv?type=transactions"
              download
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Ledger CSV</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#101A33] rounded-2xl p-6 border border-slate-800 shadow-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#D6B36A] uppercase">Immutable Ledger Inspection</span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                {txList.length} Transactions in Database
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
              Transaction Monitoring & Ledger Audit
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Verify cryptographic idempotency signatures, debit/credit matching legs, and AML velocity thresholds.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search reference, recipient, title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-700 text-xs text-white rounded-xl focus:outline-hidden focus:border-[#D6B36A]"
            />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-slate-900 border border-slate-700 text-xs text-white rounded-xl focus:outline-hidden"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        <div className="bg-[#101A33] rounded-3xl p-6 border border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 font-semibold">Reference</th>
                <th className="py-3 px-3 font-semibold">Title & Type</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold">Parties</th>
                <th className="py-3 px-3 font-semibold">Timestamp</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 font-sans">
                    No transactions found matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => openReceipt(t)}
                    className="hover:bg-slate-900/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-white block">{t.referenceNumber || t.id}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{t.id}</span>
                    </td>
                    <td className="py-3.5 px-3 font-sans">
                      <div className="font-semibold text-slate-200">{t.title}</div>
                      <span className="text-[10px] font-bold text-[#D6B36A] uppercase font-mono">{t.type}</span>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px]">
                        {t.category || 'transfer'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-slate-300">
                      <span className="block text-slate-200">{t.sender || 'Zaynoor Account'}</span>
                      <span className="text-slate-500 text-[11px]">→ {t.recipient}</span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-400 tabular-nums font-mono text-[11px]">
                      {t.timestamp}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          t.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-amber-500/20 text-amber-400'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-bold tabular-nums text-white">
                      {t.currency} {Number(t.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};
