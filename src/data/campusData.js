/**
 * =============================================================================
 * PeerGPU — Central Human-Editable Campus Data File
 * =============================================================================
 *
 * Every listing, hourly rate, workload preset, bundle, comparison row, host log,
 * and team member name lives in this single file so our team can update values
 * without touching any React component code.
 *
 * Look for "// TEAM EDIT:" comments below to quickly locate customizable items.
 */

// TEAM EDIT: Starting simulated wallet balance & quick top-up presets (in INR).
export const INITIAL_WALLET_BALANCE = 500;
export const TOP_UP_AMOUNT = 200;
export const TOP_UP_PRESETS = [100, 200, 500];

// TEAM EDIT: Extra charge for jumping ahead in the node queue (in INR).
export const PRIORITY_QUEUE_FEE = 10;

// TEAM EDIT: Discount percentage when the renter applies the Exam-Week Bundle.
export const EXAM_BUNDLE_DISCOUNT_PERCENT = 20;

// TEAM EDIT: Platform revenue split shown on the Host Side-Income Estimator.
// Keep both numbers adding up to 100.
export const HOST_PAYOUT_PERCENT = 82;
export const PLATFORM_FEE_PERCENT = 18;

// TEAM EDIT: Cloud baseline rate (INR/hr) used for the live savings estimate.
export const CLOUD_REFERENCE_RATE_PER_HOUR = 95;

// TEAM EDIT: Update the 5 campus GPU nodes below with actual hostel blocks,
// real laptop models from your survey, hourly rates (INR), and uptime scores.
export const CAMPUS_GPU_NODES = [
  {
    id: 'node-a14',
    nodeLabel: 'Hostel Node #A-14',
    block: 'Block A — North Wing',
    blockShort: 'Block A',
    gpuModel: 'RTX 4060',
    vram: '8 GB GDDR6',
    vramGb: 8,
    ram: '16 GB DDR5',
    cpu: 'Ryzen 7 7840HS',
    ratePerHour: 45,
    uptime: 98.4,
    status: 'Available', // Must be 'Available' or 'Busy'
    environments: ['PyTorch', 'TensorFlow', 'Pre-built CUDA Docker'],
    cudaVersion: 'CUDA 12.2',
    avgTempCelsius: 68,
    completedJobs: 42,
    latencyMs: 3,
    bestFor: 'Vision & LoRA fine-tuning',
  },
  {
    id: 'node-b08',
    nodeLabel: 'Hostel Node #B-08',
    block: 'Block B — Ground Floor',
    blockShort: 'Block B',
    gpuModel: 'RTX 3070',
    vram: '8 GB GDDR6',
    vramGb: 8,
    ram: '16 GB DDR4',
    cpu: 'Core i7-12700H',
    ratePerHour: 42,
    uptime: 97.1,
    status: 'Available',
    environments: ['PyTorch', 'Pre-built CUDA Docker'],
    cudaVersion: 'CUDA 12.1',
    avgTempCelsius: 71,
    completedJobs: 56,
    latencyMs: 4,
    bestFor: 'YOLOv8 & batch training',
  },
  {
    id: 'node-c21',
    nodeLabel: 'Hostel Node #C-21',
    block: 'Block C — East Wing',
    blockShort: 'Block C',
    gpuModel: 'RTX 3060',
    vram: '6 GB GDDR6',
    vramGb: 6,
    ram: '16 GB DDR4',
    cpu: 'Core i5-12500H',
    ratePerHour: 30,
    uptime: 96.8,
    status: 'Available',
    environments: ['PyTorch', 'TensorFlow'],
    cudaVersion: 'CUDA 11.8',
    avgTempCelsius: 69,
    completedJobs: 31,
    latencyMs: 5,
    bestFor: 'Course CNN & NLP labs',
  },
  {
    id: 'node-d04',
    nodeLabel: 'Hostel Node #D-04',
    block: 'Block D — 2nd Floor',
    blockShort: 'Block D',
    gpuModel: 'RTX 4050',
    vram: '6 GB GDDR6',
    vramGb: 6,
    ram: '16 GB DDR5',
    cpu: 'Core i5-13500H',
    ratePerHour: 25,
    uptime: 95.6,
    status: 'Available',
    environments: ['PyTorch', 'TensorFlow', 'Pre-built CUDA Docker'],
    cudaVersion: 'CUDA 12.2',
    avgTempCelsius: 65,
    completedJobs: 19,
    latencyMs: 4,
    bestFor: 'Budget labs & XGBoost',
  },
  {
    id: 'node-a29',
    nodeLabel: 'Hostel Node #A-29',
    block: 'Block A — 3rd Floor',
    blockShort: 'Block A',
    gpuModel: 'RTX 3060 Ti',
    vram: '8 GB GDDR6',
    vramGb: 8,
    ram: '32 GB DDR4',
    cpu: 'Ryzen 7 6800H',
    ratePerHour: 38,
    uptime: 94.9,
    status: 'Busy',
    environments: ['PyTorch', 'Pre-built CUDA Docker'],
    cudaVersion: 'CUDA 12.0',
    avgTempCelsius: 74,
    completedJobs: 64,
    latencyMs: 3,
    bestFor: 'Large dataset loading',
  },
];

// Environment filter options shown in the Tab 1 filter bar.
export const ENVIRONMENT_OPTIONS = [
  'All Environments',
  'PyTorch',
  'TensorFlow',
  'Pre-built CUDA Docker',
];

// TEAM EDIT: Interactive workload recommender chips on Tab 1 ("What are you running?").
export const WORKLOAD_PRESETS = [
  {
    id: 'preset-cnn',
    title: 'CNN / Course Lab',
    subtitle: 'ResNet-18, CIFAR-10',
    recommendedNodeId: 'node-c21',
    minVramGb: 6,
    typicalHours: 2,
    sampleScriptId: 'resnet_lab',
    reason: '6 GB VRAM handles ResNet/MobileNet labs comfortably at ₹30/hr.',
  },
  {
    id: 'preset-yolo',
    title: 'YOLOv8 Vision',
    subtitle: 'Object detection',
    recommendedNodeId: 'node-b08',
    minVramGb: 8,
    typicalHours: 3,
    sampleScriptId: 'yolo_hackathon',
    reason: 'RTX 3070 tensor throughput cuts epoch times on image batches.',
  },
  {
    id: 'preset-lora',
    title: 'LLM / LoRA Fine-Tune',
    subtitle: '4-bit QLoRA adapters',
    recommendedNodeId: 'node-a14',
    minVramGb: 8,
    typicalHours: 4,
    sampleScriptId: 'lora_notes_qa',
    reason: 'Highest uptime (98.4%) with CUDA 12.2 and 8 GB GDDR6 for QLoRA.',
  },
  {
    id: 'preset-tabular',
    title: 'Tabular / XGBoost',
    subtitle: 'GPU tree boosting',
    recommendedNodeId: 'node-d04',
    minVramGb: 6,
    typicalHours: 1,
    sampleScriptId: 'xgboost_tabular',
    reason: 'Lowest hourly cost (₹25/hr) for fast hyperparameter sweeps.',
  },
];

// TEAM EDIT: Sample training scripts shown inside the booking modal and quick-launch.
export const SAMPLE_SCRIPTS = [
  {
    id: 'resnet_lab',
    filename: 'resnet_lab.py',
    framework: 'PyTorch',
    description: 'ResNet-18 fine-tuning on CIFAR-10 (Course Lab Assignment 4)',
    estimatedVramGb: 4.6,
    epochs: 5,
    initialLoss: 1.84,
    finalLoss: 0.24,
    initialAcc: 41.2,
    finalAcc: 91.6,
  },
  {
    id: 'yolo_hackathon',
    filename: 'yolo_hackathon.py',
    framework: 'Pre-built CUDA Docker',
    description: 'YOLOv8s object detection training on campus traffic dataset',
    estimatedVramGb: 5.4,
    epochs: 5,
    initialLoss: 2.31,
    finalLoss: 0.41,
    initialAcc: 38.5,
    finalAcc: 86.9,
  },
  {
    id: 'lora_notes_qa',
    filename: 'lora_notes_qa.ipynb',
    framework: 'PyTorch',
    description: '4-bit QLoRA fine-tuning of a 3B model on semester lecture notes',
    estimatedVramGb: 6.5,
    epochs: 5,
    initialLoss: 2.15,
    finalLoss: 0.58,
    initialAcc: 44.0,
    finalAcc: 84.3,
  },
  {
    id: 'xgboost_tabular',
    filename: 'xgboost_tabular.py',
    framework: 'TensorFlow',
    description: 'GPU-accelerated XGBoost & Keras grid search on housing dataset',
    estimatedVramGb: 2.8,
    epochs: 5,
    initialLoss: 1.42,
    finalLoss: 0.19,
    initialAcc: 62.5,
    finalAcc: 93.8,
  },
];

// TEAM EDIT: GPU tiers used in the Host Side-Income Estimator (Tab 2).
export const HOST_GPU_TIERS = [
  { id: 'tier-4050', label: 'RTX 4050 (6 GB VRAM)', hourlyRate: 25, utilizationRate: 0.65 },
  { id: 'tier-3060', label: 'RTX 3060 (6 GB VRAM)', hourlyRate: 30, utilizationRate: 0.72 },
  { id: 'tier-3060ti', label: 'RTX 3060 Ti (8 GB VRAM)', hourlyRate: 38, utilizationRate: 0.76 },
  { id: 'tier-3070', label: 'RTX 3070 (8 GB VRAM)', hourlyRate: 42, utilizationRate: 0.8 },
  { id: 'tier-4060', label: 'RTX 4060 (8 GB VRAM)', hourlyRate: 45, utilizationRate: 0.82 },
];

// TEAM EDIT: Quick availability presets for the 24-hour interactive host schedule on Tab 2.
export const HOST_SCHEDULE_PRESETS = [
  {
    id: 'night-owl',
    label: 'Night Owl (11 PM – 7 AM)',
    hours: [23, 0, 1, 2, 3, 4, 5, 6],
  },
  {
    id: 'exam-week',
    label: 'Exam Week (10 PM – 9 AM)',
    hours: [22, 23, 0, 1, 2, 3, 4, 5, 6, 7, 8],
  },
  {
    id: 'day-and-night',
    label: 'Class + Night (14 hrs)',
    hours: [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 14, 15, 22, 23],
  },
];

// TEAM EDIT: Sample recent host payout logs shown in Tab 2 table.
export const RECENT_HOST_SESSIONS = [
  {
    id: 'JOB-8842',
    date: '25 Dec 2026',
    duration: '3.0 hrs',
    scriptType: 'PyTorch / ResNet-18',
    grossInr: 135,
    payoutInr: 111,
    upiStatus: 'Settled',
    upiRef: 'UPI/6359482011',
    hostBlock: 'Block A — North Wing',
  },
  {
    id: 'JOB-8837',
    date: '24 Dec 2026',
    duration: '4.5 hrs',
    scriptType: 'CUDA Docker / YOLOv8',
    grossInr: 202,
    payoutInr: 166,
    upiStatus: 'Settled',
    upiRef: 'UPI/6358129944',
    hostBlock: 'Block A — North Wing',
  },
  {
    id: 'JOB-8829',
    date: '23 Dec 2026',
    duration: '2.0 hrs',
    scriptType: 'TensorFlow / LSTM',
    grossInr: 90,
    payoutInr: 74,
    upiStatus: 'Settled',
    upiRef: 'UPI/6357004128',
    hostBlock: 'Block A — North Wing',
  },
  {
    id: 'JOB-8815',
    date: '22 Dec 2026',
    duration: '5.0 hrs',
    scriptType: 'PyTorch / DistilBERT',
    grossInr: 225,
    payoutInr: 185,
    upiStatus: 'Settled',
    upiRef: 'UPI/6355847290',
    hostBlock: 'Block A — North Wing',
  },
  {
    id: 'JOB-8808',
    date: '21 Dec 2026',
    duration: '1.5 hrs',
    scriptType: 'PyTorch / CNN Lab',
    grossInr: 68,
    payoutInr: 56,
    upiStatus: 'Pending',
    upiRef: 'UPI/PENDING-8808',
    hostBlock: 'Block A — North Wing',
  },
];

// TEAM EDIT: 4-step workflow shown in Tab 3 ("Pricing & Architecture").
export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload Script & Pay in INR via UPI',
    description:
      'Attach a .py or .ipynb script, select runtime hours, and pay directly from an INR UPI wallet with no international card required.',
    latencyNote: '< 10 sec checkout',
    detailHeading: 'Signed Job Payload & Escrow Hold',
    detailCode: `{
  "script": "resnet_lab.py",
  "duration_hrs": 2,
  "vram_required_gb": 6,
  "upi_escrow_inr": 60,
  "bundle": "exam_week_20_off"
}`,
    detailPoints: [
      'Funds are reserved in INR escrow — hosts are paid only for verified uptime.',
      'Pre-flight check validates script syntax and framework tag before dispatching.',
    ],
  },
  {
    step: '02',
    title: 'Job Queued to Idle Campus RTX Node',
    description:
      'The scheduler matches your VRAM and framework requirement with a plugged-in hostel laptop operating over campus LAN/Wi-Fi.',
    latencyNote: '3–5 ms campus LAN',
    detailHeading: 'Constraint-Aware Node Matcher',
    detailCode: `MATCH(node):
  node.plugged_in == true
  AND node.gpu_temp < node.cutoff_celsius
  AND node.vram_gb >= job.vram_required_gb
  ORDER BY uptime DESC, rate_inr ASC`,
    detailPoints: [
      'Battery-powered or overheated laptops are automatically skipped by the scheduler.',
      'Local campus transfer keeps dataset upload times far lower than overseas cloud regions.',
    ],
  },
  {
    step: '03',
    title: 'Isolated Docker Container + Auto-Checkpointing',
    description:
      'Code executes inside a sandboxed container with no host file access. Model checkpoints snapshot every 5 minutes to survive disconnects.',
    latencyNote: '5 min snapshot interval',
    detailHeading: 'Runtime Sandbox Flags',
    detailCode: `docker run --rm --gpus all \\
  --read-only --network=none \\
  --memory=10g --cpus=4 \\
  -v /relay/ckpt:/out \\
  peergpu/pytorch:cuda12.2 python /work/train.py`,
    detailPoints: [
      'Host laptop personal files, browser sessions, and OS folders are never mounted.',
      'If hostel Wi-Fi drops, the job resumes from the latest verified checkpoint on another node.',
    ],
  },
  {
    step: '04',
    title: 'Download Trained Model + Host Paid',
    description:
      'Once training completes, output weights are ready for download and the hostel owner receives 82% of the rental fee via UPI.',
    latencyNote: 'Instant ledger split',
    detailHeading: 'Automated INR Payout Split',
    detailCode: `gross_inr     = ₹90.00  (2 hrs × ₹45)
host_payout   = ₹73.80  (82% -> UPI)
platform_fee  = ₹16.20  (18% relay & maintenance)
container     = destroyed immediately`,
    detailPoints: [
      'Temporary container filesystem is wiped right after the renter confirms artifact download.',
      'Hosts can track every settled and pending UPI reference ID in their ledger.',
    ],
  },
];

// TEAM EDIT: Update comparison rows with your team's latest survey benchmarks.
export const COMPARISON_ROWS = [
  {
    metric: 'Cost / Payment',
    peerGpu: '₹25–₹45/hr via UPI (No USD card)',
    colabFree: 'Free (strict daily compute quotas)',
    awsRunpod: '₹55–₹180+/hr, USD card & forex fee',
  },
  {
    metric: 'Timeout Risk',
    peerGpu: 'Low — auto-checkpoint every 5 mins',
    colabFree: 'High — 90 min idle / 12 hr hard cap',
    awsRunpod: 'Low on paid instances (billing runs idle)',
  },
  {
    metric: 'Setup Overhead',
    peerGpu: 'Pre-built PyTorch / TF / CUDA containers',
    colabFree: 'Low, but packages reset each session',
    awsRunpod: 'Medium — IAM, volumes, SSH setup',
  },
  {
    metric: 'Late-Night Availability',
    peerGpu: 'High — peak idle hostel hours (11 PM–9 AM)',
    colabFree: 'Unpredictable — frequent GPU throttling',
    awsRunpod: 'High — region availability varies by tier',
  },
];

// TEAM EDIT: Prepaid bundles & passes shown on Tab 3.
export const PRICING_BUNDLES = [
  {
    id: 'bundle-payg',
    name: 'Pay-As-You-Go',
    priceInr: '₹25–₹45 / hr',
    tag: 'Standard',
    actionLabel: 'Browse Available Nodes',
    activatesExamBundle: false,
    summary: 'Flexible hourly billing for quick lab assignments and debugging runs.',
    features: [
      'Billed per hour from INR UPI wallet',
      'PyTorch, TensorFlow, and CUDA Docker',
      'Auto-checkpoint saved every 5 minutes',
      'Optional Priority Queue (+₹10)',
    ],
  },
  {
    id: 'bundle-exam',
    name: '20-Hour Exam Bundle',
    priceInr: '₹560 flat',
    tag: '20% Savings',
    highlighted: true,
    actionLabel: 'Activate Exam Discount (-20%)',
    activatesExamBundle: true,
    summary: 'Designed for end-semester ML labs, mini-projects, and capstone fine-tuning.',
    features: [
      'Effective rate: ₹28/hr across 6–8 GB GPUs',
      'Priority slot matching during exam week',
      'Valid for 30 days across all hostel blocks',
      'Zero idle charges between training jobs',
    ],
  },
  {
    id: 'bundle-hackathon',
    name: 'Club 48-Hour Hackathon Pass',
    priceInr: '₹1,299 / team',
    tag: 'For Clubs & Teams',
    actionLabel: 'Explore Hackathon Tier',
    activatesExamBundle: false,
    summary: 'Shared compute pool for up to 4 students during campus hackathons.',
    features: [
      '48 continuous hours on RTX 3070 / 4060 tier',
      'Shared team job queue with checkpoint recovery',
      'Pre-loaded YOLO, Hugging Face & OpenCV images',
      'Single INR UPI invoice for club reimbursement',
    ],
  },
];

// TEAM EDIT: Campus survey findings note (replace with your actual survey numbers).
export const CAMPUS_SURVEY_SUMMARY = {
  sampleSize: '120+ students (sample placeholder)',
  finding:
    'Update this note in src/data/campusData.js with your exact campus survey percentages (e.g., share of students without dedicated GPUs vs. idle gaming laptops in hostels overnight).',
  peakHostHours: '11:00 PM – 9:00 AM IST',
};

// TEAM EDIT: Founding student team details shown in the footer.
export const TEAM_MEMBERS = [
  'Avanish Kesharwani',
  'Abhinav Bisen',
  'Dev Shukla',
  'Shreyashi Pandey',
  'Shreya Dewangan',
];

export const TEAM_PROGRAM = 'B.Tech DSAI';

export const PROTOTYPE_NOTICE =
  'Interactive Campus MVP Prototype — Simulated GPU job runner and UPI wallet for live demonstration.';
