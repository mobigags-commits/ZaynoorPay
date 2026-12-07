import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ApiClient } from '../../services/api';
import { 
  Inbox, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus, 
  Eye, 
  RefreshCw, 
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  X,
  FileSpreadsheet
} from 'lucide-react';

export const AdminSubmissionsPage: React.FC = () => {
  const { navigate, language } = useApp();
  const isUrdu = language === 'ur';

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSub, setSelectedSub] = useState<any | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // New Submission Form State
  const [newForm, setNewForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    category: 'inquiry',
    priority: 'medium',
    message: '',
  });

  const loadSubmissions = async () => {
    setLoading(true);
    try {
      const res = await ApiClient.getSubmissions();
      if (res.success && Array.isArray(res.data)) {
        setSubmissions(res.data);
      }
    } catch {
      // Keep existing
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    const res = await ApiClient.updateSubmission(id, { status: newStatus });
    if (res.success) {
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
      );
      if (selectedSub?.id === id) {
        setSelectedSub((prev: any) => ({ ...prev, status: newStatus }));
      }
      showToast(`Submission marked as ${newStatus}.`);
    }
  };

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  const handleDelete = async (id: string) => {
    const res = await ApiClient.deleteSubmission(id);
    if (res.success) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      if (selectedSub?.id === id) setSelectedSub(null);
      setConfirmDeleteId(null);
      showToast('Record deleted permanently from database.');
    }
  };

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!newForm.name.trim() || !newForm.email.trim() || !newForm.message.trim()) {
      setFormError('Please enter Name, Email, and Message.');
      return;
    }

    const res = await ApiClient.submitContact(newForm);
    if (res.success) {
      setShowAddModal(false);
      setNewForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: 'inquiry',
        priority: 'medium',
        message: '',
      });
      await loadSubmissions();
      showToast('Inquiry added and synchronized to database.');
    } else {
      setFormError(res.error || 'Failed to save inquiry.');
    }
  };

  const filtered = submissions.filter((s) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (s.name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.subject || '').toLowerCase().includes(q) ||
      (s.message || '').toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="py-8 bg-[#0B1224] text-slate-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#101A33] rounded-2xl p-6 border border-slate-800 shadow-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition cursor-pointer"
              title="Return to Admin Console"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-[#D6B36A] text-[#101A33] font-mono px-2 py-0.5 rounded font-bold">
                  DATABASE SYNC
                </span>
                <span className="text-xs text-slate-400">Public Forms & Inquiries</span>
              </div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
                Form Submissions & Messages
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadSubmissions}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition flex items-center gap-2 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            <a
              href="/api/admin/export/csv?type=submissions"
              download
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </a>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#D6B36A] hover:bg-[#c4a157] text-[#101A33] font-bold text-xs flex items-center gap-2 shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Inquiry</span>
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle className="w-4 h-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-[#101A33] rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Submissions</span>
            <div className="text-2xl font-black text-white font-mono mt-1">{submissions.length}</div>
          </div>
          <div className="p-4 bg-[#101A33] rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-amber-400">Pending Review</span>
            <div className="text-2xl font-black text-amber-400 font-mono mt-1">
              {submissions.filter((s) => s.status === 'pending').length}
            </div>
          </div>
          <div className="p-4 bg-[#101A33] rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-emerald-400">Resolved / Processed</span>
            <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
              {submissions.filter((s) => s.status === 'resolved').length}
            </div>
          </div>
          <div className="p-4 bg-[#101A33] rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-blue-400">Corporate & High Priority</span>
            <div className="text-2xl font-black text-blue-400 font-mono mt-1">
              {submissions.filter((s) => s.priority === 'high' || s.category === 'business').length}
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#101A33] p-4 rounded-xl border border-slate-800">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, email, subject, keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-[#D6B36A]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-xs text-white rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#D6B36A]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-[#101A33] rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Subject & Message</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      No form submissions found matching your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/50 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{item.email}</div>
                        {item.phone && <div className="text-[10px] text-slate-500">{item.phone}</div>}
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-slate-200 truncate">{item.subject}</div>
                        <div className="text-[11px] text-slate-400 truncate">{item.message}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300">
                          {item.category || 'inquiry'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.priority === 'urgent'
                              ? 'bg-rose-500/20 text-rose-400'
                              : item.priority === 'high'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {item.priority || 'medium'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-[11px] text-slate-400 font-mono whitespace-nowrap">
                        {item.createdAt?.slice(0, 10)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === 'resolved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : item.status === 'reviewed'
                              ? 'bg-blue-500/20 text-blue-300'
                              : item.status === 'archived'
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedSub(item)}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition"
                            title="View Full Submission"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {item.status !== 'resolved' && (
                            <button
                              onClick={() => handleStatusUpdate(item.id, 'resolved')}
                              className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 transition"
                              title="Mark as Resolved"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(item.id)}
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
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition cursor-pointer"
                              title="Delete Permanently"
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
        </div>

        {/* Modal: View Full Submission Details */}
        {selectedSub && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-xl rounded-2xl bg-[#101A33] border border-slate-700 p-6 shadow-2xl relative space-y-4">
              <button
                onClick={() => setSelectedSub(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D6B36A] flex items-center justify-center font-black text-[#101A33] text-lg">
                  {selectedSub.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">{selectedSub.name}</h3>
                  <p className="text-xs text-slate-400">{selectedSub.email} • {selectedSub.phone || 'No phone'}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subject: <strong className="text-white">{selectedSub.subject}</strong></span>
                  <span>IP: <code className="text-[#D6B36A]">{selectedSub.ip || '127.0.0.1'}</code></span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Date: {selectedSub.createdAt}</span>
                  <span>Category: <strong className="text-slate-200">{selectedSub.category}</strong></span>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap">
                {selectedSub.message}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Status:</span>
                  <select
                    value={selectedSub.status}
                    onChange={(e) => handleStatusUpdate(selectedSub.id, e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-xs text-white rounded-lg px-2.5 py-1.5 focus:outline-hidden"
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${selectedSub.email}?subject=Re: ${encodeURIComponent(selectedSub.subject)}`}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Reply via Email</span>
                  </a>
                  <button
                    onClick={() => handleDelete(selectedSub.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600/30 hover:bg-rose-600 text-rose-200 text-xs font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Log New Submission */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
            <div className="w-full max-w-lg rounded-2xl bg-[#101A33] border border-slate-700 p-6 shadow-2xl relative space-y-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-bold text-base text-white">Log New Customer Inquiry / Submission</h3>

              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateSubmission} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Customer Name *</label>
                    <input
                      type="text"
                      required
                      value={newForm.name}
                      onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={newForm.email}
                      onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={newForm.phone}
                      onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select
                      value={newForm.category}
                      onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
                      className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    >
                      <option value="inquiry">General Inquiry</option>
                      <option value="transaction">Transaction Issue</option>
                      <option value="business">Corporate Partner</option>
                      <option value="kyc">KYC Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Subject</label>
                  <input
                    type="text"
                    value={newForm.subject}
                    onChange={(e) => setNewForm({ ...newForm, subject: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Message Content *</label>
                  <textarea
                    rows={3}
                    required
                    value={newForm.message}
                    onChange={(e) => setNewForm({ ...newForm, message: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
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
                    Commit to Database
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
