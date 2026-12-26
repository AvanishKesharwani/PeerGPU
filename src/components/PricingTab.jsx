import { ArrowRight, Check, Info } from 'lucide-react';
import {
  WORKFLOW_STEPS,
  COMPARISON_ROWS,
  PRICING_BUNDLES,
  CAMPUS_SURVEY_SUMMARY,
} from '../data/campusData';

/**
 * Tab 3 — "Pricing & Architecture" (Formal Overview)
 * Presents the 4-step campus compute workflow, comparison table against Colab &
 * AWS/RunPod, prepaid bundles & hackathon passes, and an editable survey summary card.
 */
export default function PricingTab({ onGoToRent }) {
  return (
    <div className="space-y-10">
      {/* Page Heading */}
      <div className="border-b border-[#E2E8F0] pb-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
          System Overview
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
          Pricing & Architecture
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          How PeerGPU routes student ML workloads to idle hostel RTX laptops using container
          isolation, periodic checkpointing, and domestic INR UPI settlement.
        </p>
      </div>

      {/* Section 1: 4-Step Horizontal Workflow Diagram */}
      <section>
        <h2 className="text-base font-semibold text-[#0F172A]">
          End-to-End Job Execution Workflow
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Four-stage lifecycle from script upload to model delivery and host payout.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item, index) => (
            <div
              key={item.step}
              className="relative flex flex-col rounded-lg border border-[#E2E8F0] bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#0F766E]/25 bg-[#F0FDFA] font-mono text-xs font-semibold text-[#0F766E]">
                  {item.step}
                </span>
                {index < WORKFLOW_STEPS.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 text-[#94A3B8] lg:block" />
                )}
              </div>
              <h3 className="mt-3 text-sm font-semibold leading-snug text-[#0F172A]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Compact Comparison Table */}
      <section>
        <h2 className="text-base font-semibold text-[#0F172A]">
          Platform Comparison
        </h2>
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
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                      {row.metric}
                    </td>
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

      {/* Section 3: Prepaid Bundles & Hackathon Passes */}
      <section>
        <h2 className="text-base font-semibold text-[#0F172A]">
          Prepaid Bundles & Hackathon Passes
        </h2>
        <p className="mt-0.5 text-xs text-[#64748B]">
          Simple INR pricing designed around semester exams, lab assignments, and club events.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {PRICING_BUNDLES.map((bundle) => (
            <article
              key={bundle.id}
              className={`flex flex-col justify-between rounded-lg border bg-white p-5 ${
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
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-xs text-[#334155]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={onGoToRent}
                className={`mt-5 w-full rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  bundle.highlighted
                    ? 'bg-[#0F766E] text-white hover:bg-[#115E59]'
                    : 'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                Try in Renter Dashboard
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Editable Campus Survey Findings Note */}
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

