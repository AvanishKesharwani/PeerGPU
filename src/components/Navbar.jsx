import { Wallet, Plus, Server, Laptop, BookOpen, Tag, Activity } from 'lucide-react';
import { PROTOTYPE_NOTICE, TOP_UP_AMOUNT } from '../data/campusData';

const NAV_TABS = [
  { id: 'rent', label: 'Rent a GPU', icon: Server },
  { id: 'host', label: 'Host a GPU', icon: Laptop },
  { id: 'simulation', label: 'Live Simulation', icon: Activity },
  { id: 'pricing', label: 'Pricing & Architecture', icon: BookOpen },
];

/**
 * Top navigation bar shared across all three views.
 * Clicking the wallet pill opens the simulated UPI Wallet ledger drawer.
 */
export default function Navbar({
  activeTab,
  onTabChange,
  walletBalance,
  onTopUp,
  onOpenWallet,
  hasActiveJob,
  examBundleActive,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      {/* Subtle honest notice bar */}
      <div className="border-b border-[#E2E8F0] bg-[#F1F5F9] px-4 py-1.5 text-center">
        <p className="text-[11px] font-medium tracking-wide text-[#475569]">
          {PROTOTYPE_NOTICE}
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 lg:h-16 lg:flex-nowrap lg:py-0">
          {/* PeerGPU Wordmark (clean geometric SVG mark + text) */}
          <button
            type="button"
            onClick={() => onTabChange('rent')}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85 focus:outline-none cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#0F766E]/20 bg-[#0F766E] text-white shadow-xs">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="7" height="7" />
                <rect x="13" y="4" width="7" height="7" />
                <rect x="4" y="13" width="7" height="7" />
                <rect x="13" y="13" width="7" height="7" fill="currentColor" fillOpacity="0.25" />
              </svg>
            </span>
            <div className="leading-tight">
              <span className="block text-[15px] font-semibold tracking-tight text-[#0F172A]">
                PeerGPU
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                Campus Compute Grid
              </span>
            </div>
          </button>

          {/* Primary 3-Tab Navigation */}
          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-[#E2E8F0] pt-2.5 lg:order-2 lg:h-full lg:w-auto lg:overflow-visible lg:border-t-0 lg:pt-0"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative flex shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:px-3 sm:text-sm lg:h-full lg:flex-none lg:rounded-none lg:px-3.5 cursor-pointer ${
                    isActive
                      ? 'bg-[#F0FDFA] text-[#0F766E] lg:bg-transparent'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" />
                  <span>{tab.label}</span>
                  {tab.id === 'rent' && hasActiveJob && (
                    <span
                      title="Training job active"
                      className="h-2 w-2 rounded-full bg-emerald-500 animate-status-pulse"
                    />
                  )}
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 hidden h-0.5 bg-[#0F766E] lg:block" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Simulated UPI Wallet Pill (opens ledger drawer) & Quick Top-Up */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            {examBundleActive && (
              <span className="hidden items-center gap-1 rounded border border-[#0F766E]/25 bg-[#F0FDFA] px-2 py-1 font-mono text-[10px] font-semibold text-[#0F766E] xl:inline-flex">
                <Tag className="h-3 w-3" />
                Exam -20% Active
              </span>
            )}

            <button
              type="button"
              onClick={onOpenWallet}
              title="Open UPI Wallet ledger"
              className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 transition-colors hover:border-[#0F766E]/50 hover:bg-white cursor-pointer"
            >
              <Wallet className="h-3.5 w-3.5 text-[#0F766E]" />
              <span className="hidden text-xs text-[#64748B] sm:inline">UPI Wallet</span>
              <span className="font-mono text-sm font-semibold text-[#0F172A]">
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTopUp(TOP_UP_AMOUNT)}
              className="inline-flex items-center gap-1 rounded-md border border-[#0F766E] bg-[#0F766E] px-2.5 py-1.5 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#115E59] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Top Up ₹{TOP_UP_AMOUNT} (UPI)</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
