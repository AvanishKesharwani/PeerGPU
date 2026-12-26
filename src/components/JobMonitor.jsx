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
} from 'lucide-react';

/**
 * Formats the current clock time as HH:MM:SS for simulated terminal log lines.
 */
function getTimeStamp() {
  return new Date().toTimeString().slice(0, 8);
}

/**
 * Live interactive Job Monitor panel shown on Tab 1 after starting a training run.
 * Streams simulated epochs 1/5 -> 5/5 inside a monospace terminal, displays VRAM
 * and temperature metrics, and supports pause/resume, disconnect recovery, and
 * downloading a simulated model weights summary file.
 */
export default function JobMonitor({ job, onClose }) {
  const totalEpochs = job.scriptMeta?.epochs || 5;
  const maxVramGb = parseFloat(job.node.vram) || 8;
  const initialLoss = job.scriptMeta?.initialLoss || 1.85;
  const finalLoss = job.scriptMeta?.finalLoss || 0.25;
  const initialAcc = job.scriptMeta?.initialAcc || 42.0;
  const finalAcc = job.scriptMeta?.finalAcc || 91.2;

  const [epoch, setEpoch] = useState(0);
  const [status, setStatus] = useState('running'); // 'running' | 'paused' | 'recovering' | 'completed'
  const [lastCheckpointEpoch, setLastCheckpointEpoch] = useState(0);
  const [gpuTemp, setGpuTemp] = useState(58);
  const [vramUsed, setVramUsed] = useState(job.scriptMeta?.estimatedVramGb || 4.6);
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

  // Scroll terminal to newest line automatically
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [logs]);

  // Main simulated epoch training loop
  useEffect(() => {
    if (status !== 'running') return undefined;

    const timer = setTimeout(() => {
      const nextEpoch = epoch + 1;
      if (nextEpoch > totalEpochs) {
        setStatus('completed');
        return;
      }

      // Compute smooth decreasing loss and increasing accuracy across epochs
      const progress = nextEpoch / totalEpochs;
      const loss = (initialLoss - (initialLoss - finalLoss) * Math.pow(progress, 0.78)).toFixed(4);
      const valLoss = (parseFloat(loss) + 0.04 + (totalEpochs - nextEpoch) * 0.012).toFixed(4);
      const accuracy = (initialAcc + (finalAcc - initialAcc) * Math.pow(progress, 0.72)).toFixed(1);
      const nextTemp = Math.min(75, Math.round(62 + nextEpoch * 2.4));
      const nextVram = Math.min(
        maxVramGb - 0.3,
        Number(((job.scriptMeta?.estimatedVramGb || 4.6) + nextEpoch * 0.18).toFixed(1))
      );

      setEpoch(nextEpoch);
      setLastCheckpointEpoch(nextEpoch);
      setGpuTemp(nextTemp);
      setVramUsed(nextVram);

      setLogs((prev) => {
        const updated = [
          ...prev,
          {
            time: getTimeStamp(),
            level: 'TRAIN',
            text: `Epoch ${nextEpoch}/${totalEpochs}  loss=${loss}  val_loss=${valLoss}  acc=${accuracy}%  vram=${nextVram}GB/${maxVramGb}GB  temp=${nextTemp}C`,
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
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [status, epoch, totalEpochs, initialLoss, finalLoss, initialAcc, finalAcc, maxVramGb, job]);

  // Toggle Pause / Resume
  function handleTogglePause() {
    if (status === 'running') {
      setStatus('paused');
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

  // Simulate host Wi-Fi / laptop disconnect and automatic recovery from checkpoint
  function handleSimulateDisconnect() {
    if (status === 'recovering' || status === 'completed') return;
    const savedAt = Math.max(0, lastCheckpointEpoch);
    setStatus('recovering');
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
      setLogs((prev) => [
        ...prev,
        {
          time: getTimeStamp(),
          level: 'INFO',
          text: `Reconnected cleanly. Re-queued container from epoch ${savedAt}/${totalEpochs} with zero lost epochs.`,
        },
      ]);
    }, 2000);
  }

  // Download a lightweight simulated model artifact metadata file
  function handleDownloadWeights() {
    const summary = {
      platform: 'PeerGPU Campus MVP (Simulated Run)',
      jobId: job.jobId,
      script: job.scriptName,
      node: job.node.nodeLabel,
      gpu: `${job.node.gpuModel} (${job.node.vram})`,
      epochsCompleted: `${epoch}/${totalEpochs}`,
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
  }

  const progressPercent = Math.round((epoch / totalEpochs) * 100);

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
      className="mb-8 overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-sm"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#0F766E]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Live Job Monitor
          </h2>
          <span className="font-mono text-xs text-[#64748B]">{job.jobId}</span>
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${statusBadge.classes}`}
          >
            {statusBadge.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#E2E8F0] border-b border-[#E2E8F0] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-2.5">
          <p className="text-[11px] text-[#64748B]">Node & Script</p>
          <p className="mt-0.5 truncate font-mono text-xs font-semibold text-[#0F172A]">
            {job.node.gpuModel} · {job.scriptName}
          </p>
        </div>
        <div className="px-4 py-2.5">
          <p className="text-[11px] text-[#64748B]">Epoch Progress</p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#0F172A]">
            {epoch}/{totalEpochs} ({progressPercent}%)
          </p>
        </div>
        <div className="px-4 py-2.5">
          <p className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
            <Cpu className="h-3 w-3" /> VRAM Allocated
          </p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#0F172A]">
            {vramUsed} GB / {maxVramGb} GB
          </p>
        </div>
        <div className="px-4 py-2.5">
          <p className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
            <Thermometer className="h-3 w-3" /> GPU Temperature
          </p>
          <p className="mt-0.5 font-mono text-xs font-semibold text-[#0F172A]">
            {gpuTemp}°C <span className="font-normal text-[#64748B]">(cutoff 75°C)</span>
          </p>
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

      {/* Monospace Simulated Terminal Output */}
      <div className="terminal-scroll h-56 overflow-y-auto bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-[#E2E8F0]">
        {logs.map((entry, idx) => {
          const levelColor = {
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
        })}
        <div ref={terminalEndRef} />
      </div>

      {/* Control Buttons */}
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

