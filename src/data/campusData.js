/**
 * =============================================================================
 * PeerGPU — Central Human-Editable Campus Data File
 * =============================================================================
 *
 * Every listing, hourly rate, bundle, comparison row, host log, and team member
 * name lives in this single file so our team can update values without touching
 * any React component code.
 *
 * Look for "// TEAM EDIT:" comments below to quickly locate customizable items.
 */

// TEAM EDIT: Starting simulated wallet balance & quick top-up amount (in INR).
export const INITIAL_WALLET_BALANCE = 500;
export const TOP_UP_AMOUNT = 200;

// TEAM EDIT: Extra charge for jumping ahead in the node queue (in INR).
export const PRIORITY_QUEUE_FEE = 10;

// TEAM EDIT: Discount percentage when the renter applies the Exam-Week Bundle.
// Example: 20 means 20% off the hourly GPU compute cost during exam week.
export const EXAM_BUNDLE_DISCOUNT_PERCENT = 20;

// TEAM EDIT: Platform revenue split shown on the Host Side-Income Estimator.
// Keep both numbers adding up to 100.
export const HOST_PAYOUT_PERCENT = 82;
export const PLATFORM_FEE_PERCENT = 18;

// TEAM EDIT: Update the 5 campus GPU nodes below with actual hostel blocks,
// real laptop models from your survey, hourly rates (INR), and uptime scores.
export const CAMPUS_GPU_NODES = [
  {
    id: 'node-a14',
    nodeLabel: 'Hostel Node #A-14',
    block: 'Block A — North Wing',
    gpuModel: 'RTX 4060',
    vram: '8 GB GDDR6',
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
  },
  {
    id: 'node-b08',
    nodeLabel: 'Hostel Node #B-08',
    block: 'Block B — Ground Floor',
    gpuModel: 'RTX 3070',
    vram: '8 GB GDDR6',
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
  },
  {
    id: 'node-c21',
    nodeLabel: 'Hostel Node #C-21',
    block: 'Block C — East Wing',
    gpuModel: 'RTX 3060',
    vram: '6 GB GDDR6',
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
  },
  {
    id: 'node-d04',
    nodeLabel: 'Hostel Node #D-04',
    block: 'Block D — 2nd Floor',
    gpuModel: 'RTX 4050',
    vram: '6 GB GDDR6',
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
  },
  {
    id: 'node-a29',
    nodeLabel: 'Hostel Node #A-29',
    block: 'Block A — 3rd Floor',
    gpuModel: 'RTX 3060 Ti',
    vram: '8 GB GDDR6',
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
  },
];

// Environment filter options shown in the Tab 1 filter bar.
export const ENVIRONMENT_OPTIONS = [
  'All Environments',
  'PyTorch',
  'TensorFlow',
  'Pre-built CUDA Docker',
];

// TEAM EDIT: Sample training scripts shown inside the booking modal so judges
// can run a demo immediately without uploading a local file.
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
];

// TEAM EDIT: GPU tiers used in the Host Side-Income Estimator (Tab 2).
// `hourlyRate` is the gross rate charged to renters; hosts keep HOST_PAYOUT_PERCENT.
export const HOST_GPU_TIERS = [
  { id: 'tier-4050', label: 'RTX 4050 (6 GB VRAM)', hourlyRate: 25, utilizationRate: 0.65 },
  { id: 'tier-3060', label: 'RTX 3060 (6 GB VRAM)', hourlyRate: 30, utilizationRate: 0.72 },
  { id: 'tier-3060ti', label: 'RTX 3060 Ti (8 GB VRAM)', hourlyRate: 38, utilizationRate: 0.76 },
  { id: 'tier-3070', label: 'RTX 3070 (8 GB VRAM)', hourlyRate: 42, utilizationRate: 0.8 },
  { id: 'tier-4060', label: 'RTX 4060 (8 GB VRAM)', hourlyRate: 45, utilizationRate: 0.82 },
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
  },
  {
    id: 'JOB-8837',
    date: '24 Dec 2026',
    duration: '4.5 hrs',
    scriptType: 'CUDA Docker / YOLOv8',
    grossInr: 202,
    payoutInr: 166,
    upiStatus: 'Settled',
  },
  {
    id: 'JOB-8829',
    date: '23 Dec 2026',
    duration: '2.0 hrs',
    scriptType: 'TensorFlow / LSTM',
    grossInr: 90,
    payoutInr: 74,
    upiStatus: 'Settled',
  },
  {
    id: 'JOB-8815',
    date: '22 Dec 2026',
    duration: '5.0 hrs',
    scriptType: 'PyTorch / DistilBERT',
    grossInr: 225,
    payoutInr: 185,
    upiStatus: 'Settled',
  },
  {
    id: 'JOB-8808',
    date: '21 Dec 2026',
    duration: '1.5 hrs',
    scriptType: 'PyTorch / CNN Lab',
    grossInr: 68,
    payoutInr: 56,
    upiStatus: 'Pending',
  },
];

// TEAM EDIT: 4-step workflow shown in Tab 3 ("Pricing & Architecture").
export const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload Script & Pay in INR via UPI',
    description:
      'Attach a .py or .ipynb script, select runtime hours, and pay directly from a simulated INR UPI wallet with no international card required.',
  },
  {
    step: '02',
    title: 'Job Queued to Idle Campus RTX Node',
    description:
      'The scheduler matches your VRAM and framework requirement with a plugged-in hostel laptop operating over campus LAN/Wi-Fi.',
  },
  {
    step: '03',
    title: 'Isolated Docker Container + Auto-Checkpointing',
    description:
      'Code executes inside a sandboxed container with no host file access. Model checkpoints snapshot every 5 minutes to survive disconnects.',
  },
  {
    step: '04',
    title: 'Download Trained Model + Host Paid',
    description:
      'Once training completes, output weights are ready for download and the hostel owner receives 82% of the rental fee via UPI.',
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
