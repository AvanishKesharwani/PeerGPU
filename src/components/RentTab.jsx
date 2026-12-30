import { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  Activity,
  Cpu,
  CheckCircle2,
  Clock,
  Play,
  ArrowUpDown,
  Scale,
  X,
  History,
  Tag,
} from 'lucide-react';
import {
  CAMPUS_GPU_NODES,
  ENVIRONMENT_OPTIONS,
  WORKLOAD_PRESETS,
  SAMPLE_SCRIPTS,
} from '../data/campusData';
import JobMonitor from './JobMonitor';

/**
 * Tab 1 — "Rent a GPU" (Renter Dashboard)
 * Features an interactive workload recommender with 1-click quick demo launch,
 * clickable environment filter pills, sorting, side-by-side node comparison,
 * session job history, and the live Job Monitor.
 */
export default function RentTab({
  activeJob,
  jobHistory,
  examBundleActive,
  onToggleExamBundle,
  onCloseJob,
  onReopenJob,
  onSelectNode,
  onQuickLaunch,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [maxRate, setMaxRate] = useState(50);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [environment, setEnvironment] = useState('All Environments');
  const [sortBy, setSortBy] = useState('recommended'); // 'recommended' | 'price' | 'uptime' | 'vram'
  const [activePresetId, setActivePresetId] = useState(WORKLOAD_PRESETS[0].id);
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const activePreset = WORKLOAD_PRESETS.find((p) => p.id === activePresetId) || WORKLOAD_PRESETS[0];
  const recommendedNode = CAMPUS_GPU_NODES.find((n) => n.id === activePreset.recommendedNodeId);
  const recommendedScript =
    SAMPLE_SCRIPTS.find((s) => s.id === activePreset.sampleScriptId) || SAMPLE_SCRIPTS[0];

  // Toggle node in the side-by-side comparison tray (max 3 nodes)
  function toggleCompare(nodeId) {
    setCompareIds((prev) => {
      if (prev.includes(nodeId)) return prev.filter((id) => id !== nodeId);
      if (prev.length >= 3) {
        onNotify({
          title: 'Compare limit reached',
          detail: 'You can compare up to 3 GPU nodes side by side.',
          tone: 'info',
        });
        return prev;
      }
      return [...prev, nodeId];
    });
  }

  // Filter and sort campus GPU nodes cleanly
  const filteredNodes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = CAMPUS_GPU_NODES.filter((node) => {
      const matchesSearch =
        !query ||
        node.gpuModel.toLowerCase().includes(query) ||
        node.nodeLabel.toLowerCase().includes(query) ||
        node.block.toLowerCase().includes(query) ||
        node.bestFor.toLowerCase().includes(query);

      const matchesRate = node.ratePerHour <= maxRate;
      const matchesStatus = !availableOnly || node.status === 'Available';
      const matchesEnv =
        environment === 'All Environments' || node.environments.includes(environment);

      return matchesSearch && matchesRate && matchesStatus && matchesEnv;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price') return a.ratePerHour - b.ratePerHour;
      if (sortBy === 'uptime') return b.uptime - a.uptime;
      if (sortBy === 'vram') return b.vramGb - a.vramGb || b.uptime - a.uptime;
      // Default: recommended match first, then available, then uptime
      const aRec = a.id === activePreset.recommendedNodeId ? 1 : 0;
      const bRec = b.id === activePreset.recommendedNodeId ? 1 : 0;
      if (aRec !== bRec) return bRec - aRec;
      if (a.status !== b.status) return a.status === 'Available' ? -1 : 1;
      return b.uptime - a.uptime;
    });
  }, [searchQuery, maxRate, availableOnly, environment, sortBy, activePreset.recommendedNodeId]);

  const compareNodes = CAMPUS_GPU_NODES.filter((n) => compareIds.includes(n.id));
  const availableCount = CAMPUS_GPU_NODES.filter((n) => n.status === 'Available').length;

  // Quick hostel occupancy summary computed straight from campusData.js
  const blockStats = useMemo(() => {
    const groups = {};
    CAMPUS_GPU_NODES.forEach((n) => {
      if (!groups[n.blockShort]) groups[n.blockShort] = { total: 0, free: 0 };
      groups[n.blockShort].total += 1;
      if (n.status === 'Available') groups[n.blockShort].free += 1;
    });
    return Object.entries(groups);
  }, []);

  function handleResetFilters() {
    setSearchQuery('');
    setMaxRate(50);
    setAvailableOnly(false);
    setEnvironment('All Environments');
    setSortBy('recommended');
  }

  return (
    <div className="animate-fade-in-up pb-10">
      {/* Page Heading & Live Block Occupancy */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
            Renter Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Campus Hostel GPU Nodes
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#475569]">
            Pick what you are training to highlight the best match, compare laptops side by side,
            or launch a simulated run in one click.
          </p>
        </div>

        {/* Live Hostel Block Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2">
            <span className="block text-[10px] uppercase tracking-wider text-[#64748B]">
              Online Now
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#0F172A]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-status-pulse" />
              {availableCount} / {CAMPUS_GPU_NODES.length} Free
            </span>
          </div>
          {blockStats.map(([block, stats]) => (
            <div
              key={block}
              className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2"
            >
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                {block}
              </span>
              <span className="font-mono text-xs font-semibold text-[#0F172A]">
                {stats.free}/{stats.total} free
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Job Monitor */}
      {activeJob && (
        <JobMonitor
          key={activeJob.jobId}
          job={activeJob}
          onClose={onCloseJob}
          onNotify={onNotify}
          onRunAnother={() => {
            onCloseJob();
            if (recommendedNode) onSelectNode(recommendedNode, recommendedScript);
          }}
        />
      )}

      {/* Interactive Workload Recommender + 1-Click Quick Launch */}
      <section className="mb-6 rounded-lg border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              What are you running today?
            </h2>
            <p className="text-xs text-[#64748B]">
              Choose a workload to highlight the best-value campus node automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleExamBundle}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              examBundleActive
                ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            {examBundleActive ? 'Exam Bundle Applied (-20%)' : 'Apply Exam Bundle (-20%)'}
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {WORKLOAD_PRESETS.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActivePresetId(preset.id)}
                className={`rounded-md border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#0F766E] bg-[#F0FDFA] shadow-xs'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1] hover:bg-white'
                }`}
              >
                <span
                  className={`block text-xs font-semibold ${
                    isSelected ? 'text-[#0F766E]' : 'text-[#0F172A]'
                  }`}
                >
                  {preset.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#64748B]">
                  {preset.subtitle} · {preset.minVramGb}GB+
                </span>
              </button>
            );
          })}
        </div>

        {/* Highlighted Recommendation Action Bar */}
        {recommendedNode && (
          <div className="mt-3.5 flex flex-col gap-3 rounded-md border border-[#0F766E]/25 bg-[#F0FDFA]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs">
              <p className="font-semibold text-[#0F172A]">
                Best Match: <span className="text-[#0F766E]">{recommendedNode.gpuModel}</span>{' '}
                <span className="font-mono text-[#64748B]">
                  ({recommendedNode.nodeLabel} · ₹{recommendedNode.ratePerHour}/hr)
                </span>
              </p>
              <p className="mt-0.5 text-[#475569]">{activePreset.reason}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectNode(recommendedNode, recommendedScript)}
                className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                Customize
              </button>
              <button
                type="button"
                onClick={() =>
                  onQuickLaunch(recommendedNode, recommendedScript, activePreset.typicalHours)
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Quick-Launch Demo ({activePreset.typicalHours}h)
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Recent Runs Strip (only shown after the user starts at least one run) */}
      {jobHistory.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
            <History className="h-3.5 w-3.5 text-[#0F766E]" />
            Session Runs:
          </span>
          {jobHistory.map((item) => (
            <button
              key={item.jobId}
              type="button"
              onClick={() => onReopenJob(item)}
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] text-[#0F172A] transition-colors hover:border-[#0F766E]/50 hover:bg-[#F0FDFA] cursor-pointer"
            >
              <span className="font-semibold text-[#0F766E]">{item.jobId}</span>
              <span>{item.node.gpuModel}</span>
              <span className="text-[#64748B]">₹{item.totalCost}</span>
            </button>
          ))}
        </div>
      )}

      {/* Filter Pills + Search + Sort Bar */}
      <div className="mb-5 rounded-lg border border-[#E2E8F0] bg-white p-3.5 space-y-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search RTX model, block, or use case..."
              className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Max Hourly Rate */}
          <div className="flex items-center gap-2.5 md:col-span-3">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <div className="flex-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#475569]">Max rate</span>
                <span className="font-mono font-semibold text-[#0F172A]">₹{maxRate}/hr</span>
              </div>
              <input
                type="range"
                min={25}
                max={50}
                step={1}
                value={maxRate}
                onChange={(e) => setMaxRate(Number(e.target.value))}
                className="w-full cursor-pointer"
                aria-label="Maximum hourly rate in INR"
              />
            </div>
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-1.5 md:col-span-3">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort GPU nodes"
              className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-2 text-xs text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            >
              <option value="recommended">Sort: Best Match First</option>
              <option value="price">Sort: Lowest ₹/hr</option>
              <option value="uptime">Sort: Highest Uptime</option>
              <option value="vram">Sort: Most VRAM</option>
            </select>
          </div>

          {/* Available Now Toggle */}
          <div className="flex items-center md:col-span-2 md:justify-end">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] whitespace-nowrap cursor-pointer">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0F766E]"
              />
              Available Now
            </label>
          </div>
        </div>

        {/* Clickable Environment Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {ENVIRONMENT_OPTIONS.map((env) => {
              const isSelected = environment === env;
              return (
                <button
                  key={env}
                  type="button"
                  onClick={() => setEnvironment(env)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                  }`}
                >
                  {env}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-[#64748B]">
              {filteredNodes.length} of {CAMPUS_GPU_NODES.length} nodes
            </span>
            {(searchQuery || maxRate < 50 || availableOnly || environment !== 'All Environments') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-medium text-[#0284C7] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Node Grid */}
      {filteredNodes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#0F172A]">
            No hostel GPU nodes match your current filters.
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Try raising the max ₹/hr slider or selecting &ldquo;All Environments&rdquo;.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-md border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNodes.map((node) => {
            const isAvailable = node.status === 'Available';
            const isRecommended = node.id === activePreset.recommendedNodeId;
            const isRunningHere = activeJob?.node?.id === node.id;
            const isCompared = compareIds.includes(node.id);
            const effectiveRate = examBundleActive
              ? Math.round(node.ratePerHour * 0.8)
              : node.ratePerHour;

            return (
              <article
                key={node.id}
                className={`group flex flex-col justify-between rounded-lg border bg-white p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
                  isRunningHere
                    ? 'border-[#0284C7] ring-1 ring-[#0284C7]/25'
                    : isRecommended
                      ? 'border-[#0F766E] ring-1 ring-[#0F766E]/15'
                      : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  {/* Highlight Banner */}
                  {(isRunningHere || isRecommended) && (
                    <div
                      className={`-mx-5 -mt-5 mb-3.5 flex items-center justify-between rounded-t-lg border-b px-5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                        isRunningHere
                          ? 'border-[#0284C7]/20 bg-[#F0F9FF] text-[#0369A1]'
                          : 'border-[#0F766E]/20 bg-[#F0FDFA] text-[#0F766E]'
                      }`}
                    >
                      <span>
                        {isRunningHere
                          ? 'Your Job Running Here'
                          : `Best Match · ${activePreset.title}`}
                      </span>
                      <span>Est. {activePreset.typicalHours}h</span>
                    </div>
                  )}

                  {/* Card Top: Node ID & Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#0F766E]">
                        {node.nodeLabel}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{node.block}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${
                        isAvailable
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isAvailable ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-status-pulse" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {node.status}
                    </span>
                  </div>

                  {/* GPU Model & Price */}
                  <div className="mt-4 flex items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#0F172A]">
                        {node.gpuModel}
                      </h3>
                      <p className="font-mono text-xs text-[#475569]">
                        {node.vram} · <span className="font-sans text-[#64748B]">{node.bestFor}</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {examBundleActive && (
                        <span className="block font-mono text-[11px] text-[#94A3B8] line-through">
                          ₹{node.ratePerHour}/hr
                        </span>
                      )}
                      <span className="font-mono text-lg font-bold text-[#0F172A]">
                        ₹{effectiveRate}
                      </span>
                      <span className="font-mono text-xs text-[#64748B]">/hr</span>
                    </div>
                  </div>

                  {/* Specs Grid */}
                  <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                    <div>
                      <dt className="text-[11px] text-[#64748B]">Uptime Score</dt>
                      <dd className="mt-0.5 inline-flex items-center gap-1 font-mono font-medium text-[#0F172A]">
                        <Activity className="h-3 w-3 text-[#0F766E]" />
                        {node.uptime.toFixed(1)}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#64748B]">System Memory</dt>
                      <dd className="mt-0.5 inline-flex items-center gap-1 font-mono font-medium text-[#0F172A]">
                        <Cpu className="h-3 w-3 text-[#64748B]" />
                        {node.ram}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#64748B]">Processor</dt>
                      <dd className="mt-0.5 truncate font-mono text-[11px] text-[#334155]">
                        {node.cpu}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#64748B]">CUDA / Latency</dt>
                      <dd className="mt-0.5 font-mono text-[11px] text-[#334155]">
                        {node.cudaVersion} · {node.latencyMs}ms
                      </dd>
                    </div>
                  </dl>

                  {/* Environments */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {node.environments.map((env) => (
                      <span
                        key={env}
                        className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] text-[#475569]"
                      >
                        {env}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => onSelectNode(node, isRecommended ? recommendedScript : null)}
                    className={`flex-1 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isAvailable
                        ? 'bg-[#0F766E] text-white hover:bg-[#115E59] cursor-pointer'
                        : 'border border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                    }`}
                  >
                    {isAvailable ? 'Select & Run Job' : 'Currently In Use'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(node.id)}
                    aria-pressed={isCompared}
                    title="Compare specs side by side"
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isCompared
                        ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                    }`}
                  >
                    {isCompared ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Scale className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">{isCompared ? 'Added' : 'Compare'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Compare Tray */}
      {compareNodes.length > 0 && (
        <div className="animate-fade-in-up fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-wrap items-center justify-between gap-3 rounded-lg border border-[#0F172A] bg-[#0F172A] px-4 py-3 text-white shadow-xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Scale className="h-4 w-4 text-teal-400" />
            <span className="font-medium">Comparing ({compareNodes.length}/3):</span>
            {compareNodes.map((n) => (
              <span
                key={n.id}
                className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px]"
              >
                {n.gpuModel}
                <button
                  type="button"
                  onClick={() => toggleCompare(n.id)}
                  aria-label={`Remove ${n.gpuModel}`}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded px-2 py-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={compareNodes.length < 2}
              onClick={() => setShowCompareModal(true)}
              className="rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#14B8A6] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 cursor-pointer"
            >
              Compare Side by Side
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Node Comparison Modal */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Compare GPU nodes"
        >
          <div className="animate-fade-in-up w-full max-w-3xl overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#0F766E]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Side-by-Side Node Comparison
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="rounded p-1 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-white">
                    <th className="px-5 py-3 font-mono text-[11px] uppercase text-[#64748B]">
                      Spec
                    </th>
                    {compareNodes.map((node) => (
                      <th key={node.id} className="px-5 py-3">
                        <span className="block text-sm font-semibold text-[#0F172A]">
                          {node.gpuModel}
                        </span>
                        <span className="font-mono text-[11px] font-normal text-[#0F766E]">
                          {node.nodeLabel}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  <tr>
                    <td className="px-5 py-2.5 text-[#64748B]">Hourly Rate</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-2.5 font-mono font-bold text-[#0F172A]">
                        ₹{n.ratePerHour}/hr
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-2.5 text-[#64748B]">VRAM / Memory</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-2.5 font-mono text-[#0F172A]">
                        {n.vram} · {n.ram}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-2.5 text-[#64748B]">Uptime Reliability</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-2.5 font-mono text-[#0F172A]">
                        {n.uptime.toFixed(1)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-2.5 text-[#64748B]">Avg Temp / Latency</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-2.5 font-mono text-[#0F172A]">
                        {n.avgTempCelsius}°C · {n.latencyMs}ms
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-2.5 text-[#64748B]">CUDA / Jobs Run</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-2.5 font-mono text-[#0F172A]">
                        {n.cudaVersion} · {n.completedJobs} jobs
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 text-[#64748B]">Action</td>
                    {compareNodes.map((n) => (
                      <td key={n.id} className="px-5 py-3">
                        <button
                          type="button"
                          disabled={n.status !== 'Available'}
                          onClick={() => {
                            setShowCompareModal(false);
                            onSelectNode(n, null);
                          }}
                          className="rounded-md bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] cursor-pointer"
                        >
                          {n.status === 'Available' ? 'Select & Run' : 'Busy'}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
