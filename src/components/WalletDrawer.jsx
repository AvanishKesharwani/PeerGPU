import { X, Wallet, ArrowUpRight, ArrowDownLeft, Plus } from 'lucide-react';
import { TOP_UP_PRESETS } from '../data/campusData';

/**
 * Slide-over UPI Wallet drawer opened by clicking the wallet balance pill in Navbar.
 * Shows current balance, custom quick top-up buttons (+₹100 / +₹200 / +₹500),
 * session summary metrics, and chronological transaction ledger.
 */
export default function WalletDrawer({ isOpen, onClose, walletBalance, transactions, onTopUp }) {
  if (!isOpen) return null;

  const totalSpent = transactions
    .filter((tx) => tx.type === 'debit')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalSaved = transactions.reduce((sum, tx) => sum + (tx.saved || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-[1px]">
      {/* Click outside backdrop to close */}
      <button
        type="button"
        aria-label="Close wallet drawer"
        className="flex-1 cursor-default"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Simulated UPI Wallet Ledger"
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-[#CBD5E1] bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#0F766E]/25 bg-[#F0FDFA] text-[#0F766E]">
              <Wallet className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Simulated UPI Wallet</h2>
              <p className="font-mono text-[11px] text-[#64748B]">Instant INR demo ledger</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Balance & Quick Top-Up Buttons */}
        <div className="border-b border-[#E2E8F0] p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
            Available Balance
          </p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#0F172A]">
            ₹{walletBalance.toLocaleString('en-IN')}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-[#64748B]">
                Spent This Session
              </span>
              <span className="font-mono font-semibold text-[#0F172A]">
                ₹{totalSpent.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="rounded-md border border-[#0F766E]/20 bg-[#F0FDFA] px-3 py-2">
              <span className="block text-[10px] uppercase tracking-wider text-[#0F766E]">
                Bundle Savings
              </span>
              <span className="font-mono font-semibold text-[#0F766E]">
                ₹{totalSaved.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <p className="mt-4 text-[11px] font-medium text-[#475569]">
            Add funds via simulated UPI:
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {TOP_UP_PRESETS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => onTopUp(amount)}
                className="inline-flex items-center justify-center gap-1 rounded-md border border-[#0F766E]/35 bg-[#F0FDFA] py-2 font-mono text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#0F766E] hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />₹{amount}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction History */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#334155]">
              Transaction Ledger
            </h3>
            <span className="font-mono text-[11px] text-[#64748B]">
              {transactions.length} entries
            </span>
          </div>

          <ul className="space-y-2">
            {transactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <li
                  key={tx.id}
                  className="flex items-start justify-between gap-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border ${
                        isCredit
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-[#0F172A]">{tx.label}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#64748B]">
                        {tx.time} · {tx.method}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-xs font-semibold ${
                      isCredit ? 'text-emerald-700' : 'text-[#0F172A]'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{tx.amount}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}

