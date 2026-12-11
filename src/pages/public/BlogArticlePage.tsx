import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Share2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { AdSlot } from '../../components/common/AdSlot';
import blogRemittanceImg from '../../assets/images/blog_digital_remittance_1792997933531.jpg';
import aboutTeamImg from '../../assets/images/about_fintech_team_1792997932115.jpg';
import cardTitaniumImg from '../../assets/images/card_virtual_titanium_1792997932600.jpg';

interface ArticleContent {
  id: string;
  category: string;
  title: string;
  date: string;
  readTime: string;
  author: string;
  initials: string;
  role: string;
  image: string;
  imageAlt: string;
  lead: string;
  sections: { heading: string; body: string }[];
  takeawayTitle: string;
  takeawayBody: string;
  topics: string;
  ctaLabel: string;
  ctaPath: string;
}

const ARTICLES: Record<string, ArticleContent> = {
  'understanding-digital-remittance-2026': {
    id: 'understanding-digital-remittance-2026',
    category: 'Global Remittance Infrastructure',
    title: 'How Instant Clearing Corridors are Transforming Cross-Border Remittance',
    date: 'October 18, 2026',
    readTime: '6 min read',
    author: 'Dr. Tariq Al-Hassan',
    initials: 'TA',
    role: 'Head of Macro-Financial Research · Reviewed by Compliance Committee',
    image: blogRemittanceImg,
    imageAlt: 'Digital Remittance Mobile Interface and Official Payout Receipt',
    lead:
      'For over four decades, cross-border remittance was plagued by the structural friction of correspondent banking. A transfer dispatched from London or Dubai to a family in Lahore or Karachi would navigate up to four intermediate clearing banks, each levying non-transparent handling surcharges and compounding foreign exchange spread losses.',
    sections: [
      {
        heading: '1. The Shift to ISO 20022 Direct Messaging',
        body:
          'The emergence of modernized payment standards, specifically ISO 20022 and direct instant payment switches such as Pakistan’s Raast and the UK’s Faster Payments Service, has revolutionized the underlying clearing physics. Rather than batch-processing settlement queues overnight, cryptographic API endpoints validate sender liquidity and credit beneficiary IBANs in under 60 seconds.',
      },
      {
        heading: '2. Radical Transparency in Foreign Exchange',
        body:
          'Traditional money transfer operators frequently advertise "zero transfer fee" promotions while concealing a 3.5% to 5.0% margin between the interbank mid-market rate and the consumer payout rate. At ZaynoorPay, foreign exchange quotations are derived directly from mid-market liquidity pools, and the exact rate plus fixed clearing fee are locked before confirmation.',
      },
      {
        heading: '3. Ensuring Full Regulatory & AML Governance',
        body:
          'Instant speed does not compromise compliance. Every outbound and inbound remittance undergoes automated sanctions screening against OFAC, FATF, and United Nations watchlists in real time. Verified KYC tiers protect customers while delivering rapid cross-border liquidity.',
      },
    ],
    takeawayTitle: 'Key Takeaway for Remitters:',
    takeawayBody:
      'Always evaluate the net payout figure received in local currency rather than relying solely on low upfront wire fees. High-volume corridors now deliver within minutes without hidden spreads.',
    topics: 'Remittance, Fintech Architecture, ISO 20022',
    ctaLabel: 'Try Remittance Calculator →',
    ctaPath: '/international-transfers',
  },
  'double-entry-accounting-fintech': {
    id: 'double-entry-accounting-fintech',
    category: 'Engineering & Ledger Systems',
    title: 'Why Double-Entry Cryptographic Ledgers are Mandatory for Digital Wallets',
    date: 'October 12, 2026',
    readTime: '8 min read',
    author: 'Aris K. Ahmed',
    initials: 'AA',
    role: 'Chief Technology Architect · Distributed Financial Systems',
    image: aboutTeamImg,
    imageAlt: 'ZaynoorPay Fintech Engineering & Ledger Architecture Team',
    lead:
      'A production-grade wallet can never treat user balances as simple mutable integers incremented or decremented in a single table cell. Without balanced debit and credit legs, race conditions, retries, or network timeouts can silently introduce phantom funds or unexplained balance drift.',
    sections: [
      {
        heading: '1. Immutable Journal Entries Over Mutable State',
        body:
          'Every deposit, peer transfer, bill clearance, and owner fee allocation emits balanced ledger entries backed by unique idempotency keys. Instead of overwriting balances blindly, atomic server-side transactions verify available funds prior to posting debit and credit legs.',
      },
      {
        heading: '2. Zero-Discrepancy Reconciliation & Auditability',
        body:
          'Because every transaction leaves an immutable reference trace with fee breakdowns and counterparty identifiers, finance and compliance auditors can reconstruct exact multi-currency states down to the cent across USD, PKR, EUR, GBP, AED, and SAR.',
      },
      {
        heading: '3. Graceful Failure & Atomic Rollbacks',
        body:
          'When downstream mobile money gateways or bank rails experience transient disruptions, balanced ledger checkpoints guarantee that incomplete instructions roll back cleanly without stranding customer balances.',
      },
    ],
    takeawayTitle: 'Architectural Rule:',
    takeawayBody:
      'Every movement of value must have an explicit source, destination, fee leg, and unique reference hash. Auditability is built into the data model from day one.',
    topics: 'Double-Entry Ledger, FinTech Engineering, Reconciliation',
    ctaLabel: 'Explore Wallet History →',
    ctaPath: '/wallet-history',
  },
  'protecting-your-pin-totp': {
    id: 'protecting-your-pin-totp',
    category: 'Security & Defense Engineering',
    title: 'The Evolution of 2FA: From Vulnerable SMS OTPs to Hardware Security Keys',
    date: 'October 04, 2026',
    readTime: '5 min read',
    author: 'Maryam Siddiqui, CISSP',
    initials: 'MS',
    role: 'Principal Security Officer · Trust & Fraud Operations',
    image: cardTitaniumImg,
    imageAlt: 'ZaynoorPay Titanium Virtual Card and Security Infrastructure',
    lead:
      'SMS one-time passwords helped popularize consumer two-factor authentication, yet telecom SS7 routing weaknesses and social-engineered SIM-swap fraud have exposed clear limits. Modern wallets require phishing-resistant authentication factors paired with transaction-level authorization.',
    sections: [
      {
        heading: '1. Why SIM-Swapping Bypasses Legacy SMS Codes',
        body:
          'When an attacker convinces or bribes a mobile carrier representative to port a target’s phone number to a rogue SIM, inbound SMS verification codes route straight to the adversary. App-bound TOTP secrets and cryptographic keys stay resident on your physical device.',
      },
      {
        heading: '2. Transaction PIN Separation & Tiered Velocity Limits',
        body:
          'At ZaynoorPay, account login credentials are isolated from your 4-digit payout authorization PIN. Combined with daily and monthly Tier 1 and Tier 2 velocity caps, suspicious bursts trigger protective holds before settlement.',
      },
      {
        heading: '3. Proactive Card Controls & Instant Alerts',
        body:
          'Users can freeze virtual Titanium cards with a single tap, conceal sensitive card PANs/CVVs in public spaces, and review real-time withdrawal alerts directly inside Security Settings.',
      },
    ],
    takeawayTitle: 'Security Best Practice:',
    takeawayBody:
      'Enable authenticator-based 2FA in Security Settings, keep your payout PIN unique, and never share one-time verification codes with anyone claiming to be support.',
    topics: 'Cybersecurity, 2FA, Fraud Prevention',
    ctaLabel: 'Review Security Center →',
    ctaPath: '/security',
  },
};

export const BlogArticlePage: React.FC = () => {
  const { navigate, currentPath } = useApp();
  const [copied, setCopied] = useState(false);

  const slug = currentPath.split('?')[0].replace(/^\/blog\/?/, '').toLowerCase();
  const article = ARTICLES[slug] || ARTICLES['understanding-digital-remittance-2026'];

  const handleCopyShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="py-12 bg-[#F4F6FA] text-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link */}
        <button
          onClick={() => navigate('/blog')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#101A33] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Financial Education Insights</span>
        </button>

        {/* Article Container */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          {/* Metadata Header */}
          <div className="space-y-4 pb-6 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-[#850D22]">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span>Published {article.date}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readTime}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#101A33] tracking-tight leading-tight">
              {article.title}
            </h1>

            {/* Author Byline */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#101A33] text-white flex items-center justify-center font-bold text-xs">
                  {article.initials}
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-900 block">{article.author}</span>
                  <span className="text-[11px] text-slate-500">{article.role}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Peer-Reviewed</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Link Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Lead Photo */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
            <img
              src={article.image}
              alt={article.imageAlt}
              className="w-full h-80 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Article Prose */}
          <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
            <p className="text-base font-medium text-slate-900 leading-relaxed">
              {article.lead}
            </p>

            {article.sections.slice(0, 2).map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="text-xl font-bold text-[#101A33] pt-4">{sec.heading}</h2>
                <p>{sec.body}</p>
              </div>
            ))}

            <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <span className="font-bold text-[#101A33] block">{article.takeawayTitle}</span>
              <p className="text-slate-600">{article.takeawayBody}</p>
            </div>

            {article.sections.slice(2).map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h2 className="text-xl font-bold text-[#101A33] pt-4">{sec.heading}</h2>
                <p>{sec.body}</p>
              </div>
            ))}
          </div>

          {/* AdSense Prepared Insertion */}
          <AdSlot slotId="blog-article-footer" format="rectangle" />

          {/* Article Footer */}
          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-500">Topics: {article.topics}</span>
            <button
              onClick={() => navigate(article.ctaPath)}
              className="px-4 py-2 bg-[#101A33] text-white rounded-xl font-bold hover:bg-[#1B2947] transition-colors cursor-pointer"
            >
              {article.ctaLabel}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
