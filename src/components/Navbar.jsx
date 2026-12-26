import { Wallet, Plus, Server, Laptop, BookOpen } from 'lucide-react';
import { PROTOTYPE_NOTICE, TOP_UP_AMOUNT } from '../data/campusData';

// Tab definitions kept here so labels and icons stay in sync.
const NAV_TABS = [
  { id: 'rent', label: 'Rent a GPU', icon: Server },
  { id: 'host', label: 'Host a GPU', icon: Laptop },
  { id: 'pricing', label: 'Pricing & Architecture', icon: BookOpen },
];

/**
 * Top navigation bar shared across all three views.
 * Includes the subtle MVP notice, PeerGPU wordmark, tab switcher, and simulated UPI wallet.
 */
export default function Navbar({ activeTab, onTabChange, walletBalance, onTopUp, lastTopUpNote }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      {/* Subtle honest notice bar */}
      <div className="border-b border-[#E2E8F0] bg-[#F1F5F9] px-4 py-1.5 text-center">
        <p className="text-[11px] font-medium tracking-wide text-[#475569]">
          {PROTOTYPE_NOTICE}
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 lg:flex-nowrap lg:py-0 lg:h-16">
          {/* PeerGPU Wordmark (clean geometric SVG mark + text) */}
          <button
            type="button"
            onClick={() => onTabChange('rent')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#0F766E]/20 bg-[#0F766E] text-white">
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

          {/* Primary 3-Tab Navigation (desktop inline) */}
          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full items-center gap-1 border-t border-[#E2E8F0] pt-2.5 lg:order-2 lg:w-auto lg:border-t-0 lg:pt-0 lg:h-full"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors sm:text-sm lg:flex-none lg:h-full lg:rounded-none lg:px-4 ${
                    isActive
                      ? 'bg-[#F0FDFA] text-[#0F766E] lg:bg-transparent'
                      : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="hidden h-4 w-4 sm:block" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="hidden lg:block absolute inset-x-2 bottom-0 h-0.5 bg-[#0F766E]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Simulated UPI Wallet Pill & Top-Up Action */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <div className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5">
              <Wallet className="h-3.5 w-3.5 text-[#0F766E]" />
              <span className="hidden text-xs text-[#64748B] sm:inline">UPI Wallet</span>
              <span className="font-mono text-sm font-semibold text-[#0F172A]">
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              type="button"
              onClick={onTopUp}
              className="inline-flex items-center gap-1 rounded-md border border-[#0F766E] bg-[#0F766E] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#115E59] whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Top Up ₹{TOP_UP_AMOUNT} (UPI)</span>
            </button>

            {lastTopUpNote && (
              <span className="hidden xl:inline font-mono text-[11px] text-[#0F766E]">
                {lastTopUpNote}
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

