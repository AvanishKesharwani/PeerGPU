import { useState, useRef } from 'react';
import { X, Upload, FileCode2, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import {
  SAMPLE_SCRIPTS,
  PRIORITY_QUEUE_FEE,
  EXAM_BUNDLE_DISCOUNT_PERCENT,
} from '../data/campusData';

/**
 * Booking modal/drawer triggered when a student clicks "Select & Run Job" on a GPU node.
 * Allows picking a sample script or local .py/.ipynb file, setting duration,
 * toggling Priority Queue / Exam-Week Bundle, and confirming UPI wallet payment.
 */
export default function BookingModal({ node, walletBalance, onClose, onConfirmRun, onTopUp }) {
  const [scriptMode, setScriptMode] = useState('sample'); // 'sample' or 'upload'
  const [selectedSampleId, setSelectedSampleId] = useState(SAMPLE_SCRIPTS[0].id);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [durationHours, setDurationHours] = useState(2);
  const [priorityQueue, setPriorityQueue] = useState(false);
  const [applyExamBundle, setApplyExamBundle] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const fileInputRef = useRef(null);

  if (!node) return null;

  const selectedSample =
    SAMPLE_SCRIPTS.find((script) => script.id === selectedSampleId) || SAMPLE_SCRIPTS[0];

  // Cost calculation breakdown (all in INR)
  const baseCost = node.ratePerHour * durationHours;
  const bundleDiscount = applyExamBundle
    ? Math.round((baseCost * EXAM_BUNDLE_DISCOUNT_PERCENT) / 100)
    : 0;
  const priorityFee = priorityQueue ? PRIORITY_QUEUE_FEE : 0;
  const totalCost = Math.max(0, baseCost - bundleDiscount + priorityFee);
  const hasEnoughBalance = walletBalance >= totalCost;

  // Handle selecting a local .py or .ipynb script file
  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setScriptMode('upload');
    setErrorMessage('');
  }

  // Validate selections and pass job details up to App.jsx
  function handleSubmit(event) {
    event.preventDefault();
    const scriptName =
      scriptMode === 'upload' && uploadedFileName
        ? uploadedFileName
        : selectedSample.filename;

    if (scriptMode === 'upload' && !uploadedFileName) {
      setErrorMessage('Please attach a .py or .ipynb file, or choose a sample script.');
      return;
    }

    if (!hasEnoughBalance) {
      setErrorMessage(
        `Insufficient wallet balance. Need ₹${totalCost - walletBalance} more to start this run.`
      );
      return;
    }

    onConfirmRun({
      node,
      scriptName,
      scriptMeta: selectedSample,
      durationHours,
      priorityQueue,
      applyExamBundle,
      totalCost,
      bundleDiscount,
      priorityFee,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
              {node.nodeLabel} · {node.block}
            </p>
            <h2
              id="booking-modal-title"
              className="mt-0.5 text-lg font-semibold text-[#0F172A]"
            >
              Configure Training Job — {node.gpuModel} ({node.vram})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-5 space-y-5">
          {/* Step 1: Choose Script */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#334155]">
                1. Training Script (.py / .ipynb)
              </label>
              <span className="font-mono text-[11px] text-[#64748B]">
                Isolated Docker Sandbox
              </span>
            </div>

            {/* Sample scripts */}
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SAMPLE_SCRIPTS.map((script) => {
                const isSelected = scriptMode === 'sample' && selectedSampleId === script.id;
                return (
                  <button
                    key={script.id}
                    type="button"
                    onClick={() => {
                      setScriptMode('sample');
                      setSelectedSampleId(script.id);
                      setErrorMessage('');
                    }}
                    className={`rounded-md border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#F0FDFA]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileCode2
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-[#0F766E]' : 'text-[#64748B]'
                        }`}
                      />
                      <span className="font-mono text-xs font-semibold text-[#0F172A]">
                        {script.filename}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#64748B]">
                      {script.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Local file upload picker */}
            <div className="mt-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".py,.ipynb"
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`flex w-full items-center justify-center gap-2 rounded-md border border-dashed px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  scriptMode === 'upload' && uploadedFileName
                    ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                    : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#94A3B8]'
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                {uploadedFileName
                  ? `Attached: ${uploadedFileName} (Click to replace)`
                  : 'Or attach your own .py / .ipynb file'}
              </button>
            </div>
          </div>

          {/* Step 2: Runtime Duration (1-6 hrs) */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="duration-select"
                className="text-xs font-semibold uppercase tracking-wider text-[#334155]"
              >
                2. Reserved Duration
              </label>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0F172A]">
                <Clock className="h-3.5 w-3.5 text-[#0F766E]" />
                {durationHours} {durationHours === 1 ? 'hour' : 'hours'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-6 gap-1.5" id="duration-select">
              {[1, 2, 3, 4, 5, 6].map((hour) => (
                <button
                  key={hour}
                  type="button"
                  onClick={() => {
                    setDurationHours(hour);
                    setErrorMessage('');
                  }}
                  className={`rounded-md border py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                    durationHours === hour
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {hour}h
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Optional Add-ons & Bundles */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#334155]">
              3. Queue & Bundle Options
            </p>

            <label className="flex items-start justify-between gap-3 rounded-md border border-[#E2E8F0] bg-white p-3 cursor-pointer hover:bg-[#F8FAFC]">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={priorityQueue}
                  onChange={(e) => setPriorityQueue(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#0F766E]"
                />
                <div>
                  <span className="block text-xs font-semibold text-[#0F172A]">
                    Priority Queue (+₹{PRIORITY_QUEUE_FEE})
                  </span>
                  <span className="block text-[11px] text-[#64748B]">
                    Assigns the next available slot immediately ahead of standard lab runs.
                  </span>
                </div>
              </div>
              <span className="font-mono text-xs font-medium text-[#0F172A] shrink-0">
                +₹{PRIORITY_QUEUE_FEE}
              </span>
            </label>

            <label className="flex items-start justify-between gap-3 rounded-md border border-[#E2E8F0] bg-white p-3 cursor-pointer hover:bg-[#F8FAFC]">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={applyExamBundle}
                  onChange={(e) => setApplyExamBundle(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] accent-[#0F766E]"
                />
                <div>
                  <span className="block text-xs font-semibold text-[#0F172A]">
                    Apply Exam-Week Bundle ({EXAM_BUNDLE_DISCOUNT_PERCENT}% off compute)
                  </span>
                  <span className="block text-[11px] text-[#64748B]">
                    Applies your prepaid student bundle rate to this session.
                  </span>
                </div>
              </div>
              <span className="font-mono text-xs font-medium text-[#0F766E] shrink-0">
                -₹{applyExamBundle ? bundleDiscount : Math.round((baseCost * EXAM_BUNDLE_DISCOUNT_PERCENT) / 100)}
              </span>
            </label>
          </div>

          {/* Cost Summary Box */}
          <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="space-y-1.5 text-xs text-[#475569]">
              <div className="flex justify-between">
                <span>
                  {node.gpuModel} ({durationHours} hr × ₹{node.ratePerHour}/hr)
                </span>
                <span className="font-mono text-[#0F172A]">₹{baseCost}</span>
              </div>
              {applyExamBundle && (
                <div className="flex justify-between text-[#0F766E]">
                  <span>Exam-Week Bundle ({EXAM_BUNDLE_DISCOUNT_PERCENT}% discount)</span>
                  <span className="font-mono">-₹{bundleDiscount}</span>
                </div>
              )}
              {priorityQueue && (
                <div className="flex justify-between">
                  <span>Priority Queue Dispatch</span>
                  <span className="font-mono text-[#0F172A]">+₹{priorityFee}</span>
                </div>
              )}
              <div className="border-t border-[#E2E8F0] pt-2 mt-2 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-[#0F172A]">Total Due</span>
                <span className="font-mono text-lg font-bold text-[#0F172A]">
                  ₹{totalCost}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F766E]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Pay via UPI Wallet (No USD card required)
              </span>
              <span className="font-mono text-[#64748B]">
                Balance: ₹{walletBalance} → ₹{Math.max(0, walletBalance - totalCost)}
              </span>
            </div>
          </div>

          {/* Inline Error / Insufficient Balance */}
          {(!hasEnoughBalance || errorMessage) && (
            <div className="flex items-start justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  {errorMessage ||
                    `Insufficient UPI wallet balance. Add ₹${totalCost - walletBalance} or more to run this job.`}
                </span>
              </div>
              {!hasEnoughBalance && (
                <button
                  type="button"
                  onClick={() => {
                    onTopUp();
                    setErrorMessage('');
                  }}
                  className="shrink-0 rounded border border-amber-400 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  + Top Up ₹200
                </button>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!hasEnoughBalance}
              className="rounded-md bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#94A3B8] cursor-pointer"
            >
              Start Training Run (₹{totalCost})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

