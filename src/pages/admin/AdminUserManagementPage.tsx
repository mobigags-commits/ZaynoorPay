import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ApiClient } from '../../services/api';
import { 
  Search, 
  ShieldCheck, 
  UserX, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowLeft,
  Plus,
  Trash2,
  FileSpreadsheet,
  RefreshCw,
  X
} from 'lucide-react';

export const AdminUserManagementPage: React.FC = () => {
  const { navigate, adminApproveKyc } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [userList, setUserList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'customer',
    tier: 1,
    kycStatus: 'pending',
  });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.getUsers();
      if (res.success && Array.isArray(res.data)) {
        setUserList(res.data);
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleToggleFreeze = async (id: string, currentStatus?: string) => {
    const nextStatus = currentStatus === 'frozen' ? 'active' : 'frozen';
    const res = await ApiClient.updateUser(id, { status: nextStatus });
    if (res.success) {
      setUserList((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
      );
      showToast(`User status updated to ${nextStatus}.`);
    }
  };

  const handleApproveKyc = async (id: string) => {
    const res = await ApiClient.updateUser(id, { kycStatus: 'verified', tier: 3 });
    if (res.success) {
      setUserList((prev) =>
        prev.map((u) => (u.id === id ? { ...u, kycStatus: 'verified', tier: 3 } : u))
      );
      adminApproveKyc(id);
      showToast('User KYC verified and upgraded to Tier 3.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    const res = await ApiClient.deleteUser(id);
    if (res.success) {
      setUserList((prev) => prev.filter((u) => u.id !== id));
      setConfirmDeleteId(null);
      showToast('User account deleted from database.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newUser.name.trim() || !newUser.email.trim()) {
      setFormError('Please enter both Full Name and Email Address.');
      return;
    }

    const res = await ApiClient.addUser(newUser);
    if (res.success) {
      setShowAddModal(false);
      setNewUser({
        name: '',
        email: '',
        phone: '',
        role: 'customer',
        tier: 1,
        kycStatus: 'pending',
      });
      await loadUsers();
      showToast('Customer account created and saved to permanent database.');
    } else {
      setFormError(res.error || 'Failed to create customer record.');
    }
  };

  const filtered = userList.filter((u) =>
    (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.id || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="py-8 bg-[#0B1224] text-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Navigation & Actions */}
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
              onClick={loadUsers}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href="/api/admin/export/csv?type=users"
              download
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </a>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#D6B36A] hover:bg-[#c4a157] text-[#101A33] font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Customer</span>
            </button>
          </div>
        </div>

        {/* Toast */}
        {toastMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#101A33] rounded-2xl p-6 border border-slate-800 shadow-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#D6B36A] uppercase">Regulatory Desk</span>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                {userList.length} Total Users in Database
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
              User & Identity Management
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect citizen dossiers, authorize Tier 3 commercial limits, or enforce compliance freezes.
            </p>
          </div>
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search user ID, name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 text-xs text-white rounded-xl focus:outline-hidden focus:border-[#D6B36A]"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-[#101A33] rounded-3xl p-6 border border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 font-semibold">User ID & Name</th>
                <th className="py-3 px-3 font-semibold">Contact</th>
                <th className="py-3 px-3 font-semibold">Role & Tier</th>
                <th className="py-3 px-3 font-semibold">KYC Status</th>
                <th className="py-3 px-3 font-semibold">Account Status</th>
                <th className="py-3 px-3 font-semibold text-right">USD Balance</th>
                <th className="py-3 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No users found matching search.
                  </td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/60 transition">
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-white">{u.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{u.id}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="text-slate-300 font-mono">{u.email}</div>
                      <div className="text-[10px] text-slate-500">{u.phone || 'No phone'}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-[#D6B36A]">
                        Tier {u.tier || 1} • {u.role || 'customer'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.kycStatus === 'verified'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : u.kycStatus === 'pending'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {(u.kycStatus || 'pending').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.status === 'frozen'
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-emerald-500/20 text-emerald-400'
                        }`}
                      >
                        {(u.status || 'active').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-white">
                      ${(u.balances?.USD || u.balanceUsd || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {u.kycStatus !== 'verified' && (
                          <button
                            onClick={() => handleApproveKyc(u.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold text-[10px] transition cursor-pointer"
                            title="Approve KYC"
                          >
                            Approve KYC
                          </button>
                        )}
                        <button
                          onClick={() => handleToggleFreeze(u.id, u.status)}
                          className={`px-2.5 py-1 rounded-lg font-semibold text-[10px] transition cursor-pointer ${
                            u.status === 'frozen'
                              ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                          }`}
                        >
                          {u.status === 'frozen' ? 'Unfreeze' : 'Freeze'}
                        </button>
                        {confirmDeleteId === u.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(u.id)}
                            className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition cursor-pointer"
                            title="Delete user"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add User Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-md rounded-2xl bg-[#101A33] border border-slate-700 p-6 shadow-2xl relative space-y-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-bold text-base text-white">Create New Customer Account</h3>

              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Full Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Role</label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    >
                      <option value="customer">Customer</option>
                      <option value="admin">Administrator</option>
                      <option value="compliance">Compliance Officer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Initial Tier</label>
                    <select
                      value={newUser.tier}
                      onChange={(e) => setNewUser({ ...newUser, tier: Number(e.target.value) })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    >
                      <option value="1">Tier 1 ($500 limit)</option>
                      <option value="2">Tier 2 ($5,000 limit)</option>
                      <option value="3">Tier 3 (Institutional)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D6B36A] text-[#101A33] font-bold rounded-lg shadow-md"
                  >
                    Create in Database
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
