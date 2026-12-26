import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  BatteryCharging,
  Thermometer,
  Power,
  IndianRupee,
} from 'lucide-react';
import {
  HOST_GPU_TIERS,
  HOST_PAYOUT_PERCENT,
  PLATFORM_FEE_PERCENT,
  RECENT_HOST_SESSIONS,
} from '../data/campusData';

/**
 * Tab 2 — "Host a GPU" (Gaming Laptop Owner Dashboard)
 * Lets students with gaming laptops toggle sharing availability, set thermal &
 * battery protection controls, estimate monthly INR side income, and review
 * recent UPI payout logs.
 */
export default function HostTab() {
  const [isSharing, setIsSharing] = useState(true);
  const [maxTempCutoff, setMaxTempCutoff] = useState(75);
  const [batteryProtection, setBatteryProtection] = useState(true);
  const [idleHoursPerDay, setIdleHoursPerDay] = useState(8);
  const [selectedTierId, setSelectedTierId] = useState(HOST_GPU_TIERS[4].id); // RTX 4060 default

  const selectedTier =
    HOST_GPU_TIERS.find((tier) => tier.id === selectedTierId) || HOST_GPU_TIERS[0];

  // Monthly side-income calculation (30-day month adjusted for expected campus utilization)
  const monthlyActiveHours = Math.round(idleHoursPerDay * 30 * selectedTier.utilizationRate);
  const grossMonthlyInr = monthlyActiveHours * selectedTier.hourlyRate;
  const estimatedHostPayout = Math.round((grossMonthlyInr * HOST_PAYOUT_PERCENT) / 100);
  const platformFeeInr = grossMonthlyInr - estimatedHostPayout;

  const totalRecentPayout = RECENT_HOST_SESSIONS.reduce((sum, row) => sum + row.payoutInr, 0);

  return (
    <div>
      {/* Page Heading */}
      <div className="mb-6 border-b border-[#E2E8F0] pb-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
          Host Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
          Share Your Idle Laptop GPU
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          Earn predictable side income while your gaming laptop sits idle overnight. All jobs run
          inside sandboxed containers with strict thermal and battery safeguards.
        </p>
      </div>

      {/* Main Status Card */}
      <div className="mb-6 flex flex-col gap-4 rounded-lg border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${
              isSharing
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]'
            }`}
          >
            <Power className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Share My GPU When Idle
              </h2>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${
                  isSharing
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                {isSharing ? 'Active' : 'Offline'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {isSharing
                ? 'Your node accepts queued campus jobs automatically when plugged in and idle.'
                : 'Your laptop is hidden from the campus scheduler. No jobs will be dispatched.'}
            </p>
          </div>
        </div>

        {/* Accessible Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isSharing}
          aria-label="Share My GPU When Idle"
          onClick={() => setIsSharing((prev) => !prev)}
          className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
            isSharing
              ? 'border-[#0F766E] bg-[#0F766E]'
              : 'border-[#CBD5E1] bg-[#E2E8F0]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
              isSharing ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Two-column layout: Safety Controls + Income Estimator */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Card: Host Safety & Sandbox Controls */}
        <section className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <div className="border-b border-[#F1F5F9] pb-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Host Safety & Sandbox Controls
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Hardware protection limits enforced locally by the PeerGPU host daemon.
            </p>
          </div>

          <div className="mt-4 space-y-5">
            {/* Max GPU Temp Cutoff Slider */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="temp-cutoff"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F172A]"
                >
                  <Thermometer className="h-4 w-4 text-[#0F766E]" />
                  Max GPU Temperature Cutoff
                </label>
                <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-semibold text-[#0F172A]">
                  {maxTempCutoff}°C
                </span>
              </div>
              <input
                id="temp-cutoff"
                type="range"
                min={65}
                max={85}
                step={1}
                value={maxTempCutoff}
                onChange={(e) => setMaxTempCutoff(Number(e.target.value))}
                className="mt-2.5 w-full cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-[#64748B]">
                <span>65°C (Cooler)</span>
                <span>75°C (Default)</span>
                <span>85°C (Max)</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                If GPU thermals stay above {maxTempCutoff}°C, PeerGPU checkpoints and pauses the
                container automatically until cooled.
              </p>
            </div>

            {/* Battery Protection Toggle */}
            <div className="flex items-start justify-between gap-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex items-start gap-2.5">
                <BatteryCharging className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Run only while plugged in (Battery Protection)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">
                    Immediately migrates active jobs off your laptop if AC power is disconnected.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={batteryProtection}
                onChange={(e) => setBatteryProtection(e.target.checked)}
                aria-label="Run only while plugged in (Battery Protection)"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#0F766E] cursor-pointer"
              />
            </div>

            {/* Locked/Verified Sandbox Badge */}
            <div className="flex items-start justify-between gap-3 rounded-md border border-[#0F766E]/30 bg-[#F0FDFA] p-3.5">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Isolated Docker Container Mode (No access to personal files)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#475569]">
                    Renter scripts execute in an ephemeral, unprivileged container with strict
                    memory and network quotas.
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded border border-[#0F766E]/30 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0F766E]">
                <Lock className="h-2.5 w-2.5" />
                Verified
              </span>
            </div>
          </div>
        </section>

        {/* Right Card: Simple Monthly Side-Income Estimator */}
        <section className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-5">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#F1F5F9] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Monthly Side-Income Estimator
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Estimate hostel earnings based on realistic overnight demand.
                </p>
              </div>
              <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-medium uppercase text-[#475569]">
                Estimated Payout
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {/* GPU Tier Selector */}
              <div>
                <label
                  htmlFor="gpu-tier-select"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Laptop GPU Tier
                </label>
                <select
                  id="gpu-tier-select"
                  value={selectedTierId}
                  onChange={(e) => setSelectedTierId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                >
                  {HOST_GPU_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.label} — ₹{tier.hourlyRate}/hr gross
                    </option>
                  ))}
                </select>
              </div>

              {/* Idle Night Hours Slider */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="idle-hours-slider"
                    className="text-xs font-medium text-[#0F172A]"
                  >
                    Idle Night Hours Available / Day
                  </label>
                  <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-semibold text-[#0F172A]">
                    {idleHoursPerDay} hrs/day
                  </span>
                </div>
                <input
                  id="idle-hours-slider"
                  type="range"
                  min={4}
                  max={14}
                  step={1}
                  value={idleHoursPerDay}
                  onChange={(e) => setIdleHoursPerDay(Number(e.target.value))}
                  className="mt-2.5 w-full cursor-pointer"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#64748B]">
                  <span>4 hrs</span>
                  <span>9 hrs</span>
                  <span>14 hrs</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payout Breakdown Box */}
          <div className="mt-5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-[#475569]">
                Estimated Payout / Month
              </span>
              <span className="inline-flex items-center font-mono text-2xl font-bold text-[#0F766E]">
                <IndianRupee className="h-5 w-5" />
                {estimatedHostPayout.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Visual Split Bar */}
            <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="bg-[#0F766E]"
                style={{ width: `${HOST_PAYOUT_PERCENT}%` }}
                title={`Host Payout: ${HOST_PAYOUT_PERCENT}%`}
              />
              <div
                className="bg-[#0284C7]"
                style={{ width: `${PLATFORM_FEE_PERCENT}%` }}
                title={`Platform Fee: ${PLATFORM_FEE_PERCENT}%`}
              />
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="inline-block h-2 w-2 rounded-sm bg-[#0F766E] mr-1.5" />
                <span className="text-[#475569]">Host ({HOST_PAYOUT_PERCENT}%):</span>{' '}
                <span className="font-mono font-semibold text-[#0F172A]">
                  ₹{estimatedHostPayout.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-right">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#0284C7] mr-1.5" />
                <span className="text-[#475569]">Platform ({PLATFORM_FEE_PERCENT}%):</span>{' '}
                <span className="font-mono font-semibold text-[#0F172A]">
                  ₹{platformFeeInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <p className="mt-2.5 border-t border-[#E2E8F0] pt-2 font-mono text-[10px] text-[#64748B]">
              Based on ~{monthlyActiveHours} billed hrs/mo ({Math.round(selectedTier.utilizationRate * 100)}% avg utilization) × ₹{selectedTier.hourlyRate}/hr gross. Not guaranteed.
            </p>
          </div>
        </section>
      </div>

      {/* Recent Host Sessions Table */}
      <section className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">Recent Host Sessions</h3>
            <p className="text-xs text-[#64748B]">
              Sample payout ledger from simulated overnight campus workloads.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0F172A]">
            Recent Total: ₹{totalRecentPayout.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-white font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Duration</th>
                <th className="px-5 py-3 font-medium">Renter Job ID</th>
                <th className="px-5 py-3 font-medium">Workload</th>
                <th className="px-5 py-3 text-right font-medium">Payout (₹)</th>
                <th className="px-5 py-3 text-right font-medium">UPI Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {RECENT_HOST_SESSIONS.map((session) => (
                <tr key={session.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-3 text-[#334155] whitespace-nowrap">{session.date}</td>
                  <td className="px-5 py-3 font-mono text-[#0F172A] whitespace-nowrap">
                    {session.duration}
                  </td>
                  <td className="px-5 py-3 font-mono font-medium text-[#0F766E] whitespace-nowrap">
                    {session.id}
                  </td>
                  <td className="px-5 py-3 text-[#475569]">{session.scriptType}</td>
                  <td className="px-5 py-3 text-right font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                    ₹{session.payoutInr}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        session.upiStatus === 'Settled'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {session.upiStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

