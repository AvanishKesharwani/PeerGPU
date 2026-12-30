import { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Lock,
  BatteryCharging,
  Thermometer,
  Power,
  IndianRupee,
  Flame,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  HOST_GPU_TIERS,
  HOST_PAYOUT_PERCENT,
  PLATFORM_FEE_PERCENT,
  HOST_SCHEDULE_PRESETS,
  RECENT_HOST_SESSIONS,
} from '../data/campusData';

/**
 * Formats an integer hour (0..23) as a compact label like "12a", "6p", "11p".
 */
function formatHourShort(h) {
  if (h === 0) return '12a';
  if (h < 12) return `${h}a`;
  if (h === 12) return '12p';
  return `${h - 12}p`;
}

/**
 * Tab 2 — "Host a GPU" (Gaming Laptop Owner Dashboard)
 * Features an interactive 24-hour idle availability schedule, live thermal
 * cutoff test simulation, monthly side-income estimator, and expandable UPI ledger.
 */
export default function HostTab({ sessionHostLogs = [], onNotify }) {
  const [isSharing, setIsSharing] = useState(true);
  const [maxTempCutoff, setMaxTempCutoff] = useState(75);
  const [batteryProtection, setBatteryProtection] = useState(true);
  const [selectedHours, setSelectedHours] = useState(HOST_SCHEDULE_PRESETS[0].hours); // 8 hrs default
  const [selectedTierId, setSelectedTierId] = useState(HOST_GPU_TIERS[4].id); // RTX 4060 default
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedRowId, setExpandedRowId] = useState(null);

  // Live thermal safety cutoff test state
  const [testRunning, setTestRunning] = useState(false);
  const [simTemp, setSimTemp] = useState(54);
  const [thermalMessage, setThermalMessage] = useState(
    'Idle at 54°C. Click "Test Thermal Cutoff" to simulate crossing your limit.'
  );
  const thermalIntervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (thermalIntervalRef.current) clearInterval(thermalIntervalRef.current);
    };
  }, []);

  const selectedTier =
    HOST_GPU_TIERS.find((tier) => tier.id === selectedTierId) || HOST_GPU_TIERS[0];

  const idleHoursPerDay = selectedHours.length;
  const monthlyActiveHours = Math.round(idleHoursPerDay * 30 * selectedTier.utilizationRate);
  const grossMonthlyInr = monthlyActiveHours * selectedTier.hourlyRate;
  const estimatedHostPayout = Math.round((grossMonthlyInr * HOST_PAYOUT_PERCENT) / 100);
  const platformFeeInr = grossMonthlyInr - estimatedHostPayout;

  const allSessions = [...sessionHostLogs, ...RECENT_HOST_SESSIONS];
  const filteredSessions =
    statusFilter === 'All'
      ? allSessions
      : allSessions.filter((row) => row.upiStatus === statusFilter);
  const totalRecentPayout = allSessions.reduce((sum, row) => sum + row.payoutInr, 0);

  function toggleHour(hour) {
    setSelectedHours((prev) =>
      prev.includes(hour) ? prev.filter((h) => h !== hour) : [...prev, hour].sort((a, b) => a - b)
    );
  }

  // Trigger a short, memorable thermal cutoff simulation
  function handleRunThermalTest() {
    if (testRunning) return;
    setTestRunning(true);
    let current = 56;
    let cooling = false;
    setSimTemp(current);
    setThermalMessage(`Applying synthetic GPU load... watching ${maxTempCutoff}°C cutoff.`);

    thermalIntervalRef.current = setInterval(() => {
      if (!cooling) {
        current += 4;
        if (current >= maxTempCutoff) {
          current = maxTempCutoff + 1;
          cooling = true;
          setSimTemp(current);
          setThermalMessage(
            `Cutoff crossed (${current}°C >= ${maxTempCutoff}°C): auto-checkpointed job & throttled GPU.`
          );
          onNotify?.({
            title: 'Thermal cutoff verified',
            detail: `Paused container at ${current}°C and cooled laptop safely.`,
          });
          return;
        }
      } else {
        current -= 5;
        if (current <= 56) {
          clearInterval(thermalIntervalRef.current);
          thermalIntervalRef.current = null;
          setSimTemp(56);
          setTestRunning(false);
          setThermalMessage(
            `Cooled safely to 56°C. Job ready to resume from verified checkpoint.`
          );
          return;
        }
      }
      setSimTemp(current);
    }, 320);
  }

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Page Heading */}
      <div className="border-b border-[#E2E8F0] pb-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
          Host Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
          Share Your Idle Laptop GPU
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          Pick the hours your laptop sits idle, test your thermal cutoff live, and inspect every
          UPI payout receipt.
        </p>
      </div>

      {/* Main Status Card */}
      <div className="flex flex-col gap-4 rounded-lg border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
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
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${
                  isSharing
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                {isSharing && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-status-pulse" />
                )}
                {isSharing ? 'Active' : 'Offline'}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">
              {isSharing
                ? `Accepting sandboxed jobs during ${idleHoursPerDay} selected hours/day when plugged in.`
                : 'Your laptop is hidden from the campus scheduler. No jobs will be dispatched.'}
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={isSharing}
          aria-label="Share My GPU When Idle"
          onClick={() => {
            setIsSharing((prev) => {
              const next = !prev;
              onNotify?.({
                title: next ? 'Host mode enabled' : 'Host mode paused',
                detail: next
                  ? 'Node is now visible to the campus scheduler.'
                  : 'No new jobs will be assigned until switched back on.',
                tone: 'info',
              });
              return next;
            });
          }}
          className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
            isSharing ? 'border-[#0F766E] bg-[#0F766E]' : 'border-[#CBD5E1] bg-[#E2E8F0]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
              isSharing ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Two-Column Controls: Safety + Side-Income Estimator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Card: Host Safety & Live Thermal Cutoff Test */}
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
            {/* Max GPU Temp Cutoff Slider + Interactive Test */}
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

              {/* Interactive Thermal Test Box */}
              <div className="mt-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-[#0F172A]">
                    Simulated Sensor: {simTemp}°C
                  </span>
                  <button
                    type="button"
                    disabled={testRunning}
                    onClick={handleRunThermalTest}
                    className="inline-flex items-center gap-1 rounded border border-[#0F766E]/40 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] transition-colors hover:bg-[#F0FDFA] disabled:opacity-50 cursor-pointer"
                  >
                    <Flame className="h-3 w-3" />
                    {testRunning ? 'Testing...' : 'Test Thermal Cutoff'}
                  </button>
                </div>
                <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full transition-all duration-200 ${
                      simTemp >= maxTempCutoff
                        ? 'bg-red-500'
                        : simTemp >= maxTempCutoff - 5
                          ? 'bg-amber-500'
                          : 'bg-[#0F766E]'
                    }`}
                    style={{ width: `${Math.min(100, (simTemp / 90) * 100)}%` }}
                  />
                  {/* Cutoff Marker */}
                  <div
                    title={`Cutoff marker: ${maxTempCutoff}°C`}
                    className="absolute inset-y-0 w-0.5 bg-[#0F172A]"
                    style={{ left: `${Math.min(100, (maxTempCutoff / 90) * 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-[#475569]">{thermalMessage}</p>
              </div>
            </div>

            {/* Battery Protection Toggle */}
            <label className="flex items-start justify-between gap-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer hover:bg-[#F1F5F9]">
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
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#0F766E]"
              />
            </label>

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

        {/* Right Card: Interactive Schedule + Monthly Side-Income Estimator */}
        <section className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-5">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-[#F1F5F9] pb-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Monthly Side-Income Estimator
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Click hourly blocks or pick a preset to calculate earnings.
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

              {/* Interactive 24-Hour Schedule */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                    <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
                    Daily Idle Schedule
                  </span>
                  <span className="font-mono font-semibold text-[#0F766E]">
                    {idleHoursPerDay} hrs / day selected
                  </span>
                </div>

                {/* Quick Presets */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {HOST_SCHEDULE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedHours(preset.hours)}
                      className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#475569] transition-colors hover:border-[#0F766E] hover:bg-[#F0FDFA] hover:text-[#0F766E] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* 24 Clickable Hour Blocks */}
                <div className="mt-2.5 grid grid-cols-8 gap-1 sm:grid-cols-12">
                  {Array.from({ length: 24 }, (_, hour) => {
                    const active = selectedHours.includes(hour);
                    return (
                      <button
                        key={hour}
                        type="button"
                        onClick={() => toggleHour(hour)}
                        aria-pressed={active}
                        title={`${hour}:00 – ${hour + 1}:00 (${active ? 'Sharing' : 'Off'})`}
                        className={`rounded border py-1.5 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-[#CBD5E1]'
                        }`}
                      >
                        {formatHourShort(hour)}
                      </button>
                    );
                  })}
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
                <span className="mr-1.5 inline-block h-2 w-2 rounded-sm bg-[#0F766E]" />
                <span className="text-[#475569]">Host ({HOST_PAYOUT_PERCENT}%):</span>{' '}
                <span className="font-mono font-semibold text-[#0F172A]">
                  ₹{estimatedHostPayout.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="text-right">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-sm bg-[#0284C7]" />
                <span className="text-[#475569]">Platform ({PLATFORM_FEE_PERCENT}%):</span>{' '}
                <span className="font-mono font-semibold text-[#0F172A]">
                  ₹{platformFeeInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <p className="mt-2.5 border-t border-[#E2E8F0] pt-2 font-mono text-[10px] text-[#64748B]">
              ~{monthlyActiveHours} billed hrs/mo ({Math.round(selectedTier.utilizationRate * 100)}% avg demand) × ₹{selectedTier.hourlyRate}/hr gross. Not guaranteed.
            </p>
          </div>
        </section>
      </div>

      {/* Expandable Recent Host Sessions Table */}
      <section className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">Recent Host Sessions</h3>
            <p className="text-xs text-[#64748B]">
              Click any row to inspect the gross fee, platform split, and UPI reference ID.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Settled', 'Pending'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  statusFilter === filter
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]'
                }`}
              >
                {filter}
              </button>
            ))}
            <span className="ml-2 font-mono text-xs font-semibold text-[#0F172A]">
              Total: ₹{totalRecentPayout.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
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
              {filteredSessions.map((session) => {
                const isExpanded = expandedRowId === session.id;
                const feeCut = session.grossInr - session.payoutInr;
                return (
                  <FragmentRow
                    key={session.id}
                    session={session}
                    feeCut={feeCut}
                    isExpanded={isExpanded}
                    onToggle={() => setExpandedRowId(isExpanded ? null : session.id)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/**
 * Helper sub-component rendering a clickable host session row + expandable UPI receipt.
 */
function FragmentRow({ session, feeCut, isExpanded, onToggle }) {
  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer transition-colors hover:bg-[#F8FAFC]"
      >
        <td className="whitespace-nowrap px-5 py-3 text-[#334155]">
          <span className="inline-flex items-center gap-1.5">
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#0F766E]" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
            )}
            {session.date}
          </span>
        </td>
        <td className="whitespace-nowrap px-5 py-3 font-mono text-[#0F172A]">
          {session.duration}
        </td>
        <td className="whitespace-nowrap px-5 py-3 font-mono font-medium text-[#0F766E]">
          {session.id}
        </td>
        <td className="px-5 py-3 text-[#475569]">{session.scriptType}</td>
        <td className="whitespace-nowrap px-5 py-3 text-right font-mono font-semibold text-[#0F172A]">
          ₹{session.payoutInr}
        </td>
        <td className="whitespace-nowrap px-5 py-3 text-right">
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
      {isExpanded && (
        <tr className="bg-[#F8FAFC]">
          <td colSpan={6} className="px-5 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#E2E8F0] bg-white px-4 py-2.5 font-mono text-[11px] text-[#475569]">
              <span>
                Gross: <strong className="text-[#0F172A]">₹{session.grossInr}</strong>
              </span>
              <span>
                Platform ({PLATFORM_FEE_PERCENT}%):{' '}
                <strong className="text-[#0F172A]">-₹{feeCut}</strong>
              </span>
              <span>
                Net Host ({HOST_PAYOUT_PERCENT}%):{' '}
                <strong className="text-[#0F766E]">₹{session.payoutInr}</strong>
              </span>
              <span>Ref: {session.upiRef}</span>
              <span className="font-sans text-[#64748B]">{session.hostBlock}</span>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
