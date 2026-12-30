import { useState, useRef, useCallback } from 'react';
import {
  INITIAL_WALLET_BALANCE,
  TOP_UP_AMOUNT,
  EXAM_BUNDLE_DISCOUNT_PERCENT,
  HOST_PAYOUT_PERCENT,
} from './data/campusData';
import Navbar from './components/Navbar';
import RentTab from './components/RentTab';
import HostTab from './components/HostTab';
import SimulationTab from './components/SimulationTab';
import PricingTab from './components/PricingTab';
import BookingModal from './components/BookingModal';
import WalletDrawer from './components/WalletDrawer';
import Toast from './components/Toast';
import Footer from './components/Footer';

function formatShortTime() {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Root component for the PeerGPU Campus MVP.
 * Connects all 3 tabs, the interactive UPI Wallet drawer, live job history,
 * session host payout logs, exam bundle state, and toast feedback notifications.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('rent');
  const [walletBalance, setWalletBalance] = useState(INITIAL_WALLET_BALANCE);
  const [walletDrawerOpen, setWalletDrawerOpen] = useState(false);
  const [examBundleActive, setExamBundleActive] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [initialScript, setInitialScript] = useState(null);
  const [activeJob, setActiveJob] = useState(null);
  const [jobHistory, setJobHistory] = useState([]);
  const [sessionHostLogs, setSessionHostLogs] = useState([]);
  const [toast, setToast] = useState(null);

  const [transactions, setTransactions] = useState(() => [
    {
      id: 'TX-INIT',
      type: 'credit',
      label: 'Starter demo UPI balance',
      method: 'Simulated UPI',
      amount: INITIAL_WALLET_BALANCE,
      saved: 0,
      time: 'Session start',
    },
  ]);

  const toastTimerRef = useRef(null);

  const notify = useCallback((payload) => {
    setToast(payload);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Top up simulated INR UPI wallet with any preset amount
  function handleTopUp(amount = TOP_UP_AMOUNT) {
    setWalletBalance((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'credit',
        label: `UPI Wallet Top-Up`,
        method: 'UPI / Demo',
        amount,
        saved: 0,
        time: formatShortTime(),
      },
      ...prev,
    ]);
    notify({
      title: `+₹${amount} added via UPI`,
      detail: 'Simulated wallet balance updated instantly.',
    });
  }

  // Shared launcher called from both BookingModal and 1-click Quick-Launch Demo
  function handleConfirmRun(jobDetails) {
    const jobId = `JOB-${Math.floor(1000 + Math.random() * 9000)}`;
    const newJob = {
      ...jobDetails,
      jobId,
      startedAt: new Date().toISOString(),
    };

    setWalletBalance((prev) => Math.max(0, prev - jobDetails.totalCost));
    setSelectedNode(null);
    setInitialScript(null);
    setActiveTab('rent');
    setActiveJob(newJob);

    setJobHistory((prev) => [newJob, ...prev].slice(0, 6));

    setTransactions((prev) => [
      {
        id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'debit',
        label: `${jobDetails.node.gpuModel} · ${jobDetails.scriptName} (${jobDetails.durationHours}h)`,
        method: jobId,
        amount: jobDetails.totalCost,
        saved: jobDetails.bundleDiscount || 0,
        time: formatShortTime(),
      },
      ...prev,
    ]);

    // Also add a live entry to Tab 2's host payout table so Tab 1 and Tab 2 stay connected
    setSessionHostLogs((prev) => [
      {
        id: jobId,
        date: 'Today (Live)',
        duration: `${jobDetails.durationHours}.0 hrs`,
        scriptType: `${jobDetails.scriptMeta?.framework || 'PyTorch'} / ${jobDetails.scriptName}`,
        grossInr: jobDetails.totalCost,
        payoutInr: Math.round((jobDetails.totalCost * HOST_PAYOUT_PERCENT) / 100),
        upiStatus: 'Pending',
        upiRef: `UPI/LIVE-${jobId}`,
        hostBlock: jobDetails.node.block,
      },
      ...prev,
    ]);

    notify({
      title: `Job ${jobId} started`,
      detail: `Running ${jobDetails.scriptName} on ${jobDetails.node.nodeLabel}.`,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 1-click Quick-Launch Demo from Tab 1 workload recommender
  function handleQuickLaunch(node, script, hours) {
    const baseCost = node.ratePerHour * hours;
    const bundleDiscount = examBundleActive
      ? Math.round((baseCost * EXAM_BUNDLE_DISCOUNT_PERCENT) / 100)
      : 0;
    const totalCost = Math.max(0, baseCost - bundleDiscount);

    if (walletBalance < totalCost) {
      handleTopUp(Math.max(200, Math.ceil((totalCost - walletBalance) / 100) * 100));
    }

    handleConfirmRun({
      node,
      scriptName: script.filename,
      scriptMeta: script,
      durationHours: hours,
      priorityQueue: false,
      applyExamBundle: examBundleActive,
      totalCost,
      bundleDiscount,
      priorityFee: 0,
    });
  }

  // Bundle action button on Tab 3
  function handleSelectBundle(bundle) {
    if (bundle.activatesExamBundle) {
      setExamBundleActive(true);
      notify({
        title: 'Exam-Week Bundle activated (-20%)',
        detail: 'Discount is now automatically applied across node cards and checkout.',
      });
    }
    setActiveTab('rent');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        walletBalance={walletBalance}
        onTopUp={handleTopUp}
        onOpenWallet={() => setWalletDrawerOpen(true)}
        hasActiveJob={Boolean(activeJob)}
        examBundleActive={examBundleActive}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {activeTab === 'rent' && (
          <RentTab
            activeJob={activeJob}
            jobHistory={jobHistory}
            examBundleActive={examBundleActive}
            onToggleExamBundle={() => {
              setExamBundleActive((prev) => {
                const next = !prev;
                notify({
                  title: next ? 'Exam Bundle applied (-20%)' : 'Exam Bundle removed',
                  detail: next
                    ? 'Hourly rates updated with 20% student discount.'
                    : 'Showing standard hourly rates.',
                  tone: 'info',
                });
                return next;
              });
            }}
            onCloseJob={() => setActiveJob(null)}
            onReopenJob={(job) => {
              setActiveJob(job);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectNode={(node, script = null) => {
              setInitialScript(script);
              setSelectedNode(node);
            }}
            onQuickLaunch={handleQuickLaunch}
            onNotify={notify}
          />
        )}

        {activeTab === 'host' && (
          <HostTab sessionHostLogs={sessionHostLogs} onNotify={notify} />
        )}

        {activeTab === 'simulation' && <SimulationTab onNotify={notify} />}

        {activeTab === 'pricing' && (
          <PricingTab
            examBundleActive={examBundleActive}
            onSelectBundle={handleSelectBundle}
          />
        )}
      </main>

      <Footer />

      {/* Booking Modal */}
      {selectedNode && (
        <BookingModal
          node={selectedNode}
          initialScript={initialScript}
          defaultExamBundle={examBundleActive}
          walletBalance={walletBalance}
          onClose={() => {
            setSelectedNode(null);
            setInitialScript(null);
          }}
          onConfirmRun={handleConfirmRun}
          onTopUp={handleTopUp}
        />
      )}

      {/* Interactive UPI Wallet Drawer */}
      <WalletDrawer
        isOpen={walletDrawerOpen}
        onClose={() => setWalletDrawerOpen(false)}
        walletBalance={walletBalance}
        transactions={transactions}
        onTopUp={handleTopUp}
      />

      {/* Toast Notification */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
