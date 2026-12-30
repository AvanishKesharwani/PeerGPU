import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  WifiOff,
  Wifi,
  Zap,
  ShieldCheck,
  Terminal,
  Activity,
} from 'lucide-react';
import {
  CAMPUS_GPU_NODES,
  SAMPLE_SCRIPTS,
  HOST_PAYOUT_PERCENT,
} from '../data/campusData';

const RENTER_STUDENTS = [
  { id: 'r1', label: 'Aarav · 8GB Laptop', block: 'Hostel B' },
  { id: 'r2', label: 'Meera · 16GB Ultrabook', block: 'Hostel C' },
  { id: 'r3', label: 'Rohan · 8GB Laptop', block: 'Day Scholar' },
];

function nowStamp() {
  return new Date().toTimeString().slice(0, 8);
}

function createInitialSim() {
  return {
    tick: 0,
    nextJobNum: 9100,
    nodes: CAMPUS_GPU_NODES.map((n) => ({
      id: n.id,
      nodeLabel: n.nodeLabel,
      gpuModel: n.gpuModel,
      vramGb: n.vramGb,
      ratePerHour: n.ratePerHour,
      blockShort: n.blockShort,
      latencyMs: n.latencyMs,
      online: true,
      temp: 52,
      currentJob: null,
    })),
    queue: [],
    stats: {
      completed: 0,
      checkpoints: 0,
      recovered: 0,
      grossInr: 0,
      hostPaidInr: 0,
    },
    events: [
      {
        time: nowStamp(),
        type: 'INFO',
        text: 'Campus simulation initialized with 5 hostel RTX nodes and encrypted checkpoint relay.',
      },
    ],
  };
}

function makeJob(num, priority = false) {
  const script = SAMPLE_SCRIPTS[num % SAMPLE_SCRIPTS.length];
  const renter = RENTER_STUDENTS[num % RENTER_STUDENTS.length];
  return {
    id: `SIM-${num}`,
    scriptName: script.filename,
    renterId: renter.id,
    renterLabel: renter.label,
    vramNeeded: Math.min(8, Math.ceil(script.estimatedVramGb)),
    progress: 0,
    lastCheckpoint: 0,
    hours: 1 + (num % 3),
    priority,
    recoveredFrom: null,
  };
}

/**
 * Pure helper that advances the simulation by 1 tick.
 * Keeping this pure avoids any side effects inside React state updaters.
 */
function stepSimulation(prev) {
  const tick = prev.tick + 1;
  let nextJobNum = prev.nextJobNum;
  const nodes = prev.nodes.map((n) => ({ ...n }));
  let queue = [...prev.queue];
  const stats = { ...prev.stats };
  const newLogs = [];

  // 1. Advance every running job
  for (const node of nodes) {
    if (!node.online) {
      node.temp = Math.max(40, node.temp - 2);
      continue;
    }
    if (!node.currentJob) {
      node.temp = Math.max(46, node.temp - 2);
      continue;
    }

    const step = node.vramGb >= 8 ? 16 : 12;
    const updatedProgress = Math.min(100, node.currentJob.progress + step);
    const crossedCheckpoint =
      Math.floor(updatedProgress / 25) > Math.floor(node.currentJob.progress / 25) &&
      updatedProgress < 100;

    node.temp = Math.min(75, Math.max(60, node.temp + (tick % 2 === 0 ? 2 : 1)));

    if (crossedCheckpoint) {
      stats.checkpoints += 1;
      node.currentJob = {
        ...node.currentJob,
        progress: updatedProgress,
        lastCheckpoint: updatedProgress,
      };
      newLogs.push({
        type: 'CKPT',
        text: `Checkpoint saved for ${node.currentJob.id} (${updatedProgress}%) on ${node.nodeLabel}.`,
      });
    } else if (updatedProgress >= 100) {
      const cost = node.ratePerHour * node.currentJob.hours;
      const hostPayout = Math.round((cost * HOST_PAYOUT_PERCENT) / 100);
      stats.completed += 1;
      stats.grossInr += cost;
      stats.hostPaidInr += hostPayout;
      newLogs.push({
        type: 'SETTLE',
        text: `${node.currentJob.id} done on ${node.nodeLabel}. Settled ₹${hostPayout} (${HOST_PAYOUT_PERCENT}%) via UPI (gross ₹${cost}).`,
      });
      node.currentJob = null;
    } else {
      node.currentJob = { ...node.currentJob, progress: updatedProgress };
    }
  }

  // 2. Keep steady realistic campus traffic arriving
  const activeCount = nodes.filter((n) => n.online && n.currentJob).length;
  if (queue.length === 0 && activeCount < 2 && tick % 2 === 1) {
    const autoJob = makeJob(nextJobNum++, false);
    queue.push(autoJob);
    newLogs.push({
      type: 'QUEUE',
      text: `Incoming ${autoJob.id} (${autoJob.scriptName}) from ${autoJob.renterLabel}.`,
    });
  }

  // 3. Dispatch queued jobs (priority first) to idle online nodes that match VRAM
  if (queue.length > 0) {
    queue.sort((a, b) => Number(b.priority) - Number(a.priority));
    const remaining = [];
    for (const job of queue) {
      const candidate = nodes.find(
        (n) => n.online && !n.currentJob && n.vramGb >= job.vramNeeded
      );
      if (candidate) {
        candidate.currentJob = job;
        if (job.recoveredFrom) {
          stats.recovered += 1;
          newLogs.push({
            type: 'MIGRATE',
            text: `Failover complete: ${job.id} resumed from ${job.progress}% checkpoint on ${candidate.nodeLabel} (was ${job.recoveredFrom}).`,
          });
        } else {
          newLogs.push({
            type: 'ROUTE',
            text: `Routed ${job.id} (${job.scriptName}) -> ${candidate.nodeLabel} (${candidate.gpuModel}, ${candidate.latencyMs}ms).`,
          });
        }
      } else {
        remaining.push(job);
      }
    }
    queue = remaining;
  }

  const events =
    newLogs.length > 0
      ? [...prev.events.slice(-36), ...newLogs.map((l) => ({ time: nowStamp(), ...l }))]
      : prev.events;

  return { tick, nextJobNum, nodes, queue, stats, events };
}

/**
 * Interactive Campus Network Simulation ("Live Simulation" tab).
 * Visually animates student ML jobs flowing from basic laptops through the
 * PeerGPU Scheduler & Checkpoint Relay to Hostel RTX nodes, with clickable
 * Wi-Fi drop failover, Exam-Week queue surges, and automated UPI settlement.
 */
export default function SimulationTab({ onNotify }) {
  const [sim, setSim] = useState(createInitialSim);
  const [isRunning, setIsRunning] = useState(true);
  const [speed, setSpeed] = useState(1); // 1x or 2x
  const [logFilter, setLogFilter] = useState('ALL');
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [sim.events, logFilter]);

  useEffect(() => {
    if (!isRunning) return undefined;
    const tickMs = speed === 2 ? 550 : 1050;
    const interval = setInterval(() => {
      setSim((prev) => stepSimulation(prev));
    }, tickMs);
    return () => clearInterval(interval);
  }, [isRunning, speed]);

  function handleSpawnJob() {
    setSim((prev) => {
      const job = makeJob(prev.nextJobNum, false);
      return {
        ...prev,
        nextJobNum: prev.nextJobNum + 1,
        queue: [...prev.queue, job],
        events: [
          ...prev.events.slice(-38),
          {
            time: nowStamp(),
            type: 'QUEUE',
            text: `Manual request ${job.id} (${job.scriptName}, ${job.vramNeeded}GB VRAM) from ${job.renterLabel}.`,
          },
        ],
      };
    });
  }

  function handleExamSurge() {
    setSim((prev) => {
      const batch = [
        makeJob(prev.nextJobNum, true),
        makeJob(prev.nextJobNum + 1, false),
        makeJob(prev.nextJobNum + 2, false),
        makeJob(prev.nextJobNum + 3, true),
      ];
      return {
        ...prev,
        nextJobNum: prev.nextJobNum + 4,
        queue: [...prev.queue, ...batch],
        events: [
          ...prev.events.slice(-38),
          {
            time: nowStamp(),
            type: 'QUEUE',
            text: 'Exam-Week Surge: 4 concurrent jobs queued (2 priority). Load balancer routing across hostels.',
          },
        ],
      };
    });
    onNotify?.({
      title: 'Exam-Week Surge triggered',
      detail: '4 jobs added to the scheduler queue to show parallel routing.',
      tone: 'info',
    });
  }

  function handleToggleNodeOnline(nodeId) {
    const target = sim.nodes.find((n) => n.id === nodeId);
    if (!target) return;

    setSim((prev) => {
      let nextQueue = [...prev.queue];
      const newLogs = [];
      const nodes = prev.nodes.map((node) => {
        if (node.id !== nodeId) return node;
        if (node.online) {
          if (node.currentJob) {
            const stranded = {
              ...node.currentJob,
              progress: node.currentJob.lastCheckpoint,
              priority: true,
              recoveredFrom: node.nodeLabel,
            };
            nextQueue = [stranded, ...nextQueue];
            newLogs.push({
              time: nowStamp(),
              type: 'FAULT',
              text: `Wi-Fi drop on ${node.nodeLabel}! ${stranded.id} paused at ${stranded.progress}% checkpoint and queued for failover.`,
            });
          } else {
            newLogs.push({
              time: nowStamp(),
              type: 'FAULT',
              text: `${node.nodeLabel} (${node.gpuModel}) marked offline by simulation.`,
            });
          }
          return { ...node, online: false, temp: 41, currentJob: null };
        }
        newLogs.push({
          time: nowStamp(),
          type: 'INFO',
          text: `${node.nodeLabel} (${node.gpuModel}) reconnected to campus relay.`,
        });
        return { ...node, online: true, temp: 50 };
      });
      return {
        ...prev,
        nodes,
        queue: nextQueue,
        events: [...prev.events.slice(-38), ...newLogs],
      };
    });

    if (target.online && target.currentJob) {
      onNotify?.({
        title: `${target.nodeLabel} disconnected`,
        detail: `Migrating ${target.currentJob.id} from ${target.currentJob.lastCheckpoint}% checkpoint to backup node.`,
        tone: 'info',
      });
    }
  }

  function handleReset() {
    setSim(createInitialSim());
    setIsRunning(true);
  }

  const { nodes, queue, stats, events } = sim;
  const activeJobsCount = nodes.filter((n) => n.online && n.currentJob).length;
  const onlineNodesCount = nodes.filter((n) => n.online).length;
  const filteredEvents =
    logFilter === 'ALL' ? events : events.filter((ev) => ev.type === logFilter);

  const renterCoords = [
    { id: 'r1', x: 18, y: 78 },
    { id: 'r2', x: 18, y: 182 },
    { id: 'r3', x: 18, y: 286 },
  ];
  const hubCenter = { x: 430, y: 182 };
  const nodeYPositions = [42, 112, 182, 252, 322];

  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E]">
            Live Network Sandbox
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Campus GPU Grid Simulation
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#475569]">
            Watch student jobs route from basic laptops through the checkpoint relay to idle
            hostel GPUs. Click any hostel node to simulate a Wi-Fi drop and watch automatic
            failover.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              isRunning
                ? 'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                : 'bg-[#0F766E] text-white hover:bg-[#115E59]'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" /> Pause Sim
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" /> Resume Sim
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSpawnJob}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0F766E]/40 bg-[#F0FDFA] px-3 py-2 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#0F766E] hover:text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Spawn Job
          </button>

          <button
            type="button"
            onClick={handleExamSurge}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" /> Exam-Week Surge
          </button>

          <div className="inline-flex overflow-hidden rounded-md border border-[#CBD5E1] bg-white font-mono text-[11px]">
            {[1, 2].map((factor) => (
              <button
                key={factor}
                type="button"
                onClick={() => setSpeed(factor)}
                className={`px-2.5 py-2 font-medium cursor-pointer ${
                  speed === factor
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                {factor}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="Reset simulation"
            className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard label="Active Jobs" value={`${activeJobsCount} / ${onlineNodesCount}`} accent="teal" />
        <MetricCard label="Queued Jobs" value={String(queue.length)} accent={queue.length > 0 ? 'amber' : 'slate'} />
        <MetricCard label="Completed" value={String(stats.completed)} accent="slate" />
        <MetricCard label="Checkpoints" value={String(stats.checkpoints)} accent="cyan" />
        <MetricCard label="Failovers Saved" value={String(stats.recovered)} accent="teal" />
        <MetricCard
          label="Host Payouts (82%)"
          value={`₹${stats.hostPaidInr.toLocaleString('en-IN')}`}
          accent="teal"
        />
      </div>

      {/* Interactive Topology Canvas */}
      <section className="overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[#0F172A]">
            <Activity className="h-4 w-4 text-[#0F766E]" />
            Live Campus Routing Topology
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#0F766E]" />
              Active Job Flow
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-[#0284C7]" />
              Checkpoint Recovery
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
              Node Offline
            </span>
          </div>
        </div>

        {/* Desktop Interactive SVG Map */}
        <div className="hidden overflow-x-auto bg-[#F8FAFC]/50 p-3 md:block">
          <svg
            viewBox="0 0 920 364"
            className="mx-auto w-full max-w-5xl"
            role="img"
            aria-label="Interactive PeerGPU campus routing topology"
          >
            <text x="108" y="20" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
              RENTER LAPTOPS
            </text>
            <text x={hubCenter.x} y="20" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
              SCHEDULER & CHECKPOINT RELAY
            </text>
            <text x="748" y="20" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono, monospace">
              HOSTEL RTX NODES (CLICK TO DROP/RESTORE)
            </text>

            {/* Lines: Renters -> Hub */}
            {renterCoords.map((rc) => {
              const hasActive = nodes.some(
                (n) => n.currentJob && n.currentJob.renterId === rc.id
              );
              const linePath = `M ${rc.x + 180} ${rc.y} C ${rc.x + 250} ${rc.y}, ${hubCenter.x - 140} ${hubCenter.y}, ${hubCenter.x - 95} ${hubCenter.y}`;
              return (
                <path
                  key={rc.id}
                  d={linePath}
                  fill="none"
                  stroke={hasActive ? '#0284C7' : '#CBD5E1'}
                  strokeWidth={hasActive ? '2.2' : '1.4'}
                  strokeDasharray={hasActive ? '6 6' : undefined}
                  className={hasActive && isRunning ? 'animate-packet-flow' : undefined}
                />
              );
            })}

            {/* Lines: Hub -> Hostel Nodes */}
            {nodes.map((node, idx) => {
              const ny = nodeYPositions[idx];
              const isActive = node.online && Boolean(node.currentJob);
              const isRecovered = isActive && Boolean(node.currentJob?.recoveredFrom);
              const linePath = `M ${hubCenter.x + 95} ${hubCenter.y} C ${hubCenter.x + 145} ${hubCenter.y}, 540 ${ny}, 596 ${ny}`;
              return (
                <path
                  key={node.id}
                  d={linePath}
                  fill="none"
                  stroke={
                    !node.online
                      ? '#FCA5A5'
                      : isRecovered
                        ? '#0284C7'
                        : isActive
                          ? '#0F766E'
                          : '#CBD5E1'
                  }
                  strokeWidth={isActive ? '2.4' : '1.4'}
                  strokeDasharray={!node.online ? '3 4' : isActive ? '6 6' : undefined}
                  className={isActive && isRunning ? 'animate-packet-flow' : undefined}
                />
              );
            })}

            {/* Renter Laptops */}
            {RENTER_STUDENTS.map((renter, idx) => {
              const rc = renterCoords[idx];
              const sending = nodes.some((n) => n.currentJob?.renterId === renter.id);
              return (
                <g key={renter.id} transform={`translate(${rc.x}, ${rc.y - 26})`}>
                  <rect
                    width="180"
                    height="52"
                    rx="6"
                    fill="#FFFFFF"
                    stroke={sending ? '#0284C7' : '#CBD5E1'}
                    strokeWidth={sending ? '1.8' : '1.2'}
                  />
                  <text x="12" y="21" fill="#0F172A" fontSize="11.5" fontWeight="600" fontFamily="Inter, sans-serif">
                    {renter.label}
                  </text>
                  <text x="12" y="38" fill={sending ? '#0284C7' : '#64748B'} fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {sending ? 'STREAMING JOB' : renter.block}
                  </text>
                </g>
              );
            })}

            {/* Center Relay Hub */}
            <g transform={`translate(${hubCenter.x - 95}, ${hubCenter.y - 68})`}>
              <rect
                width="190"
                height="136"
                rx="8"
                fill="#0F172A"
                stroke="#0F766E"
                strokeWidth="2"
              />
              <text x="95" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="Inter, sans-serif">
                PeerGPU Relay
              </text>
              <text x="95" y="43" textAnchor="middle" fill="#5EEAD4" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                DOCKER + UPI ESCROW
              </text>
              <line x1="18" y1="54" x2="172" y2="54" stroke="#334155" strokeWidth="1" />
              <text x="95" y="76" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono, monospace">
                QUEUE: {queue.length} waiting
              </text>
              <text x="95" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                CKPTS: {stats.checkpoints} saved
              </text>
              <text x="95" y="116" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                SAVED: {stats.recovered} failovers
              </text>
            </g>

            {/* Hostel RTX Nodes */}
            {nodes.map((node, idx) => {
              const ny = nodeYPositions[idx];
              const isActive = node.online && Boolean(node.currentJob);
              const pct = node.currentJob?.progress || 0;
              return (
                <g
                  key={node.id}
                  transform={`translate(596, ${ny - 28})`}
                  onClick={() => handleToggleNodeOnline(node.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    width="306"
                    height="56"
                    rx="6"
                    fill={!node.online ? '#FEF2F2' : isActive ? '#F0FDFA' : '#FFFFFF'}
                    stroke={!node.online ? '#EF4444' : isActive ? '#0F766E' : '#CBD5E1'}
                    strokeWidth={isActive || !node.online ? '1.8' : '1.2'}
                  />
                  <text x="12" y="19" fill="#0F172A" fontSize="11.5" fontWeight="600" fontFamily="Inter, sans-serif">
                    {node.nodeLabel} · {node.gpuModel}
                  </text>
                  <text
                    x="294"
                    y="19"
                    textAnchor="end"
                    fill={!node.online ? '#DC2626' : isActive ? '#0F766E' : '#64748B'}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {!node.online ? 'OFFLINE' : isActive ? `${pct}% · ${node.temp}°C` : `IDLE · ${node.temp}°C`}
                  </text>
                  <text x="12" y="34" fill="#475569" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                    {!node.online
                      ? 'Click to reconnect node'
                      : node.currentJob
                        ? `${node.currentJob.id} · ${node.currentJob.scriptName}${node.currentJob.recoveredFrom ? ' (resumed)' : ''}`
                        : `${node.vramGb}GB VRAM · ₹${node.ratePerHour}/hr · Click to drop Wi-Fi`}
                  </text>
                  <rect x="12" y="42" width="282" height="6" rx="3" fill="#E2E8F0" />
                  {isActive && (
                    <rect
                      x="12"
                      y="42"
                      width={Math.max(8, (282 * pct) / 100)}
                      height="6"
                      rx="3"
                      fill={node.currentJob?.recoveredFrom ? '#0284C7' : '#0F766E'}
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile Interactive Node Cards */}
        <div className="grid grid-cols-1 gap-2.5 p-4 md:hidden">
          {nodes.map((node) => {
            const isActive = node.online && Boolean(node.currentJob);
            return (
              <div
                key={node.id}
                className={`rounded-md border p-3 ${
                  !node.online
                    ? 'border-red-300 bg-red-50'
                    : isActive
                      ? 'border-[#0F766E] bg-[#F0FDFA]'
                      : 'border-[#E2E8F0] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#0F172A]">
                      {node.nodeLabel} · {node.gpuModel}
                    </p>
                    <p className="font-mono text-[10px] text-[#475569]">
                      {!node.online
                        ? 'Offline (simulated drop)'
                        : node.currentJob
                          ? `${node.currentJob.id} · ${node.currentJob.progress}%`
                          : `Idle · ₹${node.ratePerHour}/hr`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleNodeOnline(node.id)}
                    className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                      node.online
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    }`}
                  >
                    {node.online ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
                    {node.online ? 'Drop' : 'Restore'}
                  </button>
                </div>
                {isActive && (
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                    <div
                      className="h-full bg-[#0F766E] transition-all"
                      style={{ width: `${node.currentJob.progress}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-[11px] text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
            Click any active Hostel Node to simulate a Wi-Fi drop — watch its job migrate from
            the latest checkpoint.
          </span>
          <span className="font-mono text-[10px] text-[#64748B]">
            Waiting in queue: {queue.length}
          </span>
        </div>
      </section>

      {/* Scheduler Event Stream */}
      <section className="overflow-hidden rounded-lg border border-[#CBD5E1] bg-[#0F172A]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <Terminal className="h-3.5 w-3.5 text-teal-400" />
            <span>Scheduler Event Log</span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {['ALL', 'ROUTE', 'CKPT', 'FAULT', 'MIGRATE', 'SETTLE'].map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setLogFilter(filter)}
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                  logFilter === filter
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
        <div className="terminal-scroll h-48 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed text-slate-200">
          {filteredEvents.length === 0 ? (
            <p className="text-slate-500">No events for filter &ldquo;{logFilter}&rdquo; yet.</p>
          ) : (
            filteredEvents.map((ev, i) => {
              const color =
                {
                  INFO: 'text-slate-400',
                  QUEUE: 'text-sky-300',
                  ROUTE: 'text-teal-300',
                  CKPT: 'text-cyan-300',
                  FAULT: 'text-red-400',
                  MIGRATE: 'text-amber-300',
                  SETTLE: 'text-emerald-400',
                }[ev.type] || 'text-slate-300';
              return (
                <div key={`${ev.time}-${i}`} className="flex gap-2.5">
                  <span className="shrink-0 text-slate-500">[{ev.time}]</span>
                  <span className={`w-16 shrink-0 font-semibold ${color}`}>{ev.type}</span>
                  <span className="break-words">{ev.text}</span>
                </div>
              );
            })
          )}
          <div ref={logEndRef} />
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, accent }) {
  const valueClass = {
    teal: 'text-[#0F766E]',
    cyan: 'text-[#0284C7]',
    amber: 'text-amber-700',
    slate: 'text-[#0F172A]',
  }[accent];

  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5">
      <p className="text-[10px] font-medium uppercase tracking-wider text-[#64748B]">{label}</p>
      <p className={`mt-0.5 font-mono text-lg font-bold ${valueClass}`}>{value}</p>
    </div>
  );
}
