import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

export interface SubmissionRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  category?: string;
  priority?: string;
  message: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'archived';
  createdAt: string;
  ip?: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin' | 'compliance';
  tier: number;
  kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  balances: Record<string, number>;
  createdAt: string;
}

export interface TransactionRecord {
  id: string;
  type: string;
  title: string;
  amount: number;
  currency: string;
  fee: number;
  netAmount: number;
  recipient: string;
  sender?: string;
  recipientAccount?: string;
  status: 'completed' | 'pending' | 'failed' | 'reversed';
  timestamp: string;
  category: string;
  referenceNumber: string;
  note?: string;
}

export interface KycRecord {
  id: string;
  userId: string;
  fullName: string;
  documentType: string;
  idNumber: string;
  dob?: string;
  address?: string;
  status: 'pending' | 'verified' | 'rejected';
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface TicketRecord {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  lastUpdated: string;
  messages: Array<{
    id: string;
    sender: 'user' | 'support' | 'system';
    senderName: string;
    text: string;
    timestamp: string;
  }>;
}

export interface DatabaseSchema {
  submissions: SubmissionRecord[];
  users: UserRecord[];
  transactions: TransactionRecord[];
  kyc_requests: KycRecord[];
  tickets: TicketRecord[];
}

// Initial seed if file is missing
const DEFAULT_DB: DatabaseSchema = {
  submissions: [],
  users: [
    {
      id: 'usr_zaynoor_founder',
      name: 'Zaynoor Founder',
      email: 'mobigags@gmail.com',
      phone: '+92 300 8492019',
      role: 'admin',
      tier: 3,
      kycStatus: 'verified',
      balances: { USD: 148250.0, PKR: 41280000.0, EUR: 15000.0, GBP: 12000.0, AED: 50000.0, SAR: 35000.0 },
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr_zaynoor_8829',
      name: 'Aris K. Ahmed',
      email: 'aris.ahmed@example.com',
      phone: '+1 (555) 382-9014',
      role: 'customer',
      tier: 2,
      kycStatus: 'verified',
      balances: { USD: 14875.5, PKR: 685000, EUR: 3240.0, GBP: 2150.0, AED: 8400.0, SAR: 5600.0 },
      createdAt: '2025-01-15T00:00:00.000Z',
    },
  ],
  transactions: [
    {
      id: 'tx_992140',
      type: 'send',
      title: 'Transfer to Farhan Tariq',
      amount: 320.0,
      currency: 'USD',
      fee: 0.5,
      netAmount: 320.5,
      recipient: 'Farhan Tariq (ZN-7712)',
      sender: 'Aris K. Ahmed',
      status: 'completed',
      timestamp: '2026-10-25 18:24',
      category: 'transfer',
      referenceNumber: 'ZN-REF-20261025-99214',
      note: 'Consulting milestone clearance',
    },
  ],
  kyc_requests: [],
  tickets: [],
};

class DatabaseManager {
  private inMemoryCache: DatabaseSchema | null = null;

  constructor() {
    this.ensureInitialized();
  }

  private ensureInitialized() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
      }
    } catch (err) {
      console.error('[DB] Failed initializing database directory:', err);
    }
  }

  public read(): DatabaseSchema {
    try {
      this.ensureInitialized();
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      this.inMemoryCache = JSON.parse(content);
      return this.inMemoryCache as DatabaseSchema;
    } catch (err) {
      console.error('[DB] Error reading database.json:', err);
      return this.inMemoryCache || DEFAULT_DB;
    }
  }

  public write(data: DatabaseSchema): boolean {
    try {
      this.ensureInitialized();
      this.inMemoryCache = data;
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
      return true;
    } catch (err) {
      console.error('[DB] Error writing to database.json:', err);
      return false;
    }
  }

  // --- SUBMISSIONS CRUD ---
  public getSubmissions(): SubmissionRecord[] {
    const db = this.read();
    return db.submissions || [];
  }

  public addSubmission(entry: Omit<SubmissionRecord, 'id' | 'createdAt' | 'status'> & Partial<SubmissionRecord>): SubmissionRecord {
    const db = this.read();
    const newEntry: SubmissionRecord = {
      id: entry.id || `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: entry.name,
      email: entry.email,
      phone: entry.phone || '',
      subject: entry.subject,
      category: entry.category || 'inquiry',
      priority: entry.priority || 'medium',
      message: entry.message,
      status: entry.status || 'pending',
      createdAt: entry.createdAt || new Date().toISOString(),
      ip: entry.ip || '127.0.0.1',
    };
    db.submissions.unshift(newEntry);
    this.write(db);
    return newEntry;
  }

  public updateSubmission(id: string, updates: Partial<SubmissionRecord>): SubmissionRecord | null {
    const db = this.read();
    const index = db.submissions.findIndex((s) => s.id === id);
    if (index === -1) return null;
    db.submissions[index] = { ...db.submissions[index], ...updates };
    this.write(db);
    return db.submissions[index];
  }

  public deleteSubmission(id: string): boolean {
    const db = this.read();
    const initialLen = db.submissions.length;
    db.submissions = db.submissions.filter((s) => s.id !== id);
    if (db.submissions.length !== initialLen) {
      this.write(db);
      return true;
    }
    return false;
  }

  // --- USERS CRUD ---
  public getUsers(): UserRecord[] {
    const db = this.read();
    return db.users || [];
  }

  public addUser(user: Partial<UserRecord> & { name: string; email: string }): UserRecord {
    const db = this.read();
    const newUser: UserRecord = {
      id: user.id || `usr_${Date.now()}`,
      name: user.name,
      email: user.email.toLowerCase(),
      phone: user.phone || '',
      role: user.role || 'customer',
      tier: user.tier || 1,
      kycStatus: user.kycStatus || 'pending',
      balances: user.balances || { USD: 0, PKR: 0, EUR: 0, GBP: 0, AED: 0, SAR: 0 },
      createdAt: user.createdAt || new Date().toISOString(),
    };
    db.users.push(newUser);
    this.write(db);
    return newUser;
  }

  public updateUser(id: string, updates: Partial<UserRecord>): UserRecord | null {
    const db = this.read();
    const index = db.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    db.users[index] = { ...db.users[index], ...updates };
    this.write(db);
    return db.users[index];
  }

  public deleteUser(id: string): boolean {
    const db = this.read();
    const initialLen = db.users.length;
    db.users = db.users.filter((u) => u.id !== id);
    if (db.users.length !== initialLen) {
      this.write(db);
      return true;
    }
    return false;
  }

  // --- TRANSACTIONS CRUD ---
  public getTransactions(): TransactionRecord[] {
    const db = this.read();
    return db.transactions || [];
  }

  public addTransaction(tx: Omit<TransactionRecord, 'id' | 'timestamp'> & Partial<TransactionRecord>): TransactionRecord {
    const db = this.read();
    const newTx: TransactionRecord = {
      id: tx.id || `tx_${Date.now()}`,
      type: tx.type,
      title: tx.title,
      amount: tx.amount,
      currency: tx.currency,
      fee: tx.fee || 0,
      netAmount: tx.netAmount || tx.amount,
      recipient: tx.recipient,
      sender: tx.sender || 'Zaynoor Account',
      recipientAccount: tx.recipientAccount,
      status: tx.status || 'completed',
      timestamp: tx.timestamp || new Date().toISOString().replace('T', ' ').slice(0, 16),
      category: tx.category || 'general',
      referenceNumber: tx.referenceNumber || `REF-${Date.now()}`,
      note: tx.note,
    };
    db.transactions.unshift(newTx);
    this.write(db);
    return newTx;
  }

  public updateTransaction(id: string, updates: Partial<TransactionRecord>): TransactionRecord | null {
    const db = this.read();
    const index = db.transactions.findIndex((t) => t.id === id);
    if (index === -1) return null;
    db.transactions[index] = { ...db.transactions[index], ...updates };
    this.write(db);
    return db.transactions[index];
  }

  // --- KYC REQUESTS CRUD ---
  public getKycRequests(): KycRecord[] {
    const db = this.read();
    return db.kyc_requests || [];
  }

  public addKycRequest(kyc: Omit<KycRecord, 'id' | 'submittedAt' | 'status'> & Partial<KycRecord>): KycRecord {
    const db = this.read();
    const newKyc: KycRecord = {
      id: kyc.id || `kyc_${Date.now()}`,
      userId: kyc.userId,
      fullName: kyc.fullName,
      documentType: kyc.documentType,
      idNumber: kyc.idNumber,
      dob: kyc.dob,
      address: kyc.address,
      status: kyc.status || 'pending',
      submittedAt: kyc.submittedAt || new Date().toISOString(),
    };
    db.kyc_requests.unshift(newKyc);
    this.write(db);
    return newKyc;
  }

  public setKycStatus(id: string, status: 'verified' | 'rejected', reviewer: string, reason?: string): KycRecord | null {
    const db = this.read();
    const index = db.kyc_requests.findIndex((k) => k.id === id);
    if (index === -1) return null;
    db.kyc_requests[index].status = status;
    db.kyc_requests[index].reviewedBy = reviewer;
    db.kyc_requests[index].reviewedAt = new Date().toISOString();
    if (reason) db.kyc_requests[index].rejectionReason = reason;

    // Sync with user's profile kycStatus
    const userId = db.kyc_requests[index].userId;
    const userIndex = db.users.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      db.users[userIndex].kycStatus = status;
      if (status === 'verified') db.users[userIndex].tier = 2;
    }

    this.write(db);
    return db.kyc_requests[index];
  }

  // --- SUPPORT TICKETS CRUD ---
  public getTickets(): TicketRecord[] {
    const db = this.read();
    return db.tickets || [];
  }

  public addTicket(ticket: Omit<TicketRecord, 'id' | 'createdAt' | 'lastUpdated' | 'status' | 'messages'>, initialMsg: string): TicketRecord {
    const db = this.read();
    const newTicket: TicketRecord = {
      id: `TIC-${Math.floor(100000 + Math.random() * 900000)}`,
      subject: ticket.subject,
      category: ticket.category,
      priority: ticket.priority,
      status: 'open',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      lastUpdated: new Date().toISOString().replace('T', ' ').slice(0, 16),
      messages: [
        {
          id: `msg_${Date.now()}`,
          sender: 'user',
          senderName: 'Customer',
          text: initialMsg,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
        },
      ],
    };
    db.tickets.unshift(newTicket);
    this.write(db);
    return newTicket;
  }

  public replyTicket(id: string, sender: 'support' | 'user', senderName: string, text: string): TicketRecord | null {
    const db = this.read();
    const ticket = db.tickets.find((t) => t.id === id);
    if (!ticket) return null;
    ticket.messages.push({
      id: `msg_${Date.now()}`,
      sender,
      senderName,
      text,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
    });
    ticket.lastUpdated = new Date().toISOString().replace('T', ' ').slice(0, 16);
    if (sender === 'support' && ticket.status === 'open') {
      ticket.status = 'in_progress';
    }
    this.write(db);
    return ticket;
  }

  // --- STATS AGGREGATOR ---
  public getStats() {
    const db = this.read();
    const totalVolumeUsd = db.transactions.reduce((acc, tx) => {
      if (tx.currency === 'USD') return acc + tx.amount;
      if (tx.currency === 'PKR') return acc + tx.amount / 278.4;
      return acc + tx.amount;
    }, 0);

    return {
      totalSubmissions: db.submissions.length,
      pendingSubmissions: db.submissions.filter((s) => s.status === 'pending').length,
      totalUsers: db.users.length,
      totalTransactions: db.transactions.length,
      totalVolumeUsd: Math.round(totalVolumeUsd * 100) / 100,
      pendingKycCount: db.kyc_requests.filter((k) => k.status === 'pending').length,
      openTicketsCount: db.tickets.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
      lastUpdated: new Date().toISOString(),
    };
  }

  // --- CSV EXPORTER ---
  public exportCsv(type: 'submissions' | 'users' | 'transactions'): string {
    const db = this.read();
    if (type === 'submissions') {
      const headers = ['ID', 'Name', 'Email', 'Phone', 'Subject', 'Category', 'Priority', 'Status', 'Date', 'IP'];
      const rows = db.submissions.map((s) => [
        `"${s.id}"`,
        `"${s.name.replace(/"/g, '""')}"`,
        `"${s.email}"`,
        `"${s.phone || ''}"`,
        `"${s.subject.replace(/"/g, '""')}"`,
        `"${s.category || ''}"`,
        `"${s.priority || ''}"`,
        `"${s.status}"`,
        `"${s.createdAt}"`,
        `"${s.ip || ''}"`,
      ]);
      return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n') + '\r\n';
    }

    if (type === 'users') {
      const headers = ['User ID', 'Name', 'Email', 'Phone', 'Role', 'Tier', 'KYC Status', 'USD Balance', 'PKR Balance', 'Created At'];
      const rows = db.users.map((u) => [
        `"${u.id}"`,
        `"${u.name.replace(/"/g, '""')}"`,
        `"${u.email}"`,
        `"${u.phone || ''}"`,
        `"${u.role}"`,
        `"${u.tier}"`,
        `"${u.kycStatus}"`,
        `"${u.balances?.USD || 0}"`,
        `"${u.balances?.PKR || 0}"`,
        `"${u.createdAt}"`,
      ]);
      return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n') + '\r\n';
    }

    // Default: Transactions
    const headers = ['Tx ID', 'Type', 'Title', 'Amount', 'Currency', 'Fee', 'Net Amount', 'Recipient', 'Status', 'Timestamp', 'Reference'];
    const rows = db.transactions.map((t) => [
      `"${t.id}"`,
      `"${t.type}"`,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.amount}"`,
      `"${t.currency}"`,
      `"${t.fee}"`,
      `"${t.netAmount}"`,
      `"${t.recipient.replace(/"/g, '""')}"`,
      `"${t.status}"`,
      `"${t.timestamp}"`,
      `"${t.referenceNumber}"`,
    ]);
    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n') + '\r\n';
  }
}

export const dbManager = new DatabaseManager();
