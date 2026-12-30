import { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  Info,
  Play,
  Square,
  TrendingDown,
  Terminal,
} from 'lucide-react';
import {
  WORKFLOW_STEPS,
  COMPARISON_ROWS,
  PRICING_BUNDLES,
  CAMPUS_SURVEY_SUMMARY,
  HOST_GPU_TIERS,
  CLOUD_REFERENCE_RATE_PER_HOUR,
} from '../data/campusData';

/**
 * Tab 3 — "Pricing & Architecture" (Formal Overview)
 * Interactive 4-step workflow explorer with auto-play walkthrough,
 * semester cost savings calculator, comparison table, and actionable bundles.
 */
export default function PricingTab({ examBundleActive, onSelectBundle }) {
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [monthlyHours, setMonthlyHours] = useState(20);
  const [calcTierId, setCalcTierId] = useState(HOST_GPU_TIERS[1].id); // RTX 3060 default

  // Auto-play walkthrough steps 0 -> 3 cleanly
  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = setInterval(() => {
      setSelectedStepIndex((prev) => {
        if (prev >= WORKFLOW_STEPS.length - 1) {
          setIsAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const activeStep = WORKFLOW_STEPS[selectedStepIndex];
  const calcTier = HOST_GPU_TIERS.find((t) => t.id === calcTierId) || HOST_GPU_TIERS[0];

  // Semester savings calculation (4-month semester)
  const peerMonthly = monthlyHours * calcTier.hourlyRate;
  const cloudMonthly = monthlyHours * CLOUD_REFERENCE_RATE_PER_HOUR;
  const semesterSavings = Math.max(0, (cloudMonthly - peerMonthly) * 4);
  const peerBarWidth = Math.round((peerMonthly / Math.max(cloudMonthly, 1)) * 100);

  return (
    <div className="animate-fade-in-up space-y-10">
      {/* Page Heading */}
      <div className="border-b border-[#E2E8F0] pb-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
          System Overview
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
          Pricing & Architecture
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          Click through each stage of the job lifecycle to inspect container isolation and INR
          payout math, or estimate your semester savings against cloud GPUs.
        </p>
      </div>

      {/* Section 1: Interactive 4-Step Workflow Explorer */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              End-to-End Job Execution Workflow
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Click any step below to view the underlying technical specification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isAutoPlaying) {
                setIsAutoPlaying(false);
              } else {
                setSelectedStepIndex(0);
                setIsAutoPlaying(true);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0F766E]/35 bg-[#F0FDFA] px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#0F766E] hover:text-white cursor-pointer"
          >
            {isAutoPlaying ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                Stop Walkthrough
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" />
                Play Walkthrough
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, index) => {
            const isActive = index === selectedStepIndex;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setSelectedStepIndex(index);
                }}
                className={`flex flex-col rounded-lg border p-4 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#0F766E] bg-[#F0FDFA] shadow-sm'
                    : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded border font-mono text-xs font-semibold ${
                      isActive
                        ? 'border-[#0F766E] bg-[#0F766E] text-white'
                        : 'border-[#0F766E]/25 bg-[#F0FDFA] text-[#0F766E]'
                    }`}
                  >
                    {item.step}
                  </span>
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight
                      className={`hidden h-4 w-4 lg:block ${
                        isActive ? 'text-[#0F766E]' : 'text-[#94A3B8]'
                      }`}
                    />
                  )}
                </div>
                <h3 className="mt-3 text-sm font-semibold leading-snug text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  {item.description}
                </p>
                <span className="mt-3 inline-flex self-start rounded bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#0F766E] border border-[#E2E8F0]">
                  {item.latencyNote}
                </span>
              </button>
            );
          })}
        </div>

        {/* Technical Inspector Panel for the Selected Step */}
        <div
          key={activeStep.step}
          className="animate-fade-in-up mt-4 grid grid-cols-1 overflow-hidden rounded-lg border border-[#CBD5E1] bg-white lg:grid-cols-12"
        >
          <div className="flex flex-col justify-center p-5 lg:col-span-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
              Stage {activeStep.step} Technical Note
            </p>
            <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
              {activeStep.detailHeading}
            </h3>
            <ul className="mt-3 space-y-2">
              {activeStep.detailPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2 text-xs text-[#334155]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[#E2E8F0] bg-[#0F172A] p-4 lg:col-span-6 lg:border-l lg:border-t-0">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <Terminal className="h-3 w-3 text-teal-400" />
              Specification Snippet
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
              <code>{activeStep.detailCode}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Semester Cost Savings Calculator */}
      <section className="rounded-lg border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F1F5F9] pb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Semester Savings Calculator
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Compare monthly INR spend on PeerGPU against typical USD-billed cloud GPUs (~₹{CLOUD_REFERENCE_RATE_PER_HOUR}/hr).
            </p>
          </div>
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-right">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-emerald-800">
              4-Month Savings
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-base font-bold text-emerald-900">
              <TrendingDown className="h-4 w-4" />₹{semesterSavings.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="calc-hours" className="font-medium text-[#0F172A]">
                  GPU Hours Needed / Month
                </label>
                <span className="font-mono font-semibold text-[#0F766E]">
                  {monthlyHours} hrs/mo
                </span>
              </div>
              <input
                id="calc-hours"
                type="range"
                min={5}
                max={60}
                step={5}
                value={monthlyHours}
                onChange={(e) => setMonthlyHours(Number(e.target.value))}
                className="mt-2 w-full cursor-pointer"
              />
            </div>

            <div>
              <label htmlFor="calc-tier" className="block text-xs font-medium text-[#0F172A]">
                Preferred Campus GPU Tier
              </label>
              <select
                id="calc-tier"
                value={calcTierId}
                onChange={(e) => setCalcTierId(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              >
                {HOST_GPU_TIERS.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.label} — ₹{tier.hourlyRate}/hr
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Animated Horizontal Comparison Bars */}
          <div className="space-y-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4 lg:col-span-7">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-[#0F766E]">PeerGPU (INR via UPI)</span>
                <span className="font-mono font-bold text-[#0F172A]">
                  ₹{peerMonthly.toLocaleString('en-IN')}/mo
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#0F766E] transition-all duration-300"
                  style={{ width: `${peerBarWidth}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-[#475569]">AWS / RunPod (Est. INR incl. forex)</span>
                <span className="font-mono font-semibold text-[#475569]">
                  ₹{cloudMonthly.toLocaleString('en-IN')}/mo
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div className="h-full w-full bg-[#94A3B8]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Compact Comparison Table */}
      <section>
        <h2 className="text-base font-semibold text-[#0F172A]">Platform Comparison</h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Practical comparison for Indian university students running semester labs and hackathons.
        </p>

        <div className="mt-4 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-[#475569]">
                  <th className="w-1/5 px-5 py-3 font-mono font-medium">Dimension</th>
                  <th className="w-[28%] border-x border-[#E2E8F0] bg-[#F0FDFA] px-5 py-3 font-semibold text-[#0F766E]">
                    PeerGPU (Campus)
                  </th>
                  <th className="w-[26%] px-5 py-3 font-medium">Google Colab (Free)</th>
                  <th className="w-[26%] px-5 py-3 font-medium">AWS / RunPod</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.metric}>
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">{row.metric}</td>
                    <td className="border-x border-[#E2E8F0] bg-[#F0FDFA]/40 px-5 py-3.5 font-medium text-[#0F172A]">
                      {row.peerGpu}
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{row.colabFree}</td>
                    <td className="px-5 py-3.5 text-[#475569]">{row.awsRunpod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Actionable Prepaid Bundles & Hackathon Passes */}
      <section>
        <h2 className="text-base font-semibold text-[#0F172A]">
          Prepaid Bundles & Hackathon Passes
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Simple INR pricing designed around semester exams, lab assignments, and club events.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {PRICING_BUNDLES.map((bundle) => {
            const isActivated = bundle.activatesExamBundle && examBundleActive;
            return (
              <article
                key={bundle.id}
                className={`flex flex-col justify-between rounded-lg border bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  bundle.highlighted
                    ? 'border-[#0F766E] ring-1 ring-[#0F766E]/15'
                    : 'border-[#E2E8F0]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E]">
                      {bundle.tag}
                    </span>
                    {isActivated && (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 border border-emerald-200">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-semibold text-[#0F172A]">
                    {bundle.name}
                  </h3>
                  <p className="mt-2 font-mono text-xl font-bold text-[#0F172A]">
                    {bundle.priceInr}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                    {bundle.summary}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-[#F1F5F9] pt-4">
                    {bundle.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-xs text-[#334155]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectBundle(bundle)}
                  className={`mt-5 w-full rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    bundle.highlighted
                      ? 'bg-[#0F766E] text-white hover:bg-[#115E59]'
                      : 'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {isActivated ? 'Applied — Go to Rent a GPU' : bundle.actionLabel}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 5: Editable Campus Survey Findings Note */}
      <section className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
        <div className="text-xs leading-relaxed text-[#475569]">
          <p className="font-semibold text-[#0F172A]">
            Campus Survey Baseline ({CAMPUS_SURVEY_SUMMARY.sampleSize})
          </p>
          <p className="mt-0.5">{CAMPUS_SURVEY_SUMMARY.finding}</p>
          <p className="mt-1 font-mono text-[11px] text-[#64748B]">
            Peak idle hostel supply window: {CAMPUS_SURVEY_SUMMARY.peakHostHours}
          </p>
        </div>
      </section>
    </div>
  );
}
