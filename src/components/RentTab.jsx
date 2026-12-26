import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Activity, Cpu, CheckCircle2, Clock } from 'lucide-react';
import { CAMPUS_GPU_NODES, ENVIRONMENT_OPTIONS } from '../data/campusData';
import JobMonitor from './JobMonitor';

/**
 * Tab 1 — "Rent a GPU" (Renter Dashboard)
 * Displays the live Job Monitor (when a run is active), compact filter controls,
 * and the grid of 5 campus hostel GPU nodes loaded from src/data/campusData.js.
 */
export default function RentTab({ activeJob, onCloseJob, onSelectNode }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [maxRate, setMaxRate] = useState(50);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [environment, setEnvironment] = useState('All Environments');

  // Filter campus GPU nodes whenever any filter input changes
  const filteredNodes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CAMPUS_GPU_NODES.filter((node) => {
      const matchesSearch =
        !query ||
        node.gpuModel.toLowerCase().includes(query) ||
        node.nodeLabel.toLowerCase().includes(query) ||
        node.block.toLowerCase().includes(query) ||
        node.vram.toLowerCase().includes(query);

      const matchesRate = node.ratePerHour <= maxRate;
      const matchesStatus = !availableOnly || node.status === 'Available';
      const matchesEnv =
        environment === 'All Environments' || node.environments.includes(environment);

      return matchesSearch && matchesRate && matchesStatus && matchesEnv;
    });
  }, [searchQuery, maxRate, availableOnly, environment]);

  const availableCount = CAMPUS_GPU_NODES.filter((n) => n.status === 'Available').length;

  function handleResetFilters() {
    setSearchQuery('');
    setMaxRate(50);
    setAvailableOnly(false);
    setEnvironment('All Environments');
  }

  return (
    <div>
      {/* Page Heading & Quick Stats */}
      <div className="mb-6 flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
            Renter Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Campus Hostel GPU Nodes
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#475569]">
            Rent idle RTX laptops from verified hostel peers for PyTorch, TensorFlow, and CUDA
            lab workloads. Billed hourly in INR via UPI with automatic checkpointing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2">
            <span className="block text-[10px] uppercase tracking-wider text-[#64748B]">
              Nodes Online
            </span>
            <span className="font-mono text-sm font-semibold text-[#0F172A]">
              {availableCount} / {CAMPUS_GPU_NODES.length} Available
            </span>
          </div>
          <div className="rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2">
            <span className="block text-[10px] uppercase tracking-wider text-[#64748B]">
              Hourly Range
            </span>
            <span className="font-mono text-sm font-semibold text-[#0F172A]">
              ₹25 – ₹45 / hr
            </span>
          </div>
        </div>
      </div>

      {/* Live Job Monitor (appears immediately after clicking "Start Training Run") */}
      {activeJob && (
        <JobMonitor
          key={activeJob.jobId}
          job={activeJob}
          onClose={onCloseJob}
        />
      )}

      {/* Compact Filter Bar */}
      <div className="mb-6 rounded-lg border border-[#E2E8F0] bg-white p-3.5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          {/* GPU Search */}
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search GPU model or hostel node..."
              className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Environment Dropdown */}
          <div className="md:col-span-3">
            <select
              value={environment}
              onChange={(e) => setEnvironment(e.target.value)}
              aria-label="Filter by environment"
              className="w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            >
              {ENVIRONMENT_OPTIONS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          {/* Max Hourly Rate Filter */}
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

          {/* Available Now Toggle */}
          <div className="flex items-center justify-between md:col-span-2 md:justify-end">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer whitespace-nowrap">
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
      </div>

      {/* Results Count */}
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-xs text-[#64748B]">
          Showing {filteredNodes.length} of {CAMPUS_GPU_NODES.length} campus nodes
        </p>
        {(searchQuery || maxRate < 50 || availableOnly || environment !== 'All Environments') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-medium text-[#0284C7] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Node Grid */}
      {filteredNodes.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#0F172A]">
            No hostel GPU nodes match your current filters.
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Try raising the max ₹/hr limit or clearing the environment filter.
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
            return (
              <article
                key={node.id}
                className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]"
              >
                <div>
                  {/* Card Top: Node ID & Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-medium text-[#0F766E]">
                        {node.nodeLabel}
                      </p>
                      <p className="text-[11px] text-[#64748B]">{node.block}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${
                        isAvailable
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isAvailable ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {node.status}
                    </span>
                  </div>

                  {/* GPU Model & VRAM */}
                  <div className="mt-4 flex items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight text-[#0F172A]">
                        {node.gpuModel}
                      </h2>
                      <p className="font-mono text-xs text-[#475569]">{node.vram}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-lg font-bold text-[#0F172A]">
                        ₹{node.ratePerHour}
                      </span>
                      <span className="font-mono text-xs text-[#64748B]">/hr</span>
                    </div>
                  </div>

                  {/* Technical Specs Grid */}
                  <dl className="mt-3.5 grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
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

                  {/* Supported Environment Tags */}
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

                {/* Action Button */}
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSelectNode(node)}
                  className={`mt-5 w-full rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isAvailable
                      ? 'bg-[#0F766E] text-white hover:bg-[#115E59] cursor-pointer'
                      : 'border border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  {isAvailable ? 'Select & Run Job' : 'Currently In Use'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

