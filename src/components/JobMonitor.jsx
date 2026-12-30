import { useEffect, useState, useRef } from 'react';
import {
  Play,
  Pause,
  WifiOff,
  Download,
  ShieldCheck,
  Terminal,
  X,
  CheckCircle2,
  Cpu,
  Thermometer,
  Copy,
  Gauge,
  RotateCcw,
} from 'lucide-react';

function getTimeStamp() {
  return new Date().toTimeString().slice(0, 8);
}

/**
 * Clean dual-line SVG chart rendering simulated Training Loss (teal)
 * and Validation Accuracy % (cyan) across epochs.
 */
function MetricsChart({ history, totalEpochs, initialLoss }) {
  const width = 460;
  const height = 148;
  const padLeft = 36;
  const padRight = 36;
  const padTop = 16;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxLoss = Math.max(2.0, Math.ceil(initialLoss * 1.1 * 10) / 10);

  function xFor(ep) {
    if (totalEpochs <= 1) return padLeft;
    return padLeft + ((ep - 1) / (totalEpochs - 1)) * chartW;
  }

  function yForLoss(lossVal) {
    return padTop + (1 - Math.min(lossVal, maxLoss) / maxLoss) * chartH;
  }

  function yForAcc(accVal) {
    return padTop + (1 - Math.min(accVal, 100) / 100) * chartH;
  }

  const lossPoints = history.map((d) => `${xFor(d.epoch)},${yForLoss(d.loss)}`).join(' ');
  const accPoints = history.map((d) => `${xFor(d.epoch)},${yForAcc(d.acc)}`).join(' ');

  return (
    <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-[#0F172A]">Live Training Curve</span>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1 text-[#0F766E]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0F766E]" />
            Loss
          </span>
          <span className="inline-flex items-center gap-1 text-[#0284C7]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0284C7]" />
            Accuracy (%)
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Training loss and accuracy chart across epochs"
      >
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padTop + t * chartH;
          return (
            <line
              key={t}
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray={t === 1 ? undefined : '3 3'}
            />
          );
        })}

        {/* Left Y-axis labels (Loss) */}
        <text x={padLeft - 6} y={padTop + 4} textAnchor="end" fill="#0F766E" fontSize="9" fontFamily="JetBrains Mono, monospace">
          {maxLoss.toFixed(1)}
        </text>
        <text x={padLeft - 6} y={padTop + chartH + 3} textAnchor="end" fill="#0F766E" fontSize="9" fontFamily="JetBrains Mono, monospace">
          0.0
        </text>

        {/* Right Y-axis labels (Accuracy %) */}
        <text x={width - padRight + 6} y={padTop + 4} textAnchor="start" fill="#0284C7" fontSize="9" fontFamily="JetBrains Mono, monospace">
          100%
        </text>
        <text x={width - padRight + 6} y={padTop + chartH + 3} textAnchor="start" fill="#0284C7" fontSize="9" fontFamily="JetBrains Mono, monospace">
          0%
        </text>

        {/* X-axis epoch ticks */}
        {Array.from({ length: totalEpochs }, (_, i) => i + 1).map((ep) => (
          <text
            key={ep}
            x={xFor(ep)}
            y={height - 6}
            textAnchor="middle"
            fill="#64748B"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            E{ep}
          </text>
        ))}

        {/* Placeholder hint before Epoch 1 arrives */}
        {history.length === 0 && (
          <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="Inter, sans-serif"
          >
            Waiting for Epoch 1 telemetry...
          </text>
        )}

        {/* Loss line */}
        {history.length > 1 && (
          <polyline
            fill="none"
            stroke="#0F766E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={lossPoints}
          />
        )}

        {/* Accuracy line */}
        {history.length > 1 && (
          <polyline
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={accPoints}
          />
        )}

        {/* Point markers */}
        {history.map((d) => (
          <g key={d.epoch}>
            <circle cx={xFor(d.epoch)} cy={yForLoss(d.loss)} r="3.5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx={xFor(d.epoch)} cy={yForAcc(d.acc)} r="3.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Live interactive Job Monitor panel shown on Tab 1 after starting a training run.
 * Includes live SVG loss/accuracy curve, GPU gauges, speed switch, log filtering,
 * pause/resume, disconnect recovery, and weights manifest download.
 */
export default function JobMonitor({ job, onClose, onNotify, onRunAnother }) {
  const totalEpochs = job.scriptMeta?.epochs || 5;
  const maxVramGb = parseFloat(job.node.vram) || 8;
  const initialLoss = job.scriptMeta?.initialLoss || 1.85;
  const finalLoss = job.scriptMeta?.finalLoss || 0.25;
  const initialAcc = job.scriptMeta?.initialAcc || 42.0;
  const finalAcc = job.scriptMeta?.finalAcc || 91.2;

  const [epoch, setEpoch] = useState(0);
  const [status, setStatus] = useState('running'); // 'running' | 'paused' | 'recovering' | 'completed'
  const [speed, setSpeed] = useState(1); // 1x or 2x demo playback
  const [logFilter, setLogFilter] = useState('ALL');
  const [lastCheckpointEpoch, setLastCheckpointEpoch] = useState(0);
  const [gpuTemp, setGpuTemp] = useState(58);
  const [gpuUtil, setGpuUtil] = useState(86);
  const [vramUsed, setVramUsed] = useState(job.scriptMeta?.estimatedVramGb || 4.6);
  const [metricsHistory, setMetricsHistory] = useState([]);
  const [logs, setLogs] = useState(() => [
    {
      time: getTimeStamp(),
      level: 'INFO',
      text: `Dispatching ${job.jobId} to ${job.node.nodeLabel} (${job.node.gpuModel}, ${job.node.cudaVersion})`,
    },
    {
      time: getTimeStamp(),
      level: 'INFO',
      text: `Mounted isolated Docker container: /workspace/${job.scriptName} (read-only host FS)`,
    },
    {
      time: getTimeStamp(),
      level: 'INFO',
      text: `Auto-checkpoint daemon active (interval: 5 min). Reserved duration: ${job.durationHours}h.`,
    },
  ]);

  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [logs, logFilter]);

  useEffect(() => {
    if (status !== 'running') return undefined;

    const delayMs = speed === 2 ? 900 : 1700;
    const timer = setTimeout(() => {
      const nextEpoch = epoch + 1;
      if (nextEpoch > totalEpochs) {
        setStatus('completed');
        return;
      }

      const progress = nextEpoch / totalEpochs;
      const lossNum = Number(
        (initialLoss - (initialLoss - finalLoss) * Math.pow(progress, 0.78)).toFixed(4)
      );
      const valLoss = (lossNum + 0.04 + (totalEpochs - nextEpoch) * 0.012).toFixed(4);
      const accNum = Number(
        (initialAcc + (finalAcc - initialAcc) * Math.pow(progress, 0.72)).toFixed(1)
      );
      const nextTemp = Math.min(75, Math.round(62 + nextEpoch * 2.4));
      const nextUtil = nextEpoch === totalEpochs ? 12 : Math.min(98, 84 + nextEpoch * 3);
      const nextVram = Math.min(
        maxVramGb - 0.3,
        Number(((job.scriptMeta?.estimatedVramGb || 4.6) + nextEpoch * 0.18).toFixed(1))
      );

      setEpoch(nextEpoch);
      setLastCheckpointEpoch(nextEpoch);
      setGpuTemp(nextTemp);
      setGpuUtil(nextUtil);
      setVramUsed(nextVram);
      setMetricsHistory((prev) => [...prev, { epoch: nextEpoch, loss: lossNum, acc: accNum }]);

      setLogs((prev) => {
        const updated = [
          ...prev,
          {
            time: getTimeStamp(),
            level: 'TRAIN',
            text: `Epoch ${nextEpoch}/${totalEpochs}  loss=${lossNum.toFixed(4)}  val_loss=${valLoss}  acc=${accNum.toFixed(1)}%  vram=${nextVram}GB/${maxVramGb}GB  temp=${nextTemp}C`,
          },
          {
            time: getTimeStamp(),
            level: 'CKPT',
            text: `Saved checkpoint ckpt_epoch_${nextEpoch}.pt -> encrypted campus relay`,
          },
        ];
        if (nextEpoch === totalEpochs) {
          updated.push({
            time: getTimeStamp(),
            level: 'DONE',
            text: `Training finished cleanly. Output artifact model_${job.jobId}.pt ready for download.`,
          });
        }
        return updated;
      });

      if (nextEpoch === totalEpochs) {
        setStatus('completed');
        onNotify?.({
          title: `Training completed (${job.jobId})`,
          detail: `Final loss ${lossNum.toFixed(3)} · Accuracy ${accNum.toFixed(1)}%. Weights ready.`,
        });
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [
    status,
    epoch,
    speed,
    totalEpochs,
    initialLoss,
    finalLoss,
    initialAcc,
    finalAcc,
    maxVramGb,
    job,
    onNotify,
  ]);

  function handleTogglePause() {
    if (status === 'running') {
      setStatus('paused');
      setGpuUtil(8);
      setLogs((prev) => [
        ...prev,
        {
          time: getTimeStamp(),
          level: 'WARN',
          text: `Job paused by renter at epoch ${epoch}/${totalEpochs}. GPU state held in checkpoint.`,
        },
      ]);
    } else if (status === 'paused') {
      setStatus('running');
      setGpuUtil(90);
      setLogs((prev) => [
        ...prev,
        {
          time: getTimeStamp(),
          level: 'INFO',
          text: `Resumed execution on ${job.node.nodeLabel}. Continuing to epoch ${epoch + 1}/${totalEpochs}...`,
        },
      ]);
    }
  }

  function handleSimulateDisconnect() {
    if (status === 'recovering' || status === 'completed') return;
    const savedAt = Math.max(0, lastCheckpointEpoch);
    setStatus('recovering');
    setGpuUtil(0);
    setLogs((prev) => [
      ...prev,
      {
        time: getTimeStamp(),
        level: 'WARN',
        text: `ALERT: Heartbeat lost from ${job.node.nodeLabel} (simulated host disconnect).`,
      },
      {
        time: getTimeStamp(),
        level: 'CKPT',
        text: `Restoring latest verified snapshot: ckpt_epoch_${savedAt}.pt from campus relay...`,
      },
    ]);

    setTimeout(() => {
      setEpoch(savedAt);
      setStatus('running');
      setGpuUtil(91);
      setLogs((prev) => [
        ...prev,
        {
          time: getTimeStamp(),
          level: 'INFO',
          text: `Reconnected cleanly. Resumed container from epoch ${savedAt}/${totalEpochs} with zero lost epochs.`,
        },
      ]);
      onNotify?.({
        title: 'Recovered from checkpoint',
        detail: `Restored epoch ${savedAt}/${totalEpochs} with zero lost work.`,
        tone: 'info',
      });
    }, 1800);
  }

  function handleCopyLogs() {
    const text = logs.map((l) => `[${l.time}] ${l.level.padEnd(5)} ${l.text}`).join('\n');
    navigator.clipboard?.writeText(text).then(() => {
      onNotify?.({
        title: 'Logs copied',
        detail: `${logs.length} terminal lines copied to clipboard.`,
        tone: 'info',
      });
    });
  }

  function handleDownloadWeights() {
    const latest = metricsHistory[metricsHistory.length - 1];
    const summary = {
      platform: 'PeerGPU Campus MVP (Simulated Run)',
      jobId: job.jobId,
      script: job.scriptName,
      node: job.node.nodeLabel,
      gpu: `${job.node.gpuModel} (${job.node.vram})`,
      epochsCompleted: `${epoch}/${totalEpochs}`,
      finalLoss: latest?.loss ?? null,
      finalAccuracyPct: latest?.acc ?? null,
      billedInr: job.totalCost,
      note: 'Simulated weights manifest generated for live classroom demonstration.',
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `peergpu_${job.jobId}_weights_manifest.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify?.({
      title: 'Output weights downloaded',
      detail: `Saved peergpu_${job.jobId}_weights_manifest.json`,
    });
  }

  const filteredLogs =
    logFilter === 'ALL' ? logs : logs.filter((entry) => entry.level === logFilter);

  const progressPercent = Math.round((epoch / totalEpochs) * 100);
  const vramPercent = Math.min(100, Math.round((vramUsed / maxVramGb) * 100));
  const tempPercent = Math.min(100, Math.round((gpuTemp / 85) * 100));
  const latestMetrics = metricsHistory[metricsHistory.length - 1];

  const statusBadge = {
    running: { label: 'Running', classes: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
    paused: { label: 'Paused', classes: 'border-amber-200 bg-amber-50 text-amber-800' },
    recovering: {
      label: 'Recovering Checkpoint',
      classes: 'border-sky-200 bg-sky-50 text-sky-800',
    },
    completed: {
      label: 'Completed',
      classes: 'border-[#0F766E]/30 bg-[#F0FDFA] text-[#0F766E]',
    },
  }[status];

  return (
    <section
      aria-label="Live training job monitor"
      className="animate-fade-in-up mb-8 overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-sm"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#0F766E]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">Live Job Monitor</h2>
          <span className="font-mono text-xs text-[#64748B]">{job.jobId}</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${statusBadge.classes}`}
          >
            {status === 'running' && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-status-pulse" />
            )}
            {statusBadge.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Toggle */}
          <div className="inline-flex overflow-hidden rounded border border-[#CBD5E1] bg-white font-mono text-[10px]">
            {[1, 2].map((factor) => (
              <button
                key={factor}
                type="button"
                onClick={() => setSpeed(factor)}
                className={`px-2 py-1 font-medium cursor-pointer ${
                  speed === factor
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                {factor}x
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded border border-[#0F766E]/25 bg-[#F0FDFA] px-2.5 py-1 text-[11px] font-medium text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Auto-checkpoint saved every 5 mins — safe from disconnects
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job monitor"
            className="rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div className="h-1.5 w-full bg-[#E2E8F0]">
        <div
          className={`h-full transition-all duration-500 ${
            status === 'recovering' ? 'bg-[#0284C7]' : 'bg-[#0F766E]'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Visual Telemetry Grid: Live Chart + Hardware Gauges */}
      <div className="grid grid-cols-1 gap-4 border-b border-[#E2E8F0] p-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MetricsChart
            history={metricsHistory}
            totalEpochs={totalEpochs}
            initialLoss={initialLoss}
          />
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 lg:col-span-5">
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                Assigned Node
              </p>
              <p className="font-mono font-semibold text-[#0F172A]">
                {job.node.nodeLabel} · {job.node.gpuModel}
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                Epoch
              </p>
              <p className="font-mono font-semibold text-[#0F766E]">
                {epoch}/{totalEpochs} ({progressPercent}%)
              </p>
            </div>
          </div>

          {/* 3 Compact Hardware Bars */}
          <div className="space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#475569]">
                  <Gauge className="h-3 w-3 text-[#0F766E]" /> GPU Utilization
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">{gpuUtil}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#0F766E] transition-all duration-500"
                  style={{ width: `${gpuUtil}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#475569]">
                  <Cpu className="h-3 w-3 text-[#0284C7]" /> VRAM Allocated
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {vramUsed} / {maxVramGb} GB
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#0284C7] transition-all duration-500"
                  style={{ width: `${vramPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#475569]">
                  <Thermometer className="h-3 w-3 text-[#64748B]" /> Temperature
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {gpuTemp}°C <span className="font-normal text-[#64748B]">/ 75°C cutoff</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full transition-all duration-500 ${
                    gpuTemp >= 73 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${tempPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2 font-mono text-[11px] text-[#475569]">
            <span className="truncate">{job.scriptName}</span>
            <span className="shrink-0 font-semibold text-[#0F172A]">Billed ₹{job.totalCost}</span>
          </div>
        </div>
      </div>

      {/* Completion Callout */}
      {status === 'completed' && latestMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-950 sm:px-5">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            Run complete: final loss{' '}
            <strong className="font-mono">{latestMetrics.loss.toFixed(4)}</strong>, accuracy{' '}
            <strong className="font-mono">{latestMetrics.acc.toFixed(1)}%</strong>. Ready to
            download weights.
          </span>
          {onRunAnother && (
            <button
              type="button"
              onClick={onRunAnother}
              className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Run Another Job
            </button>
          )}
        </div>
      )}

      {/* Terminal Header with Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0F172A] px-4 py-2">
        <div className="flex items-center gap-1.5">
          {['ALL', 'TRAIN', 'CKPT', 'WARN'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setLogFilter(level)}
              className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors cursor-pointer ${
                logFilter === level
                  ? 'bg-[#0F766E] text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCopyLogs}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <Copy className="h-3 w-3" />
          Copy Logs
        </button>
      </div>

      {/* Monospace Simulated Terminal Output */}
      <div className="terminal-scroll h-48 overflow-y-auto bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-[#E2E8F0]">
        {filteredLogs.length === 0 ? (
          <p className="text-slate-500">No log lines match filter &ldquo;{logFilter}&rdquo;.</p>
        ) : (
          filteredLogs.map((entry, idx) => {
            const levelColor =
              {
                INFO: 'text-sky-300',
                TRAIN: 'text-emerald-300',
                CKPT: 'text-teal-300',
                WARN: 'text-amber-300',
                DONE: 'text-emerald-400',
              }[entry.level] || 'text-slate-300';

            return (
              <div key={`${entry.time}-${idx}`} className="flex gap-2.5">
                <span className="shrink-0 text-slate-500">[{entry.time}]</span>
                <span className={`w-11 shrink-0 font-semibold ${levelColor}`}>{entry.level}</span>
                <span className="break-words text-slate-200">{entry.text}</span>
              </div>
            );
          })
        )}
        <div ref={terminalEndRef} />
      </div>

      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePause}
            disabled={status === 'completed' || status === 'recovering'}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {status === 'paused' ? (
              <>
                <Play className="h-3.5 w-3.5 text-[#0F766E]" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-[#475569]" />
                Pause
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSimulateDisconnect}
            disabled={status === 'completed' || status === 'recovering'}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <WifiOff className="h-3.5 w-3.5" />
            Simulate Host Disconnect (Resume from Checkpoint)
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadWeights}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            status === 'completed'
              ? 'bg-[#0F766E] text-white hover:bg-[#115E59]'
              : 'border border-[#0284C7]/40 bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE]'
          }`}
        >
          {status === 'completed' ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          Download Output Weights
        </button>
      </div>
    </section>
  );
}
