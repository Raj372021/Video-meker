'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Video,
  Image as ImageIcon,
  Sparkles,
  Film,
  Download,
  Play,
  Pause,
  RotateCcw,
  Layers,
  Wand2,
  FolderOpen,
  CheckCircle2,
  Loader2,
  Trash2,
  Sliders,
  Zap,
  Globe,
  Volume2,
  VolumeX,
  Plus,
  Palette,
  ShieldCheck,
  CreditCard,
  Crown,
  Settings,
  BarChart3,
  Users,
  HelpCircle,
  FileText,
  PhoneCall,
  Check,
  Lock,
  Clock,
  Key,
  ChevronRight,
  Music,
  Maximize2,
  Repeat,
  Edit3,
  Search,
  UserPlus,
  PlusCircle,
  RefreshCw,
  X,
  DollarSign,
  Menu,
  Upload,
  AlertCircle,
  Sun,
  Moon
} from 'lucide-react';

interface CreationItem {
  id: string;
  title: string;
  prompt: string;
  mode: 'text-to-video' | 'image-to-video' | 'text-to-image' | 'moving-image';
  mood: string;
  aspectRatio: string;
  duration: string;
  style: string;
  mediaUrl: string;
  thumbnailUrl: string;
  createdAt: string;
  sceneBreakdown?: { time: string; title?: string; description: string; image?: string; cameraMotion?: string; particleEffect?: string }[];
  hindiSummary?: string;
  enhancedPrompt?: string;
}

function parseDurationToSeconds(dur?: string | number): number {
  if (typeof dur === 'number' && !Number.isNaN(dur)) return Math.max(5, dur);
  const str = String(dur || '15s').trim().toLowerCase();
  if (str.endsWith('m')) {
    const mins = parseFloat(str.replace('m', ''));
    if (!Number.isNaN(mins)) return Math.max(5, Math.round(mins * 60));
  }
  if (str.endsWith('s')) {
    const secs = parseFloat(str.replace('s', ''));
    if (!Number.isNaN(secs)) return Math.max(5, Math.round(secs));
  }
  const num = parseFloat(str);
  return Number.isNaN(num) ? 15 : Math.max(5, Math.round(num));
}

function formatDurationLabel(seconds: number): string {
  if (seconds >= 60 && seconds % 60 === 0) {
    return `${seconds / 60}m`;
  }
  if (seconds >= 60) {
    return `${(seconds / 60).toFixed(1)}m`;
  }
  return `${seconds}s`;
}

function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export type ThemeType = 'immersive' | 'cyberpunk' | 'gold';
export type NavTab = 'create' | 'studio' | 'gallery' | 'pricing' | 'admin' | 'legal' | 'contact';

const SAMPLE_ELEPHANT: CreationItem = {
  id: 'sample-elephant-1',
  title: 'Elephant & Child Playing in Sunny Meadow',
  prompt: 'A gentle giant elephant playing playfully with a little boy in a lush sunny grassland near the forest, realistic 4K video.',
  mode: 'text-to-video',
  mood: 'Cinematic Epic',
  aspectRatio: '16:9',
  duration: '15s',
  style: 'Ultra Realistic 4K',
  mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  thumbnailUrl: '/images/studio_elephant_meadow.jpg',
  createdAt: '2026-08-28, 10:00:00 AM',
  hindiSummary: 'Lush green jungle aur maidan me ek bada hathi aur chota ladka dosti se khel rahe hain, 4K realistic cinematic video.',
  sceneBreakdown: [
    { time: '0:00 - 0:05', title: 'Scene 1: Sunny Meadow & Elephant', description: 'Ek chota bacha aur vishal hathi suhane subah ke dhoop me ghaas ke maidan me khade hain.', image: '/images/studio_elephant_meadow.jpg', cameraMotion: 'slow-zoom-in' },
    { time: '0:05 - 0:10', title: 'Scene 2: Forest River Waterfall', description: 'Hathi apni soondh ko aage badhakar nadi aur jharne ke paas bache se dosti kar raha hai.', image: '/images/studio_jungle_waterfall.jpg', cameraMotion: 'pan-right' },
    { time: '0:10 - 0:15', title: 'Scene 3: Golden Meadow Stroll', description: 'Dono jungle ke kinare sukoon se khelte hue aage badhte hain.', image: '/images/studio_elephant_meadow.jpg', cameraMotion: 'dolly-zoom' }
  ]
};

const SAMPLE_CYBER: CreationItem = {
  id: 'sample-cyber-2',
  title: 'Supercar Coastal Highway Run',
  prompt: 'A sleek sports car accelerating along an open coastal highway at sunset with cinematic speed blur and drone camera.',
  mode: 'text-to-video',
  mood: 'Action Adrenaline',
  aspectRatio: '16:9',
  duration: '15s',
  style: 'Ultra Realistic 4K',
  mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackSeeTheWorld.mp4',
  thumbnailUrl: '/images/studio_supercar_coast.jpg',
  createdAt: '2026-08-28, 10:05:00 AM',
  hindiSummary: 'Sunset ke samay highway par high speed sports car ka cinematic drone shot video.',
  sceneBreakdown: [
    { time: '0:00 - 0:05', title: 'Scene 1: Coastal Velocity', description: 'Low angle drone tracking shot along the golden coastal highway.', image: '/images/studio_supercar_coast.jpg', cameraMotion: 'pan-right' },
    { time: '0:05 - 0:10', title: 'Scene 2: Metropolis Skyline', description: 'Sleek futuristic avenue illuminated after twilight rain.', image: '/images/studio_cyberpunk_skyline.jpg', cameraMotion: 'slow-zoom-in' },
    { time: '0:10 - 0:15', title: 'Scene 3: Sunset Horizon', description: 'Aerial drone shot gliding past coastal cliffs at dusk.', image: '/images/studio_supercar_coast.jpg', cameraMotion: 'dolly-zoom' }
  ]
};

const DEFAULT_GALLERY_ITEMS = [SAMPLE_ELEPHANT, SAMPLE_CYBER];

export interface PlanItem {
  id: string;
  name: string;
  category: 'subscription' | 'credit_pack' | 'single_pass';
  tagline: string;
  price: string;
  period: string;
  videoOutputText: string;
  estCost: string;
  netProfit: string;
  profitMargin: string;
  badge: string;
  features: string[];
  type: 'pro_999' | 'ultra_2999' | 'custom';
  highlightColor: 'emerald' | 'amber' | 'fuchsia' | 'yellow' | 'indigo';
}

export interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinedDate: string;
  planName: string;
  creditsRemaining: number;
  totalVideosGenerated: number;
  status: 'Active' | 'Suspended' | 'VIP';
}

const DEFAULT_PLANS: PlanItem[] = [
  {
    id: 'plan-starter-1499',
    name: 'Starter Creator',
    category: 'subscription',
    tagline: 'For Reels, Shorts & Socials',
    price: '₹1,499',
    period: '/ mo',
    videoOutputText: 'Total ~10–25 Min Eco/HD Video Output',
    estCost: '~₹225',
    netProfit: '₹1,274',
    profitMargin: '85%',
    badge: 'Starter',
    features: [
      '80 Eco/HD Videos per month (1–5 Min Story Films + Shorts)',
      '360p Eco (Lowest Cost) & 720p HD Export',
      'Built-in Video Audio & Scene Timeline',
      'Gemini Flash Low-Cost Render Queue'
    ],
    type: 'pro_999',
    highlightColor: 'emerald'
  },
  {
    id: 'plan-pro-3999',
    name: 'Pro 4K Studio',
    category: 'subscription',
    tagline: 'Cinematic Creators',
    price: '₹3,999',
    period: '/ mo',
    videoOutputText: 'Total ~35–75 Min Video Output',
    estCost: '~₹600',
    netProfit: '₹3,399',
    profitMargin: '85%',
    badge: 'Most Popular',
    features: [
      '250 HD/4K Videos per month (1–5 Min Movies + MP4 Clips)',
      'Gemini Omni Flash + Veo 3.1 & Kling v3 Engines',
      'Eco Cost-Saver + 1080p/4K Export',
      'Commercial & Resale Rights'
    ],
    type: 'ultra_2999',
    highlightColor: 'amber'
  },
  {
    id: 'plan-agency-8999',
    name: 'Agency VIP',
    category: 'subscription',
    tagline: 'Agencies & Team Studios',
    price: '₹8,999',
    period: '/ mo',
    videoOutputText: 'Total ~100–200 Min Video Output',
    estCost: '~₹1,080',
    netProfit: '₹7,919',
    profitMargin: '88%',
    badge: 'Agency Grade',
    features: [
      '750 Eco/HD/4K Videos per month (Up to 5 Min per Film)',
      'No Watermarks & White-label Export',
      'Multi-Seat Team Workspace',
      'Batch Low-Cost Video Rendering'
    ],
    type: 'ultra_2999',
    highlightColor: 'fuchsia'
  },
  {
    id: 'plan-lifetime-24999',
    name: 'Lifetime Pass',
    category: 'subscription',
    tagline: 'Pay Once, Own Forever',
    price: '₹24,999',
    period: '/ One-time',
    videoOutputText: '~15 Min/mo Eco Output + Custom Key Support',
    estCost: '~₹2,500',
    netProfit: '₹22,499',
    profitMargin: '90%',
    badge: 'Lifetime VIP',
    features: [
      'Lifetime VIP Account Access',
      '80 Eco/HD Videos monthly included OR custom key for unlimited',
      'All Future AI Model Updates Included',
      'Dedicated VIP Account Support'
    ],
    type: 'ultra_2999',
    highlightColor: 'yellow'
  },
  {
    id: 'pack-starter-699',
    name: 'Starter Credit Pack',
    category: 'credit_pack',
    tagline: '60 Credits (~30 Eco MP4 or 60 Story Films)',
    price: '₹699',
    period: '',
    videoOutputText: 'Total ~5 to 15 Minutes Video (Eco MP4 or 1–5 Min Films)',
    estCost: '~₹126',
    netProfit: '₹573',
    profitMargin: '82%',
    badge: 'Standard Pack',
    features: [
      '60 AI Video Credits',
      'Low-Cost 360p Eco MP4 & Multi-Scene Films',
      'Never Expires'
    ],
    type: 'pro_999',
    highlightColor: 'emerald'
  },
  {
    id: 'pack-growth-1999',
    name: 'Growth Credit Pack',
    category: 'credit_pack',
    tagline: '250 Credits (~125 Eco MP4 or 250 Story Films)',
    price: '₹1,999',
    period: '',
    videoOutputText: 'Total ~20 to 50 Minutes Video (MP4 Clips or 1–5 Min Movies)',
    estCost: '~₹300',
    netProfit: '₹1,699',
    profitMargin: '85%',
    badge: 'Value Pack',
    features: [
      '250 AI Video Credits',
      'Low-Cost Eco MP4 Clips or Full Films',
      'Priority Processing'
    ],
    type: 'ultra_2999',
    highlightColor: 'amber'
  },
  {
    id: 'pass-single-249',
    name: 'Single HD Video Pass',
    category: 'single_pass',
    tagline: '1 Full HD / Eco Video Download',
    price: '₹249',
    period: '/ video',
    videoOutputText: '1 Full 1–5 Min AI Film or Real MP4 Clip',
    estCost: '~₹50',
    netProfit: '₹199',
    profitMargin: '80%',
    badge: 'Single Pass',
    features: [
      '1 HD Video Download (Up to 5 Min)',
      'No Subscription Required'
    ],
    type: 'pro_999',
    highlightColor: 'fuchsia'
  },
  {
    id: 'pass-upscale-149',
    name: 'Watermark Removal & Upscale',
    category: 'single_pass',
    tagline: 'Remove watermark & enhance audio',
    price: '₹149',
    period: '/ video',
    videoOutputText: 'Applies to videos up to 5-min duration',
    estCost: '~₹15',
    netProfit: '₹134',
    profitMargin: '90%',
    badge: 'Enhancement',
    features: [
      'HD/4K Upscale + Watermark Removal',
      'Hindi & English Audio Enhancement'
    ],
    type: 'pro_999',
    highlightColor: 'indigo'
  }
];

const DEFAULT_CUSTOMERS: CustomerItem[] = [
  {
    id: 'cust-1',
    name: 'Rajesh Sharma',
    email: 'rajesh.sharma@gmail.com',
    phone: '+91 98765 43210',
    joinedDate: '15 Aug 2026',
    planName: 'Pro 4K Studio (₹3,999/mo)',
    creditsRemaining: 185,
    totalVideosGenerated: 42,
    status: 'Active'
  },
  {
    id: 'cust-2',
    name: 'Priya Patel',
    email: 'priya.p@designstudio.in',
    phone: '+91 98123 45678',
    joinedDate: '20 Aug 2026',
    planName: 'Agency VIP (₹8,999/mo)',
    creditsRemaining: 520,
    totalVideosGenerated: 148,
    status: 'Active'
  },
  {
    id: 'cust-3',
    name: 'Amit Kumar',
    email: 'amit.reels@creator.tv',
    phone: '+91 97654 32109',
    joinedDate: '22 Aug 2026',
    planName: 'Starter Creator (₹1,499/mo)',
    creditsRemaining: 42,
    totalVideosGenerated: 18,
    status: 'Active'
  },
  {
    id: 'cust-4',
    name: 'Sneha Verma',
    email: 'sneha.v@contenthub.com',
    phone: '+91 96543 21098',
    joinedDate: '25 Aug 2026',
    planName: 'Growth Credit Pack (₹1,999)',
    creditsRemaining: 150,
    totalVideosGenerated: 50,
    status: 'Active'
  },
  {
    id: 'cust-5',
    name: 'Vikram Malhotra',
    email: 'vikram@malhotramedia.com',
    phone: '+91 95432 10987',
    joinedDate: '01 Aug 2026',
    planName: 'Lifetime Pass (₹24,999)',
    creditsRemaining: 9999,
    totalVideosGenerated: 310,
    status: 'VIP'
  }
];

export default function OmniCineStudio() {
  const [activeTab, setActiveTab] = useState<NavTab>('create');
  const [mode, setMode] = useState<'text-to-video' | 'image-to-video' | 'text-to-image' | 'moving-image'>('text-to-video');
  const [prompt, setPrompt] = useState('');
  const [mood, setMood] = useState('Cinematic Epic');
  const [style, setStyle] = useState('Ultra Realistic 4K');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState('15s');
  const [resolution, setResolution] = useState('1080p Full HD');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // In-app notifications & confirmation dialog (iframe-safe replacement for alert/confirm)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showToast('Please choose an image smaller than 25 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImage(reader.result);
        setUploadedFileName(file.name);
        showToast('Photo uploaded and ready for animation.', 'success');
      }
    };
    reader.readAsDataURL(file);
  };
  
  // Theme & Color Mode state
  const [theme, setTheme] = useState<ThemeType>('immersive');
  const [colorMode, setColorMode] = useState<'dark' | 'light'>('dark');

  const toggleColorMode = () => {
    const nextMode = colorMode === 'dark' ? 'light' : 'dark';
    setColorMode(nextMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('omnicine_color_mode', nextMode);
      document.documentElement.classList.toggle('dark', nextMode === 'dark');
    }
    showToast(nextMode === 'light' ? 'Light Mode activated' : 'Dark Mode activated', 'info');
  };
  
  const [lang, setLang] = useState<'en' | 'hi'>('hi'); // Default Hindi for accessibility

  // AI Video API & Model Abstraction States
  const [selectedModel, setSelectedModel] = useState<'gemini-omni-1.2-flash' | 'google/veo-3.1-fast' | 'kwaivgi/kling-v3-video'>('gemini-omni-1.2-flash');
  const [selectedDuration, setSelectedDuration] = useState<number>(60); // 5, 8, 10, 15 (Real MP4 Clips) or 60, 120, 180, 300 (1m - 5m Movies)
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<string>('16:9'); // 16:9, 9:16, 1:1
  const [selectedResolution, setSelectedResolution] = useState<string>('360p'); // 360p (Eco Lowest Cost), 720p, 1080p
  const [generateAudio, setGenerateAudio] = useState<boolean>(true); // generate_audio = true by default

  const isMp4Media = (url?: string) =>
    Boolean(url && (url.includes('.mp4') || url.includes('/api/video-file') || url.startsWith('data:video/mp4')));

  const [replicateToken, setReplicateToken] = useState<string>('');
  const [showTokenModal, setShowTokenModal] = useState<boolean>(false);
  const [tempTokenInput, setTempTokenInput] = useState<string>('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoStatusMessage, setVideoStatusMessage] = useState('');
  const [generationError, setGenerationError] = useState<string | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  
  // Subscription status
  const [userPlan, setUserPlan] = useState<'free' | 'pro_999' | 'ultra_2999' | 'custom'>('pro_999');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [checkoutMethod, setCheckoutMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [selectedPlanToBuy, setSelectedPlanToBuy] = useState<{ name: string; price: string; type: 'pro_999' | 'ultra_2999' | 'custom' } | null>(null);

  // Dynamic Rates & Plans Admin state
  const [plans, setPlans] = useState<PlanItem[]>(DEFAULT_PLANS);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [planFormData, setPlanFormData] = useState<{
    name: string;
    category: 'subscription' | 'credit_pack' | 'single_pass';
    tagline: string;
    price: string;
    period: string;
    videoOutputText: string;
    estCost: string;
    netProfit: string;
    profitMargin: string;
    badge: string;
    featuresText: string;
    type: 'pro_999' | 'ultra_2999' | 'custom';
    highlightColor: 'emerald' | 'amber' | 'fuchsia' | 'yellow' | 'indigo';
  }>({
    name: '',
    category: 'subscription',
    tagline: '',
    price: '₹1,499',
    period: '/ mo',
    videoOutputText: 'Total ~10–25 Min Eco/HD Video Output',
    estCost: '~₹225',
    netProfit: '₹1,274',
    profitMargin: '85%',
    badge: 'Popular',
    featuresText: '',
    type: 'pro_999',
    highlightColor: 'amber'
  });

  // Dynamic Customers Admin state
  const [customers, setCustomers] = useState<CustomerItem[]>(DEFAULT_CUSTOMERS);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [customerFormData, setCustomerFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    planName: string;
    creditsRemaining: number;
    status: 'Active' | 'Suspended' | 'VIP';
  }>({
    name: '',
    email: '',
    phone: '',
    planName: 'Starter Creator (₹1,499/mo)',
    creditsRemaining: 60,
    status: 'Active'
  });

  const [showAddCreditsModal, setShowAddCreditsModal] = useState(false);
  const [selectedCustomerForCredits, setSelectedCustomerForCredits] = useState<CustomerItem | null>(null);
  const [creditsAmountToAdd, setCreditsAmountToAdd] = useState<number>(50);

  const [adminSubTab, setAdminSubTab] = useState<'rates' | 'customers' | 'analytics' | 'system'>('rates');

  // Gallery & client storage synchronization
  const [gallery, setGallery] = useState<CreationItem[]>(DEFAULT_GALLERY_ITEMS);
  const [currentCreation, setCurrentCreation] = useState<CreationItem | null>(SAMPLE_ELEPHANT);

  const [isMuted, setIsMuted] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);

  // Video & Motion Canvas states
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerEngine, setPlayerEngine] = useState<'canvas-motion' | 'video-stream'>('canvas-motion');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(15);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isLooping, setIsLooping] = useState(true);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Preloaded scene images cache
  const imageCacheRef = useRef<{ [url: string]: HTMLImageElement }>({});
  const activeSceneIdxRef = useRef<number>(0);
  const currentTimeRef = useRef<number>(0);
  const particlesRef = useRef<{ x: number; y: number; size: number; speedX: number; speedY: number; opacity: number }[]>([]);
  const exportControlRef = useRef<{ interval?: NodeJS.Timeout; timeout?: NodeJS.Timeout; recorder?: MediaRecorder }>({});

  const selectCreation = (item: CreationItem | null) => {
    setCurrentCreation(item);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setActiveSceneIndex(0);
    activeSceneIdxRef.current = 0;
    if (item) {
      setVideoDuration(parseDurationToSeconds(item.duration));
      if (!isMp4Media(item.mediaUrl)) {
        setPlayerEngine('canvas-motion');
      }
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window === 'undefined') return;

      // Load Dark / Light color mode preference
      const savedColorMode = localStorage.getItem('omnicine_color_mode');
      const resolvedMode: 'dark' | 'light' = savedColorMode === 'light' ? 'light' : 'dark';
      setColorMode(resolvedMode);
      document.documentElement.classList.toggle('dark', resolvedMode === 'dark');

      // Load Replicate token from localStorage after mount
      const savedToken = localStorage.getItem('replicate_api_token');
      if (savedToken) {
        setReplicateToken(savedToken);
      }

      // Load custom plans from localStorage (80%-90% margin rate list v3)
      const savedPlans = localStorage.getItem('omnicine_custom_plans_v3');
      if (savedPlans) {
        try {
          const parsed = JSON.parse(savedPlans);
          if (Array.isArray(parsed) && parsed.length > 0) setPlans(parsed);
        } catch (e) { console.error(e); }
      }

      // Load custom customers from localStorage
      const savedCustomers = localStorage.getItem('omnicine_customers');
      if (savedCustomers) {
        try {
          const parsed = JSON.parse(savedCustomers);
          if (Array.isArray(parsed) && parsed.length > 0) setCustomers(parsed);
        } catch (e) { console.error(e); }
      }

      // Load gallery items from localStorage after mount & replace any stale external unsplash placeholders
      const savedGallery = localStorage.getItem('omnicine_gallery');
      if (savedGallery) {
        try {
          const parsed = JSON.parse(savedGallery);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized: CreationItem[] = parsed.map((item: CreationItem) => {
              const fallbackThumb = item.id === 'sample-cyber-2' ? '/images/studio_supercar_coast.jpg' : '/images/studio_elephant_meadow.jpg';
              const cleanThumb = !item.thumbnailUrl || item.thumbnailUrl.includes('unsplash.com') ? fallbackThumb : item.thumbnailUrl;
              const cleanScenes = item.sceneBreakdown?.map((sc, idx) => ({
                ...sc,
                image: !sc.image || sc.image.includes('unsplash.com')
                  ? (item.id === 'sample-cyber-2'
                    ? (idx % 2 === 0 ? '/images/studio_supercar_coast.jpg' : '/images/studio_cyberpunk_skyline.jpg')
                    : (idx % 2 === 0 ? '/images/studio_elephant_meadow.jpg' : '/images/studio_jungle_waterfall.jpg'))
                  : sc.image
              }));
              return { ...item, thumbnailUrl: cleanThumb, sceneBreakdown: cleanScenes };
            });
            setGallery(sanitized);
            setCurrentCreation(sanitized[0]);
            setVideoDuration(parseDurationToSeconds(sanitized[0].duration));
            if (!isMp4Media(sanitized[0].mediaUrl)) {
              setPlayerEngine('canvas-motion');
            }
          }
        } catch (e) {
          console.error(e);
        }
      } else {
        localStorage.setItem('omnicine_gallery', JSON.stringify(DEFAULT_GALLERY_ITEMS));
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Rate List / Plan Admin handlers
  const openNewPlanModal = () => {
    setEditingPlan(null);
    setPlanFormData({
      name: '',
      category: 'subscription',
      tagline: 'For Social Media & Reels Creators',
      price: '₹1,699',
      period: '/ mo',
      videoOutputText: 'Total ~15 Min Eco Video Output',
      estCost: '~₹255',
      netProfit: '₹1,444',
      profitMargin: '85%',
      badge: 'New Rate',
      featuresText: '100 HD Videos per month\n720p & 1080p Export\nBuilt-in Video Audio\nStandard Queue',
      type: 'pro_999',
      highlightColor: 'amber'
    });
    setShowPlanModal(true);
  };

  const openEditPlanModal = (plan: PlanItem) => {
    setEditingPlan(plan);
    setPlanFormData({
      name: plan.name,
      category: plan.category,
      tagline: plan.tagline,
      price: plan.price,
      period: plan.period,
      videoOutputText: plan.videoOutputText,
      estCost: plan.estCost,
      netProfit: plan.netProfit,
      profitMargin: plan.profitMargin,
      badge: plan.badge,
      featuresText: plan.features.join('\n'),
      type: plan.type,
      highlightColor: plan.highlightColor
    });
    setShowPlanModal(true);
  };

  const handleSavePlan = () => {
    if (!planFormData.name || !planFormData.price) {
      showToast('Please enter Plan Name and Price.', 'error');
      return;
    }

    const featureList = planFormData.featuresText
      .split('\n')
      .map(f => f.trim())
      .filter(Boolean);

    let updatedPlans: PlanItem[];

    if (editingPlan) {
      updatedPlans = plans.map(p => p.id === editingPlan.id ? {
        ...editingPlan,
        name: planFormData.name,
        category: planFormData.category,
        tagline: planFormData.tagline,
        price: planFormData.price,
        period: planFormData.period,
        videoOutputText: planFormData.videoOutputText,
        estCost: planFormData.estCost,
        netProfit: planFormData.netProfit,
        profitMargin: planFormData.profitMargin,
        badge: planFormData.badge,
        features: featureList.length > 0 ? featureList : ['AI Video Generation Included'],
        type: planFormData.type,
        highlightColor: planFormData.highlightColor
      } : p);
    } else {
      const newPlan: PlanItem = {
        id: `plan-custom-${crypto.randomUUID().slice(0, 8)}`,
        name: planFormData.name,
        category: planFormData.category,
        tagline: planFormData.tagline,
        price: planFormData.price,
        period: planFormData.period,
        videoOutputText: planFormData.videoOutputText,
        estCost: planFormData.estCost,
        netProfit: planFormData.netProfit,
        profitMargin: planFormData.profitMargin,
        badge: planFormData.badge,
        features: featureList.length > 0 ? featureList : ['AI Video Generation Included'],
        type: planFormData.type,
        highlightColor: planFormData.highlightColor
      };
      updatedPlans = [...plans, newPlan];
    }

    setPlans(updatedPlans);
    localStorage.setItem('omnicine_custom_plans_v3', JSON.stringify(updatedPlans));
    setShowPlanModal(false);
    showToast(editingPlan ? 'Plan rate updated successfully.' : 'New plan added to rate list.', 'success');
  };

  const handleDeletePlan = (id: string) => {
    setConfirmDialog({
      title: 'Delete Plan Rate',
      message: 'Remove this pricing tier from your active rate list?',
      onConfirm: () => {
        const updated = plans.filter(p => p.id !== id);
        setPlans(updated);
        localStorage.setItem('omnicine_custom_plans_v3', JSON.stringify(updated));
        setConfirmDialog(null);
        showToast('Plan removed from rate list.', 'info');
      }
    });
  };

  const handleResetPlans = () => {
    setConfirmDialog({
      title: 'Reset to 80%–90% Margin Defaults',
      message: 'Restore all subscription, credit pack, and pass pricing to the default 80%–90% profit margin rates?',
      onConfirm: () => {
        setPlans(DEFAULT_PLANS);
        localStorage.setItem('omnicine_custom_plans_v3', JSON.stringify(DEFAULT_PLANS));
        setConfirmDialog(null);
        showToast('All plan rates reset to 80%–90% profit margin defaults.', 'success');
      }
    });
  };

  const applyTargetMargin = (targetPercent: 80 | 85 | 90 = 85) => {
    const rawCost = parseFloat(planFormData.estCost.replace(/[^0-9.]/g, ''));
    if (!Number.isNaN(rawCost) && rawCost > 0) {
      const costRatio = (100 - targetPercent) / 100;
      const targetPrice = Math.round(rawCost / costRatio);
      const profit = targetPrice - rawCost;
      setPlanFormData(prev => ({
        ...prev,
        price: `₹${targetPrice.toLocaleString('en-IN')}`,
        netProfit: `₹${Math.round(profit).toLocaleString('en-IN')}`,
        profitMargin: `${targetPercent}%`
      }));
    }
  };

  // Customer Admin handlers
  const openNewCustomerModal = () => {
    setEditingCustomer(null);
    setCustomerFormData({
      name: '',
      email: '',
      phone: '+91 ',
      planName: plans[0]?.name ? `${plans[0].name} (${plans[0].price})` : 'Starter Creator (₹1,499/mo)',
      creditsRemaining: 60,
      status: 'Active'
    });
    setShowCustomerModal(true);
  };

  const openEditCustomerModal = (customer: CustomerItem) => {
    setEditingCustomer(customer);
    setCustomerFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      planName: customer.planName,
      creditsRemaining: customer.creditsRemaining,
      status: customer.status
    });
    setShowCustomerModal(true);
  };

  const handleSaveCustomer = () => {
    if (!customerFormData.name || !customerFormData.email) {
      showToast('Please enter Customer Name and Email.', 'error');
      return;
    }

    let updatedCustomers: CustomerItem[];

    if (editingCustomer) {
      updatedCustomers = customers.map(c => c.id === editingCustomer.id ? {
        ...editingCustomer,
        name: customerFormData.name,
        email: customerFormData.email,
        phone: customerFormData.phone,
        planName: customerFormData.planName,
        creditsRemaining: Number(customerFormData.creditsRemaining) || 0,
        status: customerFormData.status
      } : c);
    } else {
      const newCustomer: CustomerItem = {
        id: `cust-${crypto.randomUUID().slice(0, 8)}`,
        name: customerFormData.name,
        email: customerFormData.email,
        phone: customerFormData.phone || '+91 ',
        joinedDate: 'Today',
        planName: customerFormData.planName,
        creditsRemaining: Number(customerFormData.creditsRemaining) || 60,
        totalVideosGenerated: 0,
        status: customerFormData.status
      };
      updatedCustomers = [newCustomer, ...customers];
    }

    setCustomers(updatedCustomers);
    localStorage.setItem('omnicine_customers', JSON.stringify(updatedCustomers));
    setShowCustomerModal(false);
    showToast(editingCustomer ? 'Customer profile updated.' : 'New customer added.', 'success');
  };

  const handleDeleteCustomer = (id: string) => {
    setConfirmDialog({
      title: 'Remove Customer',
      message: 'Remove this customer account from the directory?',
      onConfirm: () => {
        const updated = customers.filter(c => c.id !== id);
        setCustomers(updated);
        localStorage.setItem('omnicine_customers', JSON.stringify(updated));
        setConfirmDialog(null);
        showToast('Customer removed.', 'info');
      }
    });
  };

  const handleToggleCustomerStatus = (id: string) => {
    const updated = customers.map(c => {
      if (c.id === id) {
        const nextStatus: 'Active' | 'Suspended' | 'VIP' =
          c.status === 'Active' ? 'Suspended' : c.status === 'Suspended' ? 'VIP' : 'Active';
        return { ...c, status: nextStatus };
      }
      return c;
    });
    setCustomers(updated);
    localStorage.setItem('omnicine_customers', JSON.stringify(updated));
    showToast('Customer status updated.', 'success');
  };

  const openAddCreditsModal = (customer: CustomerItem) => {
    setSelectedCustomerForCredits(customer);
    setCreditsAmountToAdd(50);
    setShowAddCreditsModal(true);
  };

  const handleAddCreditsSubmit = () => {
    if (!selectedCustomerForCredits) return;
    const amount = Number(creditsAmountToAdd) || 0;
    const updated = customers.map(c => {
      if (c.id === selectedCustomerForCredits.id) {
        return { ...c, creditsRemaining: c.creditsRemaining + amount };
      }
      return c;
    });
    setCustomers(updated);
    localStorage.setItem('omnicine_customers', JSON.stringify(updated));
    setShowAddCreditsModal(false);
    showToast(`Added ${amount} credits to ${selectedCustomerForCredits.name}.`, 'success');
  };

  // Helper to load images with CORS first (for clean WebM canvas export) and graceful local fallback
  const loadSceneImage = (url: string) => {
    if (!url || typeof window === 'undefined') return null;
    if (imageCacheRef.current[url]) return imageCacheRef.current[url];
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.crossOrigin = 'anonymous';
    img.onerror = () => {
      if (img.crossOrigin) {
        const retryImg = new Image();
        retryImg.referrerPolicy = 'no-referrer';
        retryImg.onerror = () => {
          const fallbackImg = new Image();
          fallbackImg.src = '/images/studio_elephant_meadow.jpg';
          imageCacheRef.current[url] = fallbackImg;
        };
        retryImg.src = url;
        imageCacheRef.current[url] = retryImg;
      }
    };
    img.src = url;
    imageCacheRef.current[url] = img;
    return img;
  };

  // Initialize atmospheric particles
  useEffect(() => {
    const pts = [];
    for (let i = 0; i < 35; i++) {
      pts.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        size: Math.random() * 3.5 + 1.5,
        speedX: (Math.random() - 0.5) * 0.9,
        speedY: (Math.random() - 0.5) * 0.9 - 0.35,
        opacity: Math.random() * 0.7 + 0.3
      });
    }
    particlesRef.current = pts;
  }, []);

  // Preload images for current creation
  useEffect(() => {
    if (!currentCreation) return;
    const urls: string[] = [];
    if (currentCreation.thumbnailUrl) urls.push(currentCreation.thumbnailUrl);
    if (currentCreation.mediaUrl && !isMp4Media(currentCreation.mediaUrl)) urls.push(currentCreation.mediaUrl);
    if (currentCreation.sceneBreakdown) {
      currentCreation.sceneBreakdown.forEach(s => {
        if (s.image) urls.push(s.image);
      });
    }
    urls.forEach(url => loadSceneImage(url));
  }, [currentCreation]);

  // Real Canvas 60 FPS Video Motion Animation Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const renderCanvas = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      const dur = videoDuration || 15;
      if (isPlaying) {
        const next = currentTimeRef.current + delta * playbackSpeed;
        if (next >= dur) {
          if (isLooping) {
            currentTimeRef.current = 0;
            setCurrentTime(0);
          } else {
            currentTimeRef.current = dur;
            setCurrentTime(dur);
            setIsPlaying(false);
          }
        } else {
          currentTimeRef.current = next;
          setCurrentTime(next);
        }
      }

      const activeTime = currentTimeRef.current;
      const canvas = canvasRef.current;
      if (canvas && currentCreation) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          // Clear base
          ctx.fillStyle = '#0a0a14';
          ctx.fillRect(0, 0, w, h);

          // Get active scene
          const scenes = currentCreation.sceneBreakdown || [];
          const totalScenes = Math.max(scenes.length, 1);
          const currentSceneIdx = Math.min(Math.floor((activeTime / dur) * totalScenes), totalScenes - 1);
          if (activeSceneIdxRef.current !== currentSceneIdx) {
            activeSceneIdxRef.current = currentSceneIdx;
            setActiveSceneIndex(currentSceneIdx);
          }
          const activeScene = scenes[currentSceneIdx];

          // Active Image selection
          const targetUrl = (activeScene && activeScene.image) || currentCreation.thumbnailUrl || currentCreation.mediaUrl;
          const img = targetUrl ? loadSceneImage(targetUrl) : null;

          const sceneProgress = ((activeTime / dur) * totalScenes) % 1;

          // 1. Draw rich procedural cinematic background backdrop
          const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
          baseGrad.addColorStop(0, '#0f172a');
          baseGrad.addColorStop(0.4, '#1e1b4b');
          baseGrad.addColorStop(0.7, '#311042');
          baseGrad.addColorStop(1, '#090514');
          ctx.fillStyle = baseGrad;
          ctx.fillRect(0, 0, w, h);

          // Glowing Atmospheric Sun / Horizon Core
          const sunX = w * 0.5 + Math.sin(sceneProgress * Math.PI) * 40;
          const sunY = h * 0.38;
          const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, w * 0.6);
          sunGrad.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
          sunGrad.addColorStop(0.3, 'rgba(249, 115, 22, 0.25)');
          sunGrad.addColorStop(0.7, 'rgba(168, 85, 247, 0.12)');
          sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sunGrad;
          ctx.fillRect(0, 0, w, h);

          // Cinematic Mountain / River Horizon Silhouette
          ctx.beginPath();
          ctx.moveTo(0, h * 0.62);
          ctx.bezierCurveTo(w * 0.25, h * 0.52 + Math.sin(sceneProgress * 2) * 8, w * 0.75, h * 0.7 + Math.cos(sceneProgress * 2) * 8, w, h * 0.58);
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.fillStyle = '#06040c';
          ctx.fill();

          // 2. Draw Main AI Generated Scene Image (if loaded) with camera-specific motion
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.save();
            const motionType = activeScene?.cameraMotion || 'slow-zoom-in';
            let zoom = 1.06 + 0.08 * sceneProgress;
            let panX = 0;
            let panY = 0;

            if (motionType === 'pan-right') {
              zoom = 1.12;
              panX = (sceneProgress - 0.5) * -55;
            } else if (motionType === 'pan-left') {
              zoom = 1.12;
              panX = (sceneProgress - 0.5) * 55;
            } else if (motionType === 'dolly-zoom') {
              zoom = 1.04 + 0.14 * Math.sin(sceneProgress * Math.PI);
              panY = Math.sin(sceneProgress * Math.PI) * -10;
            } else if (motionType === 'pan-up-slow') {
              zoom = 1.12;
              panY = (sceneProgress - 0.5) * 35;
            } else {
              zoom = 1.04 + 0.10 * sceneProgress;
              panX = Math.sin(sceneProgress * Math.PI) * 14;
            }

            // Smooth crossfade near scene boundaries
            const fadeIn = Math.min(1, sceneProgress * 8);
            ctx.globalAlpha = 0.65 + 0.35 * fadeIn;
            ctx.translate(w / 2 + panX, h / 2 + panY);
            ctx.scale(zoom, zoom);
            ctx.drawImage(img, -w / 2, -h / 2, w, h);
            ctx.restore();
          }

          // 3. Volumetric Sunlight Flare
          const flareGrad = ctx.createRadialGradient(w * 0.82, h * 0.18, 5, w * 0.82, h * 0.18, w * 0.75);
          flareGrad.addColorStop(0, 'rgba(255, 245, 200, 0.22)');
          flareGrad.addColorStop(0.3, 'rgba(245, 158, 11, 0.08)');
          flareGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = flareGrad;
          ctx.fillRect(0, 0, w, h);

          // 4. Atmospheric Floating Glowing Ember Particles
          particlesRef.current.forEach(p => {
            if (isPlaying) {
              p.x += p.speedX * playbackSpeed;
              p.y += p.speedY * playbackSpeed;
              if (p.x < 0) p.x = w;
              if (p.x > w) p.x = 0;
              if (p.y < 0) p.y = h;
              if (p.y > h) p.y = 0;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(254, 240, 138, ${p.opacity})`;
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          });

          // 5. Cinematic 2.35:1 Letterbox Film Bars
          const barHeight = h * 0.085;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.94)';
          ctx.fillRect(0, 0, w, barHeight);
          ctx.fillRect(0, h - barHeight, w, barHeight);

          // Top Film Info Overlay
          ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText(`🎬 ${(currentCreation.title || 'OmniCine 4K Masterpiece').slice(0, 52)}`, 24, barHeight * 0.65);

          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(`● 60 FPS • ${currentCreation.duration} • SCENE ${currentSceneIdx + 1}/${totalScenes}`, w - 280, barHeight * 0.65);

          // 6. Bottom Scene Subtitle Banner
          if (activeScene) {
            const subBoxY = h - barHeight - 50;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
            ctx.roundRect?.(w * 0.06, subBoxY, w * 0.88, 44, 12);
            ctx.fill();

            ctx.fillStyle = '#fde047';
            ctx.font = 'bold 14px sans-serif';
            const sceneTitleText = `[${activeScene.time}] `;
            ctx.fillText(sceneTitleText, w * 0.08, subBoxY + 27);

            ctx.fillStyle = '#ffffff';
            ctx.font = '13px sans-serif';
            const descText = (activeScene.description || '').slice(0, 88) + ((activeScene.description || '').length > 88 ? '...' : '');
            const titleWidth = ctx.measureText(sceneTitleText).width;
            ctx.fillText(descText, w * 0.08 + titleWidth, subBoxY + 27);
          }
        }
      }

      animId = requestAnimationFrame(renderCanvas);
    };

    animId = requestAnimationFrame(renderCanvas);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, videoDuration, playbackSpeed, isLooping, currentCreation]);

  // Real Video File Exporter using MediaRecorder (supports 5s up to 5m cleanly)
  const handleCancelExport = () => {
    if (exportControlRef.current.interval) clearInterval(exportControlRef.current.interval);
    if (exportControlRef.current.timeout) clearTimeout(exportControlRef.current.timeout);
    try {
      if (exportControlRef.current.recorder && exportControlRef.current.recorder.state !== 'inactive') {
        exportControlRef.current.recorder.stop();
      }
    } catch {}
    setIsExportingVideo(false);
    setExportProgress(0);
    setIsPlaying(false);
  };

  const handleExportRealVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      setIsExportingVideo(true);
      setExportProgress(2);

      const stream = (canvas as any).captureStream ? (canvas as any).captureStream(30) : null;
      if (!stream) {
        setIsExportingVideo(false);
        showToast('Video export stream is not supported in this browser.', 'error');
        return;
      }

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm'
      });
      exportControlRef.current.recorder = recorder;

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${(currentCreation?.title || 'omnicine_video').replace(/[^a-zA-Z0-9]/g, '_')}_${currentCreation?.duration || 'hd'}.webm`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
        setIsExportingVideo(false);
        setExportProgress(100);
      };

      // Play through the video and record
      currentTimeRef.current = 0;
      setCurrentTime(0);
      setIsPlaying(true);
      recorder.start(1000);

      const durMs = (videoDuration || 15) * 1000;
      let elapsedMs = 0;
      const progressInterval = setInterval(() => {
        elapsedMs += 500;
        const pct = Math.min(99, Math.max(2, Math.round((elapsedMs / durMs) * 100)));
        setExportProgress(pct);
      }, 500);
      exportControlRef.current.interval = progressInterval;

      exportControlRef.current.timeout = setTimeout(() => {
        clearInterval(progressInterval);
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        setIsPlaying(false);
      }, durMs);

    } catch (e: any) {
      console.error(e);
      setIsExportingVideo(false);
    }
  };

  const togglePlay = () => {
    if (playerEngine === 'canvas-motion') {
      const nextPlaying = !isPlaying;
      setIsPlaying(nextPlaying);
    } else {
      if (!videoRef.current) return;
      if (videoRef.current.paused) {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(err => {
          console.warn("Play blocked:", err);
        });
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    currentTimeRef.current = time;
    setCurrentTime(time);
    if (videoRef.current && playerEngine === 'video-stream') {
      videoRef.current.currentTime = time;
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && playerEngine === 'video-stream') {
      currentTimeRef.current = videoRef.current.currentTime;
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration) {
        setVideoDuration(videoRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current && playerEngine === 'video-stream') {
      setVideoDuration(videoRef.current.duration || 0);
    }
  };

  const toggleFullscreen = () => {
    const el = canvasRef.current?.parentElement || videoRef.current;
    if (el && el.requestFullscreen) {
      el.requestFullscreen();
    }
  };

  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Background Music state
  const [bgMusic, setBgMusic] = useState<'cinematic' | 'cyberpunk' | 'lofi' | 'none'>('cinematic');
  const [isBgMusicPlaying, setIsBgMusicPlaying] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  // Web Audio API Ambient Soundtrack Generator
  const toggleBgMusic = () => {
    if (typeof window === 'undefined') return;
    
    if (isBgMusicPlaying) {
      if (audioCtx) {
        audioCtx.close();
        setAudioCtx(null);
      }
      setIsBgMusicPlaying(false);
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      setAudioCtx(ctx);

      // Create ambient cinematic chord progression
      const freqs = bgMusic === 'cyberpunk' ? [110, 164.81, 220, 329.63] : [130.81, 196.00, 261.63, 392.00]; // Am or C chords
      
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = bgMusic === 'cyberpunk' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3);

        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + idx * 0.5);
        osc.stop(ctx.currentTime + 5);
      });

      setIsBgMusicPlaying(true);
    } catch (e) {
      console.error(e);
    }
  };

  const saveToGallery = (item: CreationItem) => {
    const updated = [item, ...gallery];
    setGallery(updated);
    localStorage.setItem('omnicine_gallery', JSON.stringify(updated));
  };

  const deleteGalleryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = gallery.filter(i => i.id !== id);
    setGallery(updated);
    localStorage.setItem('omnicine_gallery', JSON.stringify(updated));
    if (currentCreation?.id === id) {
      selectCreation(updated[0] || null);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, mode, mood, style })
      });
      const data = await res.json();
      if (data.success && data.result.enhancedPrompt) {
        setPrompt(data.result.enhancedPrompt);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerateFallback = async (overrideDurationSec?: number) => {
    const targetSec = overrideDurationSec ?? selectedDuration;
    const durLabel = formatDurationLabel(targetSec);
    setIsGenerating(true);
    setGenerationError(null);
    setVideoProgress(20);
    setVideoStatusMessage(
      targetSec >= 60
        ? (lang === 'hi'
          ? `${durLabel} ka Multi-Scene AI Video aur Script taiyar ho raha hai...`
          : `Generating ${durLabel} Multi-Scene AI Video & Script...`)
        : (lang === 'hi'
          ? 'AI Storyboard aur motion frames generate kar rahe hain...'
          : 'Generating AI video storyboard and motion frames...')
    );

    const progressTimer = setInterval(() => {
      setVideoProgress(prev => Math.min(prev + 12, 88));
    }, 600);

    try {
      const effectivePrompt = prompt.trim() || 'A gentle giant elephant playing playfully with a little boy in a sunny meadow';
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: effectivePrompt,
          mode: mode || 'text-to-video',
          mood,
          aspectRatio: selectedAspectRatio,
          duration: durLabel,
          style,
          image: uploadedImage && uploadedImage !== 'sample' ? uploadedImage : undefined,
          replicateToken,
          skipReplicate: true,
          language: lang
        })
      });

      const data = await res.json();
      clearInterval(progressTimer);
      setVideoProgress(100);
      setIsGenerating(false);

      if (data.success && data.result) {
        const resData = data.result;
        const mainMedia = resData.videoUrl || resData.imageUrl || resData.suggestedImageUrl;
        const newCreation: CreationItem = {
          id: createUniqueId('gen-movie'),
          title: resData.title || effectivePrompt.slice(0, 35) || 'AI Video Motion Preview',
          prompt: effectivePrompt,
          mode: mode,
          mood: mood,
          aspectRatio: selectedAspectRatio,
          duration: resData.duration || durLabel,
          style: style,
          mediaUrl: mainMedia,
          thumbnailUrl: resData.imageUrl || resData.suggestedImageUrl,
          createdAt: new Date().toLocaleString(),
          hindiSummary: resData.hindiSummary || `Aapke prompt "${effectivePrompt}" ke anusar ${durLabel} ka HD Cinematic AI Video taiyar hai.`,
          sceneBreakdown: resData.sceneBreakdown || [
            { time: "0:00 - 0:04", title: "Scene 1: Opening", description: `Opening sequence for ${effectivePrompt}`, image: `https://image.pollinations.ai/prompt/${encodeURIComponent(effectivePrompt + ' opening 4k cinematic photorealistic')}` },
            { time: "0:04 - 0:08", title: "Scene 2: Core Motion", description: `Dynamic key action sequence for ${effectivePrompt}`, image: `https://image.pollinations.ai/prompt/${encodeURIComponent(effectivePrompt + ' action 4k cinematic photorealistic')}` },
            { time: "0:08 - 0:12", title: "Scene 3: Dramatic Climax", description: `Dramatic high point for ${effectivePrompt}`, image: `https://image.pollinations.ai/prompt/${encodeURIComponent(effectivePrompt + ' climax 4k cinematic photorealistic')}` },
            { time: "0:12 - 0:15", title: "Scene 4: Finale", description: `Cinematic conclusion for ${effectivePrompt}`, image: `https://image.pollinations.ai/prompt/${encodeURIComponent(effectivePrompt + ' ending 4k cinematic photorealistic')}` }
          ],
          enhancedPrompt: resData.enhancedPrompt || `Cinematic masterpiece of ${effectivePrompt}`
        };

        selectCreation(newCreation);
        saveToGallery(newCreation);
        setPlayerEngine(resData.videoUrl ? 'video-stream' : 'canvas-motion');
        setIsPlaying(true);
        setActiveTab('studio');
      } else {
        setGenerationError('Failed to generate video preview.');
      }
    } catch (fallbackErr: any) {
      clearInterval(progressTimer);
      console.error("Fallback error:", fallbackErr);
      setIsGenerating(false);
      setGenerationError('Error generating video preview.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && mode !== 'image-to-video' && mode !== 'moving-image') {
      setGenerationError('Please enter a prompt or upload an image to generate video.');
      return;
    }

    if (pollTimerRef.current) clearInterval(pollTimerRef.current);

    setIsGenerating(true);
    setGenerationError(null);
    setVideoProgress(15);

    // 1. TEXT-TO-IMAGE MODE (Image generation model)
    if (mode === 'text-to-image') {
      setVideoStatusMessage(lang === 'hi' ? 'Google Gemini AI image generate kar raha hai...' : 'Generating image with Google Gemini AI...');

      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt || 'Cinematic masterpiece painting',
            aspectRatio: selectedAspectRatio,
            mood,
            style
          })
        });

        const data = await res.json();
        setIsGenerating(false);

        if (data.success && data.result) {
          const imgUrl = data.result.imageUrl || data.result.suggestedImageUrl;
          const newCreation: CreationItem = {
            id: createUniqueId('gen-img'),
            title: data.result.title || prompt.slice(0, 35) || 'AI Image Creation',
            prompt: prompt,
            mode: 'text-to-image',
            mood,
            aspectRatio: selectedAspectRatio,
            duration: '0s',
            style,
            mediaUrl: imgUrl,
            thumbnailUrl: imgUrl,
            createdAt: new Date().toLocaleString(),
            hindiSummary: `Aapke prompt "${prompt}" ke anusar HD AI Image taiyar hai.`,
            enhancedPrompt: data.result.enhancedPrompt
          };

          selectCreation(newCreation);
          saveToGallery(newCreation);
          setActiveTab('studio');
        } else {
          setGenerationError(data.error || 'Failed to generate image.');
        }
      } catch (err: any) {
        console.error(err);
        setIsGenerating(false);
        setGenerationError('Failed to generate image. Please try again.');
      }
      return;
    }

    // 2. LONG-FORM VIDEO (1 Min to 5 Min) -> Multi-Scene AI Director & Motion Film Engine
    if (selectedDuration >= 60) {
      await handleGenerateFallback(selectedDuration);
      return;
    }

    // 3. REAL MP4 VIDEO CLIP (5s - 15s) VIA GEMINI OMNI FLASH OR REPLICATE
    const isGeminiEngine = selectedModel === 'gemini-omni-1.2-flash';
    const engineLabel = isGeminiEngine ? 'Gemini Omni Flash' : selectedModel;
    setVideoStatusMessage(
      isGeminiEngine
        ? (lang === 'hi' ? 'Google Gemini Omni Flash se real MP4 video ban raha hai...' : 'Generating real MP4 video via Google Gemini Omni Flash...')
        : `Submitting request to Replicate API (${selectedModel})...`
    );

    try {
      const imagePayload =
        (mode === 'image-to-video' || mode === 'moving-image') && uploadedImage && uploadedImage !== 'sample'
          ? uploadedImage
          : undefined;

      const res = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim() || 'A gentle giant elephant playing playfully with a little boy in a sunny meadow, cinematic 4k',
          duration: selectedDuration,
          aspect_ratio: selectedAspectRatio,
          resolution: selectedResolution,
          generate_audio: generateAudio,
          model: selectedModel,
          image: imagePayload,
          userToken: replicateToken || undefined
        })
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        const isBilling =
          res.status === 402 ||
          data.isBillingError ||
          (data.error && (data.error.includes('402') || data.error.includes('Credit') || data.error.includes('billing') || data.error.includes('Billing')));
        setIsGenerating(false);
        setGenerationError(
          data.error ||
            (isBilling
              ? 'Paid API / Billing Required: Please enable Google Cloud billing for your Gemini API key in Settings > Secrets, or recharge Replicate credits.'
              : 'Failed to start real MP4 video generation.')
        );
        showToast(isBilling ? 'Billing / Paid API key required for real MP4 video.' : 'Video generation failed.', 'error');
        return;
      }

      const activeProvider = data.provider || (isGeminiEngine ? 'gemini' : 'replicate');

      // Immediate result case
      if (data.status === 'succeeded' && data.outputUrl) {
        setVideoProgress(100);
        setIsGenerating(false);

        const newCreation: CreationItem = {
          id: createUniqueId('gen-mp4'),
          title: prompt.slice(0, 35) || 'AI Real MP4 Video',
          prompt: prompt || 'AI Real MP4 Video',
          mode: mode,
          mood: mood,
          aspectRatio: selectedAspectRatio,
          duration: `${selectedDuration}s`,
          style: style,
          mediaUrl: data.outputUrl,
          thumbnailUrl: imagePayload || '/images/studio_elephant_meadow.jpg',
          createdAt: new Date().toLocaleString(),
          hindiSummary: `${engineLabel} dwara tayar real MP4 video.`,
          enhancedPrompt: `Real MP4 AI video generation (${engineLabel}) for: ${prompt}`
        };

        selectCreation(newCreation);
        saveToGallery(newCreation);
        setPlayerEngine('video-stream');
        setIsPlaying(true);
        setActiveTab('studio');
        setGenerationError(null);
        showToast('Real MP4 video generated!', 'success');
        return;
      }

      // Asynchronous polling case (Gemini Interactions or Replicate)
      if (data.predictionId) {
        const predId = data.predictionId;
        let currentProg = 18;
        let pollAttempts = 0;
        setVideoProgress(currentProg);

        pollTimerRef.current = setInterval(async () => {
          pollAttempts += 1;
          if (pollAttempts > 100) {
            if (pollTimerRef.current) clearInterval(pollTimerRef.current);
            setIsGenerating(false);
            setGenerationError('Video rendering timed out. Please try a shorter duration or check your API billing status.');
            return;
          }
          try {
            currentProg = Math.min(currentProg + 3, 94);
            setVideoProgress(currentProg);

            if (currentProg < 38) {
              setVideoStatusMessage(`1/3: Initializing ${engineLabel} renderer...`);
            } else if (currentProg < 72) {
              setVideoStatusMessage(`2/3: Rendering real ${selectedDuration}s MP4 video frames (${selectedAspectRatio})...`);
            } else {
              setVideoStatusMessage(`3/3: Finalizing MP4 stream & audio track...`);
            }

            const statusRes = await fetch(
              `/api/video-status?provider=${encodeURIComponent(activeProvider)}&id=${encodeURIComponent(predId)}&token=${encodeURIComponent(replicateToken || '')}`
            );
            const statusData = await statusRes.json();

            if (statusData.done) {
              if (pollTimerRef.current) clearInterval(pollTimerRef.current);

              if (statusData.status === 'succeeded' && statusData.outputUrl) {
                setVideoProgress(100);
                setIsGenerating(false);

                const newCreation: CreationItem = {
                  id: createUniqueId('gen-mp4'),
                  title: prompt.slice(0, 35) || 'AI Real MP4 Video',
                  prompt: prompt || 'AI Real MP4 Video',
                  mode: mode,
                  mood: mood,
                  aspectRatio: selectedAspectRatio,
                  duration: `${selectedDuration}s`,
                  style: style,
                  mediaUrl: statusData.outputUrl,
                  thumbnailUrl: imagePayload || '/images/studio_elephant_meadow.jpg',
                  createdAt: new Date().toLocaleString(),
                  hindiSummary: `${engineLabel} dwara tayar High-Definition Real MP4 Video file.`,
                  enhancedPrompt: `Real MP4 AI video generation (${engineLabel}) for: ${prompt}`
                };

                selectCreation(newCreation);
                saveToGallery(newCreation);
                setPlayerEngine('video-stream');
                setIsPlaying(true);
                setActiveTab('studio');
                setGenerationError(null);
                showToast('Real MP4 video ready!', 'success');
              } else {
                setIsGenerating(false);
                setGenerationError(statusData.error || `${engineLabel} video generation failed.`);
              }
            }
          } catch (pollErr: any) {
            console.error("Polling error:", pollErr);
          }
        }, 3000);
      } else {
        setIsGenerating(false);
        setGenerationError('Video generation response missing job ID.');
      }
    } catch (err: any) {
      console.error("Video generation error:", err);
      setIsGenerating(false);
      setGenerationError(err?.message || 'Video generation error. Please check your API billing / settings.');
    }
  };

  const samplePrompts = [
    { title: "Elephant & Boy in Jungle", prompt: "A young boy walking peacefully alongside a gentle giant elephant through a lush tropical rainforest river at sunrise, cinematic 4k." },
    { title: "Supercar Highway Run", prompt: "A sleek sports car accelerating along an open coastal highway at sunset with cinematic speed blur and drone camera." },
    { title: "Cyberpunk City Rain", prompt: "Futuristic spaceship flying through neon-lit futuristic city with rain and holographic billboards in 4K." },
    { title: "Majestic Lion in Savanna", prompt: "A majestic male lion walking slowly across the golden African savanna during sunset, cinematic camera movement." },
    { title: "Cosmic Galaxy Voyage", prompt: "Stunning cinematic journey through colorful cosmic nebulae, swirling galaxies, and glowing stardust particles." },
    { title: "Tropical Waterfall Lagoon", prompt: "A towering lush waterfall cascading into a turquoise emerald lagoon surrounded by misty cliffs and morning sunbeams." }
  ];

  // Vibrant dual-theme (Light + Dark) colorful studio palettes
  const themeConfig = {
    immersive: {
      bg: 'bg-gradient-to-br from-rose-50/75 via-slate-50 to-amber-50/80 dark:from-[#090A0F] dark:via-[#120D1B] dark:to-[#140D0B]',
      sidebar: 'bg-white/90 dark:bg-[#0D0F17]/95 border-slate-200/90 dark:border-white/[0.09]',
      header: 'bg-white/85 dark:bg-[#090A0F]/85 border-slate-200/90 dark:border-white/[0.09]',
      card: 'bg-white/95 dark:bg-[#121420]/95 border-slate-200/90 dark:border-white/[0.09] shadow-sm dark:shadow-none',
      subCard: 'bg-slate-50/90 dark:bg-[#0B0D14] border-slate-200 dark:border-white/[0.09]',
      accent: 'from-amber-500 via-orange-500 to-rose-500',
      accentText: 'text-orange-600 dark:text-amber-400',
      accentBg: 'bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 border-orange-400/60 dark:border-amber-500/45 text-orange-900 dark:text-amber-200',
      buttonBg: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white hover:brightness-110 font-semibold shadow-md shadow-orange-500/20',
      glow: 'shadow-lg shadow-orange-500/15',
      name: 'Sunset Aurora'
    },
    gold: {
      bg: 'bg-gradient-to-br from-violet-50/80 via-slate-50 to-amber-50/80 dark:from-[#0A0812] dark:via-[#140D1E] dark:to-[#130E09]',
      sidebar: 'bg-white/90 dark:bg-[#110D1B]/95 border-violet-200/80 dark:border-fuchsia-500/20',
      header: 'bg-white/85 dark:bg-[#0A0812]/85 border-violet-200/80 dark:border-fuchsia-500/20',
      card: 'bg-white/95 dark:bg-[#161124]/95 border-violet-200/80 dark:border-fuchsia-500/20 shadow-sm dark:shadow-none',
      subCard: 'bg-violet-50/50 dark:bg-[#0E0B17] border-violet-200/80 dark:border-fuchsia-500/15',
      accent: 'from-violet-600 via-fuchsia-500 to-amber-400',
      accentText: 'text-violet-600 dark:text-fuchsia-300',
      accentBg: 'bg-gradient-to-r from-violet-500/15 via-fuchsia-500/15 to-amber-500/15 border-violet-400/60 dark:border-fuchsia-400/45 text-violet-900 dark:text-fuchsia-200',
      buttonBg: 'bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 text-white hover:brightness-110 font-semibold shadow-md shadow-fuchsia-500/20',
      glow: 'shadow-lg shadow-fuchsia-500/15',
      name: 'Royal Violet'
    },
    cyberpunk: {
      bg: 'bg-gradient-to-br from-sky-50/80 via-slate-50 to-emerald-50/80 dark:from-[#070B12] dark:via-[#0B1322] dark:to-[#081518]',
      sidebar: 'bg-white/90 dark:bg-[#0C111E]/95 border-sky-200/80 dark:border-sky-500/20',
      header: 'bg-white/85 dark:bg-[#070B12]/85 border-sky-200/80 dark:border-sky-500/20',
      card: 'bg-white/95 dark:bg-[#101829]/95 border-sky-200/80 dark:border-sky-500/20 shadow-sm dark:shadow-none',
      subCard: 'bg-sky-50/50 dark:bg-[#090E1A] border-sky-200/80 dark:border-sky-500/15',
      accent: 'from-cyan-500 via-blue-500 to-emerald-500',
      accentText: 'text-sky-600 dark:text-sky-400',
      accentBg: 'bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-emerald-500/15 border-sky-400/60 dark:border-sky-500/45 text-sky-900 dark:text-sky-200',
      buttonBg: 'bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 text-white hover:brightness-110 font-semibold shadow-md shadow-cyan-500/20',
      glow: 'shadow-lg shadow-cyan-500/15',
      name: 'Oceanic Aurora'
    }
  };

  const currentTheme = themeConfig[theme];

  const navWorkspaceItems: { id: NavTab; label: string; hiLabel: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'create', label: 'Create Studio', hiLabel: 'वीडियो बनाएं', icon: Wand2 },
    { id: 'studio', label: 'Player & Editor', hiLabel: 'प्लेयर और एडिटर', icon: Film },
    { id: 'gallery', label: 'My Gallery', hiLabel: 'मेरी गैलरी', icon: FolderOpen, badge: String(gallery.length) }
  ];

  const navBusinessItems: { id: NavTab; label: string; hiLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'pricing', label: 'Plans & Pricing', hiLabel: 'प्लान्स और रेट', icon: Crown },
    { id: 'admin', label: 'Admin Console', hiLabel: 'एडमिन पैनल', icon: BarChart3 }
  ];

  const pageTitleMap: Record<NavTab, string> = {
    create: 'Create Studio',
    studio: 'Player & Editor',
    gallery: 'My Gallery',
    pricing: 'Plans & Pricing',
    admin: 'Admin Console',
    legal: 'Privacy & Terms',
    contact: 'Help & Support'
  };

  return (
    <div className={`flex h-screen w-full ${currentTheme.bg} text-slate-900 dark:text-zinc-100 font-sans overflow-hidden transition-colors duration-300`}>
      {/* Desktop Labeled Sidebar */}
      <aside className={`hidden lg:flex w-60 flex-col border-r ${currentTheme.sidebar} backdrop-blur-md shrink-0 z-20`}>
        <div
          onClick={() => setActiveTab('create')}
          className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.06] flex items-center gap-3 cursor-pointer"
        >
          <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${currentTheme.accent} flex items-center justify-center text-white shadow-sm shrink-0`}>
            <Film className="w-4 h-4 stroke-[2.4]" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-base text-slate-900 dark:text-white tracking-tight leading-tight">OmniCine</div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400">AI Video Studio</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              {lang === 'hi' ? 'स्टूडियो' : 'Workspace'}
            </div>
            {navWorkspaceItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? `${currentTheme.accentBg} border`
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? currentTheme.accentText : 'text-slate-400 dark:text-zinc-500'}`} />
                    <span>{lang === 'hi' ? item.hiLabel : item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="text-[11px] tabular-nums font-mono px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-white/[0.08] text-slate-700 dark:text-zinc-300">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              {lang === 'hi' ? 'अकाउंट और रेट्स' : 'Plans & Business'}
            </div>
            {navBusinessItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? `${currentTheme.accentBg} border`
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? currentTheme.accentText : 'text-slate-400 dark:text-zinc-500'}`} />
                  <span>{lang === 'hi' ? item.hiLabel : item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Sidebar Footer: Support, Legal, Mode & Theme */}
        <div className="p-3 border-t border-slate-200/80 dark:border-white/[0.06] space-y-2.5">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('contact')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'contact' ? 'bg-slate-200/80 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" /> Support
            </button>
            <button
              onClick={() => setActiveTab('legal')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === 'legal' ? 'bg-slate-200/80 dark:bg-white/10 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Terms
            </button>
          </div>

          <button
            type="button"
            onClick={toggleColorMode}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/[0.08] text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              {colorMode === 'dark' ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              <span>{colorMode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-white/10 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10">
              Switch
            </span>
          </button>

          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-black/30 border border-slate-200 dark:border-white/[0.06]">
            <span className="text-[11px] text-slate-600 dark:text-zinc-400 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" /> Color Theme
            </span>
            <div className="flex items-center gap-1.5">
              {(['immersive', 'gold', 'cyberpunk'] as ThemeType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  title={themeConfig[t].name}
                  className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                    t === 'immersive'
                      ? 'bg-gradient-to-tr from-amber-500 to-rose-500'
                      : t === 'gold'
                      ? 'bg-gradient-to-tr from-violet-600 to-amber-400'
                      : 'bg-gradient-to-tr from-cyan-500 to-emerald-500'
                  } ${theme === t ? 'border-slate-900 dark:border-white scale-115 ring-2 ring-offset-1 ring-slate-400/50 dark:ring-white/30' : 'border-slate-300 dark:border-white/25 opacity-70 hover:opacity-100'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/75 backdrop-blur-sm z-40 lg:hidden flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-64 h-full ${currentTheme.sidebar} border-r p-4 flex flex-col justify-between`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.08]">
                  <span className="font-display font-bold text-base text-slate-900 dark:text-white">OmniCine Studio</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  {[...navWorkspaceItems, ...navBusinessItems, { id: 'contact' as NavTab, label: 'Help & Support', hiLabel: 'सपोर्ट', icon: PhoneCall }, { id: 'legal' as NavTab, label: 'Privacy & Terms', hiLabel: 'नियम व शर्तें', icon: ShieldCheck }].map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          isActive ? `${currentTheme.accentBg} border` : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{lang === 'hi' ? item.hiLabel : item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={toggleColorMode}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    {colorMode === 'dark' ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                    {colorMode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </span>
                  <span className="text-[10px] opacity-75">Tap to Switch</span>
                </button>
                <div className="text-xs text-slate-500 dark:text-zinc-500">OmniCine AI Video Studio</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Container */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Clean Single-Line Top Bar */}
        <header className={`flex items-center justify-between px-4 sm:px-6 py-3.5 border-b ${currentTheme.header} backdrop-blur-md shrink-0`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm whitespace-nowrap">
              <span className="text-slate-500 dark:text-zinc-400 hidden sm:inline">OmniCine</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-600 hidden sm:inline" />
              <h1 className="font-display font-semibold text-slate-900 dark:text-white text-base tracking-tight">
                {pageTitleMap[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {userPlan !== 'ultra_2999' && (
              <button
                onClick={() => setActiveTab('pricing')}
                className={`px-3.5 py-1.5 rounded-lg text-xs ${currentTheme.buttonBg} transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0`}
              >
                <Crown className="w-3.5 h-3.5" /> Upgrade
              </button>
            )}

            <button
              onClick={toggleColorMode}
              title={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`px-2.5 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                colorMode === 'light'
                  ? 'bg-amber-50 border-amber-300/70 text-amber-800 hover:bg-amber-100'
                  : 'bg-indigo-500/15 border-indigo-400/35 text-indigo-200 hover:bg-indigo-500/25'
              }`}
              aria-label={colorMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {colorMode === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
              <span className="text-xs font-medium hidden sm:inline">
                {colorMode === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <button
              onClick={() => {
                setTempTokenInput(replicateToken);
                setShowTokenModal(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.09] bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-700 dark:text-zinc-200 text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              title="API Settings"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
              <span className="hidden md:inline">API Settings</span>
            </button>

            <div className="flex bg-slate-100 dark:bg-white/[0.04] p-0.5 rounded-lg border border-slate-200 dark:border-white/[0.08] shrink-0">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${lang === 'en' ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-xs dark:shadow-none' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${lang === 'hi' ? 'bg-white dark:bg-white/15 text-slate-900 dark:text-white shadow-xs dark:shadow-none' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'}`}
              >
                हिंदी
              </button>
            </div>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          
          {/* TAB 1: CREATE STUDIO */}
          {activeTab === 'create' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Crisp Studio Intro */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200/80 dark:border-white/[0.07] pb-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {lang === 'hi' ? 'AI वीडियो और मूवी स्टूडियो' : 'Create Cinematic AI Videos'}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                    {lang === 'hi'
                      ? 'हिंदी या English में अपना आइडिया लिखें — 3 सेकंड की क्लिप से लेकर 5 मिनट तक की पूरी स्टोरी वीडियो और सीन टाइमलाइन तुरंत बनाएं।'
                      : 'Write any idea in Hindi or English to produce 3-second clips or 1 to 5 minute multi-scene films.'}
                  </p>
                </div>
                <div className={`text-xs font-medium tabular-nums font-mono shrink-0 ${currentTheme.accentText}`}>
                  {selectedDuration >= 60 ? `${selectedDuration / 60} Min Multi-Scene Film` : `${selectedDuration}s Quick Clip`} • {selectedAspectRatio}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column (7 cols): Mode, Prompt, Upload & Ideas */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Creation Mode Tabs (Colorful Per-Mode Icon Accents) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { id: 'text-to-video', label: 'Text to Video', icon: Video, desc: 'Prompt to Film', badgeColor: 'bg-blue-500/15 text-blue-600 dark:text-blue-300', activeRing: 'border-blue-500/50 bg-blue-500/10 dark:bg-blue-500/15' },
                      { id: 'image-to-video', label: 'Image to Video', icon: Layers, desc: 'Animate Photo', badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300', activeRing: 'border-emerald-500/50 bg-emerald-500/10 dark:bg-emerald-500/15' },
                      { id: 'text-to-image', label: 'AI Image', icon: ImageIcon, desc: 'Studio Still', badgeColor: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300', activeRing: 'border-fuchsia-500/50 bg-fuchsia-500/10 dark:bg-fuchsia-500/15' },
                      { id: 'moving-image', label: 'Moving Image AI', icon: Sparkles, desc: '3D Motion & Depth', badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-300', activeRing: 'border-amber-500/50 bg-amber-500/10 dark:bg-amber-500/15' }
                    ].map((m) => {
                      const Icon = m.icon;
                      const isActive = mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMode(m.id as any)}
                          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isActive
                              ? m.activeRing
                              : `${currentTheme.card} text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-zinc-200`
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${m.badgeColor}`}>
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white truncate">{m.label}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">{m.desc}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Prompt Composer Card */}
                  <div className="bg-white/95 dark:bg-[#101524]/95 border-2 border-blue-400/80 dark:border-blue-500/50 shadow-md shadow-blue-500/10 rounded-2xl p-5 sm:p-6 space-y-5">
                    <div className="flex justify-between items-center flex-wrap gap-2">
                      <label htmlFor="video-prompt-input" className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-400/30 flex items-center justify-center shrink-0">
                          <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </span>
                        <span>
                          {mode === 'moving-image'
                            ? (lang === 'hi' ? 'Moving Image Motion लिखें (Camera & Depth)' : 'Moving Image Motion Direction')
                            : (lang === 'hi' ? 'यहाँ अपना वीडियो प्रॉम्प्ट लिखें (Hindi / English)' : 'Write Your Video Prompt Here')}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={handleEnhancePrompt}
                        disabled={isEnhancing || !prompt.trim()}
                        className="text-xs text-blue-700 dark:text-blue-200 bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 px-3 py-1.5 rounded-lg border border-blue-200 dark:border-blue-400/35 flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer font-semibold"
                      >
                        {isEnhancing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-300" />}
                        Enhance Prompt
                      </button>
                    </div>

                    {/* Generation Progress Banner */}
                    {isGenerating && (
                      <div className={`${currentTheme.subCard} border border-amber-400/50 dark:border-amber-500/30 rounded-xl p-4 space-y-2.5`}>
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-zinc-200">
                          <span className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-orange-500 dark:text-amber-400" />
                            {videoStatusMessage || 'Generating your video...'}
                          </span>
                          <span className="font-mono tabular-nums text-orange-600 dark:text-amber-300">{videoProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-white/[0.08] rounded-full h-2 overflow-hidden">
                          <div
                            className={`bg-gradient-to-r ${currentTheme.accent} h-full transition-all duration-500 rounded-full`}
                            style={{ width: `${videoProgress}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          {selectedDuration >= 60
                            ? `Multi-Scene AI Director is preparing your ${selectedDuration / 60}-minute storyboard and scenes.`
                            : 'Rendering high-definition video frames...'}
                        </p>
                      </div>
                    )}

                    {/* Generation Error Alert */}
                    {generationError && (
                      <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/40 rounded-xl p-4 text-xs text-rose-900 dark:text-rose-100 space-y-3">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-semibold text-rose-950 dark:text-rose-100 mb-0.5">
                              {generationError.includes('402') || generationError.includes('Credit') ? 'Paid API / Billing Required' : 'Generation Notice'}
                            </p>
                            <p className="text-[11px] text-rose-800 dark:text-rose-200/85 leading-relaxed">{generationError}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-200 dark:border-rose-500/25">
                          {(generationError.includes('402') || generationError.includes('Credit') || generationError.includes('billing')) && (
                            <a
                              href="https://replicate.com/account/billing"
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-500/20 hover:bg-emerald-200 dark:hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/35 rounded-lg font-medium text-[11px] transition-colors cursor-pointer"
                            >
                              Top Up Replicate Credits
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setTempTokenInput(replicateToken);
                              setShowTokenModal(true);
                            }}
                            className="px-3 py-1.5 bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/15 text-slate-900 dark:text-zinc-100 rounded-lg font-medium text-[11px] transition-colors cursor-pointer"
                          >
                            Update API Key
                          </button>
                          <button
                            type="button"
                            onClick={() => handleGenerateFallback()}
                            className={`px-3 py-1.5 ${currentTheme.buttonBg} rounded-lg text-[11px] transition-colors cursor-pointer`}
                          >
                            Run Multi-Scene Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => setGenerationError(null)}
                            className="px-3 py-1.5 text-rose-700 dark:text-zinc-300 hover:text-rose-950 dark:hover:text-white text-[11px] cursor-pointer ml-auto"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleGenerate} className="space-y-4">
                      <div className="relative">
                        <textarea
                          id="video-prompt-input"
                          rows={4}
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          className="w-full min-h-[132px] bg-white dark:bg-[#080C17] border-2 border-blue-500/80 dark:border-blue-400/70 hover:border-blue-600 dark:hover:border-blue-400 focus:border-blue-600 dark:focus:border-blue-300 focus:ring-4 focus:ring-blue-500/20 rounded-xl p-4 outline-none resize-y text-sm sm:text-base font-medium leading-relaxed placeholder:text-slate-500 dark:placeholder:text-zinc-400 text-slate-900 dark:text-white shadow-sm transition-all"
                          placeholder={
                            mode === 'moving-image'
                              ? (lang === 'hi' ? 'फ़ोटो में कैसा मोशन चाहिए लिखें: जैसे धीमा कैमरा ज़ूम, पानी का बहाव, बादल चलते हुए...' : 'Describe motion for your photo: smooth camera push-in, flowing water, drifting clouds...')
                              : (lang === 'hi' ? 'जैसे: सुबह के समय हरे जंगल में एक बड़ा हाथी और छोटा बच्चा नदी के किनारे खेल रहे हैं, 4K सिनेमैटिक वीडियो...' : 'Describe your video idea in detail (e.g., A gentle giant elephant and young boy walking beside a sunlit jungle river in 4K)...')
                          }
                        />
                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-zinc-300">
                          <span className="flex items-center gap-1.5 font-medium">
                            <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                            {lang === 'hi' ? 'Hindi, Hinglish और English में प्रॉम्प्ट लिख सकते हैं' : 'Supports Hindi, Hinglish & English'}
                          </span>
                          <div className="flex items-center gap-3">
                            {prompt.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setPrompt('')}
                                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                            <span className="font-mono tabular-nums text-slate-500 dark:text-zinc-400">{prompt.length} chars</span>
                          </div>
                        </div>
                      </div>

                      {/* Real Image Upload for Image-to-Video & Moving Image AI */}
                      {(mode === 'image-to-video' || mode === 'moving-image') && (
                        <div className={`${currentTheme.subCard} border border-dashed border-slate-300 dark:border-white/20 rounded-xl p-4`}>
                          <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            className="hidden"
                          />
                          {uploadedImage ? (
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={uploadedImage === 'sample' ? '/images/studio_elephant_meadow.jpg' : uploadedImage}
                                  alt="Uploaded reference"
                                  referrerPolicy="no-referrer"
                                  className="w-14 h-14 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">{uploadedFileName || 'Reference Photo Ready'}</span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                                    Ready for {mode === 'moving-image' ? '3D Moving Image AI' : 'Image-to-Video animation'}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => imageInputRef.current?.click()}
                                  className="px-2.5 py-1.5 bg-slate-200/80 dark:bg-white/[0.06] hover:bg-slate-300/80 dark:hover:bg-white/[0.12] rounded-lg text-xs text-slate-800 dark:text-zinc-200 cursor-pointer"
                                >
                                  Replace
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { setUploadedImage(null); setUploadedFileName(''); }}
                                  className="px-2.5 py-1.5 bg-rose-100 dark:bg-rose-500/15 hover:bg-rose-200 dark:hover:bg-rose-500/25 rounded-lg text-xs text-rose-700 dark:text-rose-300 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-1">
                              <div
                                onClick={() => imageInputRef.current?.click()}
                                className="flex items-center gap-3 cursor-pointer flex-1"
                              >
                                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-white/[0.06] border border-amber-200 dark:border-white/[0.08] flex items-center justify-center text-orange-500 dark:text-amber-400 shrink-0">
                                  <Upload className="w-5 h-5" />
                                </div>
                                <div>
                                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                                    {mode === 'moving-image' ? 'Upload Photo for Moving Image AI' : 'Upload Reference Photo'}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">PNG, JPG, WebP up to 25 MB</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => imageInputRef.current?.click()}
                                  className="px-3 py-1.5 bg-slate-900 dark:bg-white/10 hover:bg-slate-800 dark:hover:bg-white/15 rounded-lg text-xs font-medium text-white cursor-pointer"
                                >
                                  Choose File
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUploadedImage('/images/studio_elephant_meadow.jpg');
                                    setUploadedFileName('studio_sample_photo.jpg');
                                  }}
                                  className="px-3 py-1.5 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.09] border border-slate-200 dark:border-white/[0.08] rounded-lg text-xs text-slate-700 dark:text-zinc-300 cursor-pointer"
                                >
                                  Use Sample
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Motion Presets for Moving Image */}
                      {mode === 'moving-image' && (
                        <div className="space-y-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                            1-Click Camera Motion Presets
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { name: '3D Camera Orbit', motion: 'Smooth 3D camera orbit with cinematic depth and slow motion focus' },
                              { name: 'Slow Zoom-In', motion: 'Dramatic slow push-in zoom with foreground motion blur' },
                              { name: 'Parallax Depth', motion: 'Hyper-realistic parallax 3D layers movement with atmospheric lighting' },
                              { name: 'Fluid Water & Rain', motion: 'Cinematic liquid motion, flowing water reflection and rain drops' },
                              { name: 'Wind & Particles', motion: 'Gentle wind blowing through foliage with warm ambient sunlight' }
                            ].map((mp, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setPrompt((prev) => prev ? `${prev}, ${mp.motion}` : mp.motion)}
                                className="text-xs bg-slate-100 dark:bg-white/[0.04] hover:bg-orange-50 dark:hover:bg-amber-500/15 border border-slate-200 dark:border-white/[0.08] hover:border-orange-300 dark:hover:border-amber-500/40 px-3 py-1.5 rounded-lg text-slate-700 dark:text-zinc-200 font-medium transition-colors cursor-pointer"
                              >
                                + {mp.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Mood & Visual Style */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 block mb-1.5">Mood / Tone</label>
                          <select
                            value={mood}
                            onChange={(e) => setMood(e.target.value)}
                            className={`w-full ${currentTheme.subCard} border rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-orange-500/50 cursor-pointer`}
                          >
                            <option value="Cinematic Epic" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Cinematic Epic</option>
                            <option value="Action Adrenaline" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Action Adrenaline</option>
                            <option value="Calm Nature" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Calm & Peaceful</option>
                            <option value="Emotional Story" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Emotional Storytelling</option>
                            <option value="Sci-Fi Future" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Sci-Fi & Futuristic</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 block mb-1.5">Visual Style</label>
                          <select
                            value={style}
                            onChange={(e) => setStyle(e.target.value)}
                            className={`w-full ${currentTheme.subCard} border rounded-xl px-3 py-2.5 text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-orange-500/50 cursor-pointer`}
                          >
                            <option value="Ultra Realistic 4K" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Ultra Realistic 4K</option>
                            <option value="Cinema Film Look" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">35mm Cinema Film</option>
                            <option value="3D Animation" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">3D Pixar / Unreal Style</option>
                            <option value="Anime Studio" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Anime Feature Film</option>
                            <option value="Documentary" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Nature Documentary</option>
                          </select>
                        </div>
                      </div>

                      {/* Quick Sample Ideas */}
                      <div className="pt-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-2">
                          Quick Sample Ideas
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {samplePrompts.map((sp, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setPrompt(sp.prompt)}
                              className="text-xs bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200/80 dark:hover:bg-white/[0.09] border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 rounded-lg text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Plus className={`w-3 h-3 ${currentTheme.accentText}`} />
                              <span>{sp.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs text-slate-500 dark:text-zinc-400">
                          Includes scene timeline, multi-scene motion, and HD export.
                        </span>
                        <button
                          type="submit"
                          disabled={isGenerating || (!prompt.trim() && mode !== 'image-to-video' && mode !== 'moving-image')}
                          className={`px-6 py-3 ${currentTheme.buttonBg} rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer text-sm shrink-0`}
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Creating Video...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              {lang === 'hi' ? 'वीडियो बनाएं' : 'Generate Video'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Right Column (5 cols): Production Settings */}
                <div className="lg:col-span-5 space-y-5">
                  <div className={`${currentTheme.card} border rounded-2xl p-5 sm:p-6 space-y-5`}>
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.07] pb-3">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <Sliders className={`w-4 h-4 ${currentTheme.accentText}`} /> Production Settings
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                        {selectedDuration >= 60 ? `${selectedDuration / 60}m` : `${selectedDuration}s`} • {selectedResolution}
                      </span>
                    </div>

                    {/* Duration / Timer Selector (1–5 Min Films + 3s–15s Short Clips) */}
                    <div className="space-y-2.5 rounded-xl border border-pink-300/75 dark:border-pink-400/30 bg-pink-50/25 dark:bg-pink-500/[0.03] p-3.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
                          Video Duration
                        </label>
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">1–5 Min Supported</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { sec: 60, label: '1 Minute', scenes: '8 Scenes' },
                          { sec: 120, label: '2 Minutes', scenes: '12 Scenes' },
                          { sec: 180, label: '3 Minutes', scenes: '15 Scenes' },
                          { sec: 300, label: '5 Minutes', scenes: '20 Scenes' }
                        ].map((item) => {
                          const active = selectedDuration === item.sec;
                          return (
                            <button
                              key={item.sec}
                              type="button"
                              onClick={() => setSelectedDuration(item.sec)}
                              className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                                active
                                  ? currentTheme.accentBg
                                  : `${currentTheme.subCard} border-pink-200/80 dark:border-pink-400/25 text-slate-700 dark:text-zinc-300 hover:border-pink-400/70 dark:hover:border-pink-400/50`
                              }`}
                            >
                              <span className="text-xs font-semibold block text-slate-900 dark:text-white">{item.label}</span>
                              <span className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums">{item.scenes} • Full Story</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                          <span>Real MP4 Video Clips (Direct MP4)</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Eco 3s–15s</span>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5">
                          {[3, 5, 8, 10, 15].map((sec) => {
                            const active = selectedDuration === sec;
                            return (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => setSelectedDuration(sec)}
                                className={`py-2 px-1.5 rounded-xl border text-center transition-colors cursor-pointer text-[11px] font-medium tabular-nums ${
                                  active
                                    ? currentTheme.accentBg
                                    : `${currentTheme.subCard} border-pink-200/80 dark:border-pink-400/25 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:border-pink-400/70 dark:hover:border-pink-400/50`
                                }`}
                              >
                                {sec === 3 ? '3s Eco' : `${sec}s`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Aspect Ratio & Resolution */}
                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-white/[0.07]">
                      <div>
                        <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 block mb-2">Aspect Ratio</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {['16:9', '9:16', '1:1'].map((ar) => (
                            <button
                              key={ar}
                              type="button"
                              onClick={() => setSelectedAspectRatio(ar)}
                              className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer tabular-nums ${
                                selectedAspectRatio === ar
                                  ? currentTheme.accentBg
                                  : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white`
                              }`}
                            >
                              {ar}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 flex items-center justify-between mb-2">
                          <span>Resolution</span>
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-normal">Eco = Min Cost</span>
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: '360p', label: '360p Eco' },
                            { id: '720p', label: '720p' },
                            { id: '1080p', label: '1080p' }
                          ].map((res) => (
                            <button
                              key={res.id}
                              type="button"
                              onClick={() => setSelectedResolution(res.id)}
                              className={`py-2 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer tabular-nums ${
                                selectedResolution === res.id
                                  ? currentTheme.accentBg
                                  : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white`
                              }`}
                            >
                              {res.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* AI Engine Selector */}
                    <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07] space-y-2">
                      <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 block">Real MP4 Engine (For 3s–15s Clips)</label>
                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedModel('gemini-omni-1.2-flash')}
                          className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer flex items-center justify-between ${
                            selectedModel === 'gemini-omni-1.2-flash' ? currentTheme.accentBg : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400`
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">Gemini Omni Flash (Google Cloud)</div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Lowest Cost Real MP4 • 360p Eco / 720p</div>
                          </div>
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                            Lowest Cost
                          </span>
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedModel('google/veo-3.1-fast')}
                            className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                              selectedModel === 'google/veo-3.1-fast' ? currentTheme.accentBg : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400`
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">Veo 3.1 Fast</div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Replicate • 5s–8s</div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedModel('kwaivgi/kling-v3-video')}
                            className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                              selectedModel === 'kwaivgi/kling-v3-video' ? currentTheme.accentBg : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400`
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-900 dark:text-white">Kling v3 Video</div>
                            <div className="text-[11px] text-slate-500 dark:text-zinc-400">Replicate • 5s–8s</div>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Video Audio Toggle + Export Quality */}
                    <div className="pt-3 border-t border-slate-200 dark:border-white/[0.07] space-y-3">
                      <button
                        type="button"
                        onClick={() => setGenerateAudio(!generateAudio)}
                        className={`w-full p-3 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                          generateAudio ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/35' : `${currentTheme.subCard}`
                        }`}
                      >
                        <div className="text-left">
                          <span className="text-xs font-semibold flex items-center gap-1.5 text-slate-900 dark:text-white">
                            <Volume2 className={`w-4 h-4 ${generateAudio ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500'}`} />
                            Video Audio & Sound
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">Natural ambient sound & audio track for MP4</span>
                        </div>
                        <div className={`w-9 h-5 rounded-full transition-colors p-0.5 flex items-center ${generateAudio ? 'bg-emerald-500 justify-end' : 'bg-slate-300 dark:bg-zinc-700 justify-start'}`}>
                          <div className="w-4 h-4 rounded-full bg-white" />
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 dark:text-zinc-400">Master Export Quality</span>
                        <div className="flex gap-1.5">
                          {['4K Ultra HD', '1080p Full HD'].map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setResolution(q)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${
                                resolution === q ? currentTheme.accentBg : `${currentTheme.subCard} text-slate-600 dark:text-zinc-400`
                              }`}
                            >
                              {q === '4K Ultra HD' ? '4K' : '1080p'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: STUDIO PLAYER & EDITOR */}
          {activeTab === 'studio' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {currentCreation ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Player Column */}
                  <div className="lg:col-span-8 space-y-4">
                    {/* Top Player Bar */}
                    <div className={`${currentTheme.card} border rounded-xl p-2.5 flex items-center justify-between flex-wrap gap-3`}>
                      <div className="flex items-center gap-1 bg-slate-100 dark:bg-black/40 p-1 rounded-lg border border-slate-200 dark:border-white/[0.06]">
                        <button
                          onClick={() => {
                            setPlayerEngine('canvas-motion');
                            setVideoDuration(parseDurationToSeconds(currentCreation.duration));
                            currentTimeRef.current = 0;
                            setCurrentTime(0);
                          }}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                            playerEngine === 'canvas-motion'
                              ? currentTheme.buttonBg
                              : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" /> 60 FPS Motion Canvas
                        </button>
                        {isMp4Media(currentCreation.mediaUrl) && (
                          <button
                            onClick={() => setPlayerEngine('video-stream')}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                              playerEngine === 'video-stream'
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold shadow-sm'
                                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            <Film className="w-3.5 h-3.5" /> MP4 Stream
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Active Cinema Screen (Always dark cinema canvas) */}
                    <div className="bg-black rounded-2xl overflow-hidden border border-slate-300 dark:border-white/[0.08] shadow-lg relative group aspect-video flex items-center justify-center select-none">
                      {currentCreation.mode === 'text-to-image' ? (
                        <div className="w-full h-full relative flex items-center justify-center p-2 bg-[#090A0F]">
                          <img
                            src={currentCreation.mediaUrl}
                            alt={currentCreation.title}
                            referrerPolicy="no-referrer"
                            onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/studio_elephant_meadow.jpg'; }}
                            className="max-h-full max-w-full object-contain rounded-xl"
                          />
                        </div>
                      ) : (playerEngine === 'canvas-motion' || !isMp4Media(currentCreation.mediaUrl)) ? (
                        <div className="w-full h-full relative cursor-pointer" onClick={togglePlay}>
                          <canvas
                            ref={canvasRef}
                            width={1280}
                            height={720}
                            className="w-full h-full object-contain"
                          />

                          {!isPlaying && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50 transition-all">
                              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr ${currentTheme.accent} flex items-center justify-center pl-1 shadow-xl transition-transform group-hover:scale-105`}>
                                <Play className="w-8 h-8 text-white fill-white" />
                              </div>
                              <span className="mt-3 px-4 py-1.5 rounded-lg bg-black/80 border border-white/15 text-zinc-100 text-xs font-medium">
                                {lang === 'hi' ? 'वीडियो चलाएं (60 FPS)' : 'Click to Play Video'}
                              </span>
                            </div>
                          )}

                          <div className="absolute top-3 left-3 z-10 pointer-events-none">
                            <span className="px-2.5 py-1 bg-black/75 rounded-md text-[11px] font-mono tabular-nums border border-pink-400/45 text-zinc-200">
                              {currentCreation.aspectRatio} • {formatTime(currentTime)} / {formatTime(videoDuration)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full relative cursor-pointer" onClick={togglePlay}>
                          <video
                            ref={videoRef}
                            key={currentCreation.mediaUrl}
                            src={currentCreation.mediaUrl}
                            loop={isLooping}
                            muted={isMuted}
                            playsInline
                            onError={() => setPlayerEngine('canvas-motion')}
                            onTimeUpdate={handleTimeUpdate}
                            onLoadedMetadata={handleLoadedMetadata}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            className="w-full h-full object-cover"
                          >
                            Your browser does not support the video tag.
                          </video>

                          {!isPlaying && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/45 transition-all">
                              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr ${currentTheme.accent} flex items-center justify-center pl-1 shadow-xl transition-transform group-hover:scale-105`}>
                                <Play className="w-8 h-8 text-white fill-white" />
                              </div>
                              <span className="mt-3 px-4 py-1.5 rounded-lg bg-black/80 border border-white/15 text-zinc-100 text-xs font-medium">
                                Play MP4 Stream
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Transport Controls */}
                    <div className={`${currentTheme.card} border border-pink-300/60 dark:border-pink-400/30 rounded-xl p-4 space-y-3`}>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-md border border-pink-300/70 dark:border-pink-400/30 bg-pink-50/50 dark:bg-pink-500/[0.06] min-w-[50px] text-center">
                          {formatTime(currentTime)}
                        </span>
                        <input
                          type="range"
                          min="0"
                          max={videoDuration || 15}
                          step="0.1"
                          value={currentTime}
                          onChange={handleSeek}
                          className="w-full h-1.5 bg-slate-200 dark:bg-white/15 rounded-lg appearance-none cursor-pointer accent-pink-500"
                        />
                        <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-zinc-300 px-2 py-0.5 rounded-md border border-pink-300/70 dark:border-pink-400/30 bg-pink-50/50 dark:bg-pink-500/[0.06] min-w-[50px] text-center">
                          {formatTime(videoDuration || 15)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={togglePlay}
                            className={`px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isPlaying
                                ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/35 font-semibold'
                                : currentTheme.buttonBg
                            }`}
                          >
                            {isPlaying ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Play</>}
                          </button>

                          <button
                            onClick={() => {
                              currentTimeRef.current = 0;
                              setCurrentTime(0);
                              if (videoRef.current && playerEngine === 'video-stream') {
                                videoRef.current.currentTime = 0;
                                videoRef.current.play().then(() => setIsPlaying(true));
                              } else {
                                setIsPlaying(true);
                              }
                            }}
                            title="Replay from start"
                            className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setIsMuted(!isMuted)}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                          >
                            {isMuted ? <VolumeX className="w-4 h-4 text-rose-500 dark:text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                            <span className="text-xs hidden sm:inline">{isMuted ? 'Unmute' : 'Mute'}</span>
                          </button>

                          <button
                            onClick={() => setIsLooping(!isLooping)}
                            className={`p-2 rounded-lg border cursor-pointer ${isLooping ? currentTheme.accentBg : 'bg-slate-100 dark:bg-white/[0.05] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400'}`}
                            title="Loop video"
                          >
                            <Repeat className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-slate-100 dark:bg-black/40 rounded-lg border border-slate-200 dark:border-white/[0.08] p-0.5 text-xs">
                            {[1, 1.25, 1.5, 2].map((spd) => (
                              <button
                                key={spd}
                                onClick={() => changeSpeed(spd)}
                                className={`px-2 py-1 rounded-md tabular-nums cursor-pointer ${playbackSpeed === spd ? currentTheme.buttonBg : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'}`}
                              >
                                {spd}x
                              </button>
                            ))}
                          </div>

                          <button
                            onClick={toggleFullscreen}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 cursor-pointer"
                            title="Fullscreen"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Music & Export Bar */}
                    <div className={`${currentTheme.card} border rounded-xl p-4 flex items-center justify-between flex-wrap gap-3`}>
                      <div className="flex items-center gap-2 bg-slate-100 dark:bg-black/35 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08]">
                        <Music className={`w-3.5 h-3.5 ${currentTheme.accentText}`} />
                        <select
                          value={bgMusic}
                          onChange={(e) => setBgMusic(e.target.value as any)}
                          className="bg-transparent text-xs text-slate-800 dark:text-zinc-100 outline-none cursor-pointer"
                        >
                          <option value="cinematic" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Cinematic Score</option>
                          <option value="cyberpunk" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Synthwave Pulse</option>
                          <option value="lofi" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Ambient Chill</option>
                        </select>
                        <button
                          onClick={toggleBgMusic}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${isBgMusicPlaying ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-slate-200 dark:hover:bg-white/20 border border-slate-200 dark:border-transparent'}`}
                        >
                          {isBgMusicPlaying ? 'Stop Music' : 'Play Music'}
                        </button>
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        {currentCreation.mode === 'text-to-image' ? (
                          <button
                            onClick={() => {
                              const a = document.createElement('a');
                              a.href = currentCreation.mediaUrl;
                              a.download = `${(currentCreation.title || 'ai_image').replace(/[^a-zA-Z0-9]/g, '_')}.png`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                            }}
                            className={`px-4 py-2 ${currentTheme.buttonBg} rounded-lg text-xs flex items-center gap-1.5 cursor-pointer`}
                          >
                            <Download className="w-3.5 h-3.5" /> Download Image (.png)
                          </button>
                        ) : (
                          <>
                            {isMp4Media(currentCreation.mediaUrl) && (
                              <button
                                onClick={() => {
                                  const a = document.createElement('a');
                                  a.href = currentCreation.mediaUrl;
                                  a.download = `${(currentCreation.title || 'omnicine_video').replace(/[^a-zA-Z0-9]/g, '_')}.mp4`;
                                  document.body.appendChild(a);
                                  a.click();
                                  document.body.removeChild(a);
                                }}
                                className={`px-3.5 py-2 ${currentTheme.buttonBg} rounded-lg text-xs flex items-center gap-1.5 cursor-pointer`}
                              >
                                <Download className="w-3.5 h-3.5" /> Download MP4
                              </button>
                            )}
                            <button
                              onClick={() => {
                                const scriptLines = [
                                  `Title: ${currentCreation.title}`,
                                  `Duration: ${currentCreation.duration}`,
                                  `Prompt: ${currentCreation.prompt}`,
                                  `Summary: ${currentCreation.hindiSummary || ''}`,
                                  '',
                                  '--- SCENE TIMELINE ---',
                                  ...(currentCreation.sceneBreakdown || []).map((s, i) => `${i + 1}. [${s.time}] ${s.title || ''}\n   ${s.description}`)
                                ].join('\n');
                                const blob = new Blob([scriptLines], { type: 'text/plain;charset=utf-8' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${(currentCreation.title || 'omnicine_script').replace(/[^a-zA-Z0-9]/g, '_')}_script.txt`;
                                document.body.appendChild(a);
                                a.click();
                                document.body.removeChild(a);
                                URL.revokeObjectURL(url);
                              }}
                              className="px-3 py-2 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" /> Script (.txt)
                            </button>
                            <button
                              onClick={handleExportRealVideo}
                              disabled={isExportingVideo}
                              className="px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-70 shadow-sm"
                            >
                              {isExportingVideo ? (
                                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Exporting <span className="tabular-nums">{exportProgress}%</span></>
                              ) : (
                                <><Film className="w-3.5 h-3.5" /> Export Video (.webm)</>
                              )}
                            </button>
                            {isExportingVideo && (
                              <button
                                onClick={handleCancelExport}
                                className="px-3 py-2 bg-rose-100 dark:bg-rose-500/20 hover:bg-rose-200 dark:hover:bg-rose-500/30 border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 rounded-lg text-xs font-medium cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Scene Breakdown Column */}
                  <div className="lg:col-span-4">
                    <div className={`${currentTheme.card} rounded-2xl border p-5 space-y-4`}>
                      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] pb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 flex items-center gap-2">
                          <FileText className={`w-4 h-4 ${currentTheme.accentText}`} /> Storyboard & Script
                        </h3>
                      </div>

                      {currentCreation.hindiSummary && (
                        <div className={`${currentTheme.subCard} border rounded-xl p-3 text-xs text-slate-700 dark:text-zinc-200`}>
                          <span className={`font-semibold block mb-1 ${currentTheme.accentText}`}>Summary</span>
                          {currentCreation.hindiSummary}
                        </div>
                      )}

                      <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 block">
                          Scenes ({currentCreation.sceneBreakdown?.length || 0} • Click to Jump)
                        </span>
                        {currentCreation.sceneBreakdown && currentCreation.sceneBreakdown.map((s, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              const dur = videoDuration || 15;
                              const targetTime = (idx / (currentCreation.sceneBreakdown?.length || 1)) * dur;
                              currentTimeRef.current = targetTime;
                              setCurrentTime(targetTime);
                              activeSceneIdxRef.current = idx;
                              setActiveSceneIndex(idx);
                            }}
                            className={`border rounded-xl p-3 space-y-1 cursor-pointer transition-colors ${
                              activeSceneIndex === idx
                                ? currentTheme.accentBg
                                : `${currentTheme.subCard} hover:border-slate-300 dark:hover:border-white/20`
                            }`}
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-zinc-300">
                                {s.time}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                                {activeSceneIndex === idx ? 'Playing' : `Scene ${idx + 1}`}
                              </span>
                            </div>
                            <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                              {(s as any).title || `Scene ${idx + 1}`}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-zinc-300/80 leading-relaxed">
                              {s.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`text-center py-20 ${currentTheme.card} border rounded-2xl p-8`}>
                  <Film className="w-10 h-10 text-slate-400 dark:text-zinc-500 mx-auto mb-3" />
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">No Video Selected</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 mb-4">Create your video in Create Studio or open one from My Gallery.</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className={`px-5 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer`}
                  >
                    Open Create Studio
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GALLERY */}
          {activeTab === 'gallery' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FolderOpen className={`w-5 h-5 ${currentTheme.accentText}`} />
                    My Creations ({gallery.length})
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">All generated AI films, moving images, and visual stills.</p>
                </div>
                <button
                  onClick={() => setActiveTab('create')}
                  className={`px-4 py-2 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer flex items-center gap-1.5`}
                >
                  <Plus className="w-3.5 h-3.5" /> New Creation
                </button>
              </div>

              {gallery.length === 0 ? (
                <div className={`text-center py-20 ${currentTheme.card} border rounded-2xl p-8`}>
                  <FolderOpen className="w-10 h-10 text-slate-400 dark:text-zinc-500 mx-auto mb-3" />
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">Your gallery is empty</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 mb-4">Generate your first cinematic video or AI image to see it here.</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className={`px-5 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer`}
                  >
                    Create First Video
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {gallery.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        selectCreation(item);
                        setActiveTab('studio');
                      }}
                      className={`${currentTheme.card} border rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-white/25 transition-all cursor-pointer group flex flex-col justify-between`}
                    >
                      <div className="relative aspect-video bg-black overflow-hidden">
                        <img
                          src={item.mode === 'text-to-image' ? item.mediaUrl : (item.thumbnailUrl || '/images/studio_elephant_meadow.jpg')}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/images/studio_elephant_meadow.jpg'; }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute bottom-2.5 left-2.5 bg-black/75 px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums text-zinc-100 border border-white/10">
                          {item.duration} • {item.aspectRatio}
                        </div>
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className={`w-11 h-11 rounded-full ${currentTheme.buttonBg} flex items-center justify-center pl-0.5`}>
                            <Play className="w-4 h-4 fill-current" />
                          </div>
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                            <span className={`${currentTheme.accentText} font-semibold capitalize`}>{item.mode.replace(/-/g, ' ')}</span>
                            <span className="tabular-nums">{item.createdAt}</span>
                          </div>
                          <h4 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">{item.title}</h4>
                          <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 mt-1">{item.prompt}</p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between">
                          <span className="text-[11px] text-slate-500 dark:text-zinc-400">{item.mood}</span>
                          <button
                            onClick={(e) => deleteGalleryItem(item.id, e)}
                            className="p-1.5 text-slate-400 dark:text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PRICING & SUBSCRIPTION */}
          {activeTab === 'pricing' && (
            <div className="max-w-6xl mx-auto space-y-10 pb-8">
              <div className="text-center max-w-2xl mx-auto space-y-2.5">
                <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${currentTheme.accentText}`}>
                  Transparent Studio Pricing
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Flexible Plans for Every Creator
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400">
                  Choose a monthly subscription, credit pack, or single video pass. Every paid tier includes 4K export, priority rendering, and full commercial rights.
                </p>
              </div>

              {/* MONTHLY SUBSCRIPTIONS */}
              {plans.filter(p => p.category === 'subscription').length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] pb-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                      <Crown className={`w-4 h-4 ${currentTheme.accentText}`} />
                      Monthly Creator Subscriptions
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-zinc-500">Cancel anytime</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                    {plans.filter(p => p.category === 'subscription').map(p => {
                      const isFeatured = p.highlightColor === 'amber' || p.highlightColor === 'yellow' || p.highlightColor === 'fuchsia';
                      return (
                        <div
                          key={p.id}
                          className={`${currentTheme.card} border ${
                            p.highlightColor === 'amber' || p.highlightColor === 'yellow'
                              ? 'border-amber-400/70 dark:border-amber-500/45 ring-1 ring-amber-400/25 dark:ring-amber-500/15'
                              : p.highlightColor === 'fuchsia'
                              ? 'border-fuchsia-400/60 dark:border-fuchsia-400/40 ring-1 ring-fuchsia-400/20 dark:ring-fuchsia-400/15'
                              : p.highlightColor === 'emerald'
                              ? 'border-emerald-400/50 dark:border-emerald-500/35'
                              : 'border-slate-200 dark:border-white/[0.08]'
                          } rounded-2xl p-6 flex flex-col justify-between relative transition-all`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-4">
                              <div>
                                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">{p.name}</h4>
                                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{p.tagline}</p>
                              </div>
                              {p.badge && (
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider shrink-0 border ${
                                    p.highlightColor === 'amber' || p.highlightColor === 'yellow'
                                      ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                                      : p.highlightColor === 'fuchsia'
                                      ? 'bg-fuchsia-100 dark:bg-fuchsia-500/15 text-fuchsia-800 dark:text-fuchsia-300 border-fuchsia-300 dark:border-fuchsia-500/30'
                                      : p.highlightColor === 'emerald'
                                      ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                                      : 'bg-slate-100 dark:bg-white/[0.07] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1]'
                                  }`}
                                >
                                  {p.badge}
                                </span>
                              )}
                            </div>

                            <div className="flex items-baseline gap-1.5 mb-2">
                              <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{p.price}</span>
                              <span className="text-xs text-slate-500 dark:text-zinc-400">{p.period}</span>
                            </div>

                            <p className={`text-xs font-medium mb-5 flex items-center gap-1.5 ${currentTheme.accentText}`}>
                              <Clock className="w-3.5 h-3.5 shrink-0" />
                              <span>{p.videoOutputText}</span>
                            </p>

                            <ul className="space-y-2.5 text-xs text-slate-700 dark:text-zinc-300 mb-6">
                              {p.features.map((feat, fidx) => (
                                <li key={fidx} className="flex items-start gap-2">
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedPlanToBuy({ name: p.name, price: `${p.price}${p.period}`, type: p.type });
                              setShowCheckoutModal(true);
                            }}
                            className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isFeatured
                                ? currentTheme.buttonBg
                                : 'bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-900 dark:text-white border border-slate-200 dark:border-white/[0.1]'
                            }`}
                          >
                            Subscribe {p.price}{p.period}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CREDIT PACKS */}
              {plans.filter(p => p.category === 'credit_pack').length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] pb-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                      <Zap className={`w-4 h-4 ${currentTheme.accentText}`} />
                      Pay-As-You-Go Credit Packs
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-zinc-500">Credits never expire</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {plans.filter(p => p.category === 'credit_pack').map(p => (
                      <div key={p.id} className={`${currentTheme.card} border border-indigo-200/70 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between`}>
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div>
                              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">{p.name}</h4>
                              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">{p.tagline}</p>
                            </div>
                            {p.badge && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 shrink-0">
                                {p.badge}
                              </span>
                            )}
                          </div>

                          <div className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums mb-1.5">{p.price}</div>
                          <p className={`text-xs font-medium mb-4 flex items-center gap-1.5 ${currentTheme.accentText}`}>
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{p.videoOutputText}</span>
                          </p>

                          <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 mb-6">
                            {p.features.map((f, fidx) => (
                              <li key={fidx} className="flex items-center gap-2">
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedPlanToBuy({ name: p.name, price: p.price, type: p.type });
                            setShowCheckoutModal(true);
                          }}
                          className="w-full py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Buy Pack — {p.price}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SINGLE PASSES */}
              {plans.filter(p => p.category === 'single_pass').length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07] pb-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                      <Film className={`w-4 h-4 ${currentTheme.accentText}`} />
                      Single Video Passes & Enhancements
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-zinc-500">One-time purchase</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {plans.filter(p => p.category === 'single_pass').map(p => (
                      <div key={p.id} className={`${currentTheme.card} border border-teal-200/70 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between`}>
                        <div>
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">{p.name}</h4>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 mb-3">{p.tagline}</p>

                          <div className="flex items-baseline gap-1.5 mb-1.5">
                            <span className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{p.price}</span>
                            <span className="text-xs text-slate-500 dark:text-zinc-400">{p.period}</span>
                          </div>
                          <p className={`text-xs font-medium mb-4 flex items-center gap-1.5 ${currentTheme.accentText}`}>
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>{p.videoOutputText}</span>
                          </p>

                          <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300 mb-6">
                            {p.features.map((f, fidx) => (
                              <li key={fidx} className="flex items-center gap-2">
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedPlanToBuy({ name: p.name, price: `${p.price}${p.period}`, type: p.type });
                            setShowCheckoutModal(true);
                          }}
                          className="w-full py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          Buy Pass — {p.price}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STUDIO CTA BANNER */}
              <div className={`${currentTheme.card} border border-fuchsia-200/80 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4`}>
                <div className="space-y-1">
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">High-Speed AI Video Rendering</h4>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                    Generate 1 to 5 minute multi-scene videos or 3s–15s cinema clips with automated storyboards and audio. Need custom agency volume? Reach out via Support.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('create')}
                  className={`px-5 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs shrink-0 transition-all cursor-pointer whitespace-nowrap`}
                >
                  Create Video Now
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: ADMIN PANEL (PRIVATE BUSINESS CONTROLS & PROFIT ANALYTICS) */}
          {activeTab === 'admin' && (
            <div className="max-w-7xl mx-auto space-y-6 pb-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200/80 dark:border-white/[0.07] pb-5">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
                    <BarChart3 className={`w-6 h-6 ${currentTheme.accentText}`} />
                    Admin Console & Unit Economics
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                    Private business dashboard for 80%–90% profit rate cards, low-cost Eco compute, and customer credits.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setShowTokenModal(true)}
                    className="px-3.5 py-2 bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Key className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
                    API Settings
                  </button>
                </div>
              </div>

              {/* Executive Financial KPI Row (Colorful Semantic Accents) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`${currentTheme.card} border border-blue-200/80 dark:border-blue-500/25 rounded-2xl p-5 space-y-1.5`}>
                  <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-300 uppercase tracking-wider">Monthly Gross Revenue</div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">₹42,50,000</div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">80%–90% margin pricing active</p>
                </div>

                <div className={`${currentTheme.card} border border-rose-200/80 dark:border-rose-500/25 rounded-2xl p-5 space-y-1.5`}>
                  <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-300 uppercase tracking-wider">API & Infra Cost (15% Avg)</div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">₹6,37,500</div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">Low-cost Eco & Flash compute</p>
                </div>

                <div className={`${currentTheme.card} border border-emerald-300/80 dark:border-emerald-500/35 rounded-2xl p-5 space-y-1.5`}>
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">Net Business Profit</div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹36,12,500</div>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">85.0% Avg Profit (80%–90%)</p>
                </div>

                <div className={`${currentTheme.card} border border-violet-200/80 dark:border-violet-500/25 rounded-2xl p-5 space-y-1.5`}>
                  <div className="text-[11px] font-semibold text-violet-600 dark:text-violet-300 uppercase tracking-wider">Active Paid Users</div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">1,482</div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 tabular-nums">45,920 videos rendered</p>
                </div>
              </div>

              {/* Admin Sub-Navigation */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-white/[0.03] p-1 rounded-xl border border-slate-200 dark:border-white/[0.08] w-fit">
                {[
                  { id: 'rates' as const, label: `Rate List (${plans.length})` },
                  { id: 'customers' as const, label: `Customers (${customers.length})` },
                  { id: 'analytics' as const, label: 'Margin Breakdown' },
                  { id: 'system' as const, label: 'API & Controls' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setAdminSubTab(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      adminSubTab === tab.id
                        ? currentTheme.buttonBg
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* SUB-TAB 1: RATE LIST & PLAN MANAGEMENT */}
              {adminSubTab === 'rates' && (
                <div className={`${currentTheme.card} border rounded-2xl p-6 space-y-4`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/[0.07] pb-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Rate List & 80%–90% Margin Unit Economics</h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">Edit plan rates or auto-calculate selling price for 80%, 85%, or 90% net margin.</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={handleResetPlans}
                        className="px-3.5 py-2 bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-zinc-200 font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Reset 80–90% Rates
                      </button>
                      <button
                        onClick={openNewPlanModal}
                        className={`px-4 py-2 ${currentTheme.buttonBg} text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer`}
                      >
                        <PlusCircle className="w-4 h-4" /> Add New Plan
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700 dark:text-zinc-300">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-500 uppercase text-[11px] font-semibold">
                          <th className="py-3 px-2.5">Plan Name</th>
                          <th className="py-3 px-2.5">Selling Price</th>
                          <th className="py-3 px-2.5">Est. Cost (10–20%)</th>
                          <th className="py-3 px-2.5">Net Profit</th>
                          <th className="py-3 px-2.5">Margin</th>
                          <th className="py-3 px-2.5">Video Capacity</th>
                          <th className="py-3 px-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                        {plans.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                            <td className="py-3.5 px-2.5">
                              <div className="font-semibold text-slate-900 dark:text-white">{p.name}</div>
                              <div className="text-[11px] text-slate-500 dark:text-zinc-500">{p.category.replace('_', ' ')} • {p.tagline}</div>
                            </td>
                            <td className="py-3.5 px-2.5 font-semibold text-slate-900 dark:text-white tabular-nums">
                              {p.price} <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-500">{p.period}</span>
                            </td>
                            <td className="py-3.5 px-2.5 text-rose-600 dark:text-rose-300 tabular-nums">{p.estCost}</td>
                            <td className="py-3.5 px-2.5 text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">{p.netProfit}</td>
                            <td className="py-3.5 px-2.5">
                              <span className="px-2 py-0.5 text-[11px] rounded-md bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-medium border border-emerald-300 dark:border-emerald-500/30 tabular-nums">
                                {p.profitMargin}
                              </span>
                            </td>
                            <td className="py-3.5 px-2.5 text-slate-600 dark:text-zinc-300 max-w-[220px]">{p.videoOutputText}</td>
                            <td className="py-3.5 px-2.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => openEditPlanModal(p)}
                                  className="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeletePlan(p.id)}
                                  className="px-2.5 py-1 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: CUSTOMER MANAGEMENT */}
              {adminSubTab === 'customers' && (
                <div className={`${currentTheme.card} border rounded-2xl p-6 space-y-4`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/[0.07] pb-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className={`w-4 h-4 ${currentTheme.accentText}`} />
                        Customer Directory
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">Search users, add video credits, or update account plans.</p>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={customerSearchQuery}
                          onChange={(e) => setCustomerSearchQuery(e.target.value)}
                          placeholder="Search name, email, phone..."
                          className="bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl pl-8 pr-7 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 outline-none focus:border-orange-500/50 w-56 sm:w-64"
                        />
                        {customerSearchQuery && (
                          <button
                            onClick={() => setCustomerSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            aria-label="Clear search"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <button
                        onClick={openNewCustomerModal}
                        className={`px-4 py-2 ${currentTheme.buttonBg} text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
                      >
                        <PlusCircle className="w-4 h-4" /> Add Customer
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const q = customerSearchQuery.trim().toLowerCase();
                    const filteredCustomers = q
                      ? customers.filter(
                          c =>
                            c.name.toLowerCase().includes(q) ||
                            c.email.toLowerCase().includes(q) ||
                            c.phone.toLowerCase().includes(q) ||
                            c.planName.toLowerCase().includes(q)
                        )
                      : customers;

                    if (filteredCustomers.length === 0) {
                      return (
                        <div className="text-center py-12 space-y-2">
                          <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">No matching customers found</p>
                          <p className="text-xs text-slate-500 dark:text-zinc-500">Try clearing the search query or add a new customer.</p>
                        </div>
                      );
                    }

                    return (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-700 dark:text-zinc-300">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-500 uppercase text-[11px] font-semibold">
                              <th className="py-3 px-2.5">Customer</th>
                              <th className="py-3 px-2.5">Active Plan</th>
                              <th className="py-3 px-2.5">Credits & Usage</th>
                              <th className="py-3 px-2.5">Status</th>
                              <th className="py-3 px-2.5">Joined</th>
                              <th className="py-3 px-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                            {filteredCustomers.map(c => (
                              <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                                <td className="py-3.5 px-2.5">
                                  <div className="font-semibold text-slate-900 dark:text-white">{c.name}</div>
                                  <div className="text-[11px] text-slate-500 dark:text-zinc-500">{c.email} • {c.phone}</div>
                                </td>
                                <td className="py-3.5 px-2.5 font-medium text-slate-800 dark:text-zinc-200">{c.planName}</td>
                                <td className="py-3.5 px-2.5 tabular-nums">
                                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{c.creditsRemaining} credits</span>
                                  <span className="text-slate-500 dark:text-zinc-500 ml-1.5">({c.totalVideosGenerated} rendered)</span>
                                </td>
                                <td className="py-3.5 px-2.5">
                                  <span
                                    className={`px-2 py-0.5 text-[11px] rounded-md font-medium border ${
                                      c.status === 'Active'
                                        ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                                        : c.status === 'VIP'
                                        ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                                        : 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'
                                    }`}
                                  >
                                    {c.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-2.5 text-slate-500 dark:text-zinc-500 text-xs">{c.joinedDate}</td>
                                <td className="py-3.5 px-2.5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => openAddCreditsModal(c)}
                                      className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-500/15 hover:bg-emerald-200 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                    >
                                      + Credits
                                    </button>
                                    <button
                                      onClick={() => handleToggleCustomerStatus(c.id)}
                                      className="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                    >
                                      {c.status === 'Active' ? 'Suspend' : 'Cycle Status'}
                                    </button>
                                    <button
                                      onClick={() => openEditCustomerModal(c)}
                                      className="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteCustomer(c.id)}
                                      className="px-2.5 py-1 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* SUB-TAB 3: MARGIN & CATEGORY BREAKDOWN */}
              {adminSubTab === 'analytics' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    {
                      title: 'Monthly Subscriptions',
                      count: plans.filter(p => p.category === 'subscription').length,
                      share: '68%',
                      revenue: '₹28,90,000',
                      profit: '₹24,85,400',
                      marginLabel: '86%',
                      borderClass: 'border-amber-200/80 dark:border-amber-500/30'
                    },
                    {
                      title: 'Credit Packs',
                      count: plans.filter(p => p.category === 'credit_pack').length,
                      share: '22%',
                      revenue: '₹9,35,000',
                      profit: '₹7,85,400',
                      marginLabel: '84%',
                      borderClass: 'border-indigo-200/80 dark:border-indigo-500/30'
                    },
                    {
                      title: 'Single Video Passes',
                      count: plans.filter(p => p.category === 'single_pass').length,
                      share: '10%',
                      revenue: '₹4,25,000',
                      profit: '₹3,41,700',
                      marginLabel: '80%–90%',
                      borderClass: 'border-emerald-200/80 dark:border-emerald-500/30'
                    }
                  ].map((item, idx) => (
                    <div key={idx} className={`${currentTheme.card} border ${item.borderClass} rounded-2xl p-6 space-y-4`}>
                      <div className="flex items-center justify-between">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">{item.title}</h4>
                        <span className="text-xs text-slate-500 dark:text-zinc-400 tabular-nums">{item.count} active SKUs</span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-zinc-400">Revenue Share</span>
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{item.share}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 dark:text-zinc-400">Gross Revenue</span>
                          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{item.revenue}</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200/80 dark:border-white/[0.07] pt-2">
                          <span className="text-slate-500 dark:text-zinc-400">Net Profit ({item.marginLabel})</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{item.profit}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SUB-TAB 4: API & SYSTEM CONTROLS */}
              {adminSubTab === 'system' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`${currentTheme.card} border rounded-2xl p-6 space-y-4`}>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex items-center gap-2">
                      <Key className={`w-4 h-4 ${currentTheme.accentText}`} />
                      Video Generation API Configuration
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      Server-side Gemini and Replicate keys handle rendering across all customer tiers. Override with a custom token when needed.
                    </p>
                    <div className={`${currentTheme.subCard} border rounded-xl p-4 space-y-3`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-zinc-400">Custom Token Override:</span>
                        {replicateToken ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Configured ({replicateToken.substring(0, 6)}...)
                          </span>
                        ) : (
                          <span className="text-slate-700 dark:text-zinc-300 font-medium">Default Server Key</span>
                        )}
                      </div>
                      <button
                        onClick={() => setShowTokenModal(true)}
                        className={`w-full py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs transition-all cursor-pointer`}
                      >
                        Update API Key Settings
                      </button>
                    </div>
                  </div>

                  <div className={`${currentTheme.card} border rounded-2xl p-6 space-y-4`}>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300">Platform Quick Actions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => showToast('Broadcast notification queued for 1,482 active subscribers.', 'info')}
                        className="p-3 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl text-left text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        Send Subscriber Broadcast
                      </button>
                      <button
                        onClick={() => showToast('Render queue cache cleared.', 'success')}
                        className="p-3 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl text-left text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        Clear Render Cache
                      </button>
                      <button
                        onClick={() => showToast('Razorpay and Stripe webhooks verified.', 'success')}
                        className="p-3 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl text-left text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        Verify Payment Gateways
                      </button>
                      <button
                        onClick={() => showToast(`Prepared CSV export for ${customers.length} customer records.`, 'success')}
                        className="p-3 bg-slate-100 dark:bg-white/[0.04] hover:bg-slate-200 dark:hover:bg-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl text-left text-xs font-medium text-slate-800 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        Export Customer CSV
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: PRIVACY POLICY & TERMS */}
          {activeTab === 'legal' && (
            <div className="max-w-4xl mx-auto space-y-6 pb-8 text-sm text-slate-700 dark:text-zinc-300">
              <div className="border-b border-slate-200/80 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                  <ShieldCheck className={`w-6 h-6 ${currentTheme.accentText}`} />
                  Privacy Policy & Terms of Service
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">Last updated: August 20, 2026</p>
              </div>

              <div className={`${currentTheme.card} border rounded-2xl p-6 sm:p-8 space-y-6`}>
                <section className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">1. Introduction & Acceptance</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Welcome to OmniCine AI Studio. By accessing or using our web studio and video generation services, you agree to these Terms of Service and Privacy Policy.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">2. Data Privacy & Security</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    All prompts, uploaded reference images, and generated scenes are processed securely over encrypted connections. We never sell personal data to third parties.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">3. Subscription & Refund Policy</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Subscriptions (Starter ₹1,499/mo, Pro 4K ₹3,999/mo, Agency VIP ₹8,999/mo) are billed monthly and can be cancelled anytime. Eligible refund requests are reviewed within 7 days of purchase.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">4. Commercial Usage Rights</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    All videos and artwork rendered under paid plans or single passes include full commercial rights for YouTube, social campaigns, films, and client deliverables.
                  </p>
                </section>
              </div>
            </div>
          )}

          {/* TAB 7: CONTACT US */}
          {activeTab === 'contact' && (
            <div className="max-w-3xl mx-auto space-y-6 pb-8">
              <div className="border-b border-slate-200/80 dark:border-white/[0.07] pb-4">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                  <PhoneCall className={`w-6 h-6 ${currentTheme.accentText}`} />
                  Support & Help Desk
                </h2>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">Need help with billing, API recharge, or custom agency plans? Send us a message.</p>
              </div>

              <div className={`${currentTheme.card} border rounded-2xl p-6 sm:p-8 space-y-6`}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    e.currentTarget.reset();
                    showToast('Message sent! Our support team will reply within 2 hours.', 'success');
                  }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 block mb-1.5">Your Name / आपका नाम</label>
                      <input
                        type="text"
                        required
                        className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-orange-500/50 outline-none"
                        placeholder="Raj Sahani"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 block mb-1.5">Email or Phone / मोबाइल नंबर</label>
                      <input
                        type="text"
                        required
                        className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-orange-500/50 outline-none"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-700 dark:text-zinc-300 block mb-1.5">Message / आपकी समस्या या सवाल</label>
                    <textarea
                      rows={4}
                      required
                      className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:border-orange-500/50 outline-none resize-none"
                      placeholder="Write your message here..."
                    />
                  </div>

                  <button type="submit" className={`w-full py-3 ${currentTheme.buttonBg} rounded-xl text-xs transition-all cursor-pointer`}>
                    Send Message to Support
                  </button>
                </form>

                <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-wrap justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span>Email: support@omnicine.ai</span>
                  <span>Helpline: +91 (800) OMNI-CINE</span>
                  <span>New Delhi / Mumbai, India</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* API SETTINGS MODAL */}
      <AnimatePresence>
        {showTokenModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl`}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/[0.08] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${currentTheme.accentBg} border`}>
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">API Settings</h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">Optional custom video engine token override</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowTokenModal(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Close API settings"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Server-side keys are preconfigured. Optionally enter a custom Replicate token (<code className="bg-slate-100 dark:bg-black/60 px-1.5 py-0.5 rounded text-slate-800 dark:text-zinc-200">r8_...</code>) for dedicated billing.
                </p>

                <div className="space-y-1.5">
                  <label className="font-medium text-slate-700 dark:text-zinc-300 block">Custom API Token</label>
                  <input
                    type="password"
                    value={tempTokenInput}
                    onChange={(e) => setTempTokenInput(e.target.value)}
                    placeholder="r8_********************************"
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-3 text-xs text-slate-900 dark:text-white font-mono outline-none focus:border-orange-500/50 transition-colors"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('replicate_api_token');
                      setReplicateToken('');
                      setTempTokenInput('');
                      setShowTokenModal(false);
                      showToast('Cleared custom token. Using default server configuration.', 'info');
                    }}
                    className="px-4 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-zinc-200 rounded-xl font-medium transition-colors text-xs flex-1 cursor-pointer"
                  >
                    Use Default
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = tempTokenInput.trim();
                      if (trimmed) {
                        localStorage.setItem('replicate_api_token', trimmed);
                        setReplicateToken(trimmed);
                        showToast('Custom API token saved.', 'success');
                      } else {
                        localStorage.removeItem('replicate_api_token');
                        setReplicateToken('');
                        showToast('Using default server API configuration.', 'info');
                      }
                      setShowTokenModal(false);
                    }}
                    className={`px-4 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs flex-1 transition-all cursor-pointer`}
                  >
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CHECKOUT / PAYMENT MODAL */}
      <AnimatePresence>
        {showCheckoutModal && selectedPlanToBuy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl`}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/[0.08] pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Secure Checkout</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{selectedPlanToBuy.name}</p>
                </div>
                <button
                  onClick={() => setShowCheckoutModal(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Close checkout"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className={`${currentTheme.subCard} border rounded-xl p-4 space-y-2 text-xs`}>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                    <span>Selected Plan</span>
                    <strong className="text-slate-900 dark:text-white font-semibold">{selectedPlanToBuy.name}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                    <span>Access</span>
                    <strong className="text-slate-700 dark:text-zinc-200 font-medium">Instant Activation</strong>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-white/[0.07] pt-2.5 font-semibold text-sm">
                    <span className="text-slate-900 dark:text-white">Total Payable</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-display tabular-nums">{selectedPlanToBuy.price}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-600 dark:text-zinc-400 block">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'upi' as const, label: 'UPI / QR' },
                      { id: 'card' as const, label: 'Card' },
                      { id: 'netbanking' as const, label: 'NetBanking' }
                    ].map(method => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setCheckoutMethod(method.id)}
                        className={`p-2.5 rounded-xl text-xs font-medium text-center border transition-colors cursor-pointer ${
                          checkoutMethod === method.id
                            ? currentTheme.accentBg
                            : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setUserPlan(selectedPlanToBuy.type);
                    setShowCheckoutModal(false);
                    showToast(`Activated ${selectedPlanToBuy.name}! Unlimited studio tools unlocked.`, 'success');
                  }}
                  className={`w-full py-3 ${currentTheme.buttonBg} rounded-xl text-xs transition-all cursor-pointer`}
                >
                  Pay {selectedPlanToBuy.price} & Activate
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GENERATION LOADING OVERLAY */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/55 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-md w-full text-center space-y-5 shadow-2xl`}>
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${currentTheme.accent} mx-auto flex items-center justify-center shadow-lg`}>
                <Loader2 className="w-7 h-7 text-white animate-spin" />
              </div>

              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Rendering Your Video</h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1">
                  {videoStatusMessage || 'Directing scenes, lighting, and smooth motion...'}
                </p>
              </div>

              {videoProgress > 0 && (
                <div className="space-y-1.5">
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${currentTheme.accent} transition-all duration-300`}
                      style={{ width: `${Math.min(100, Math.max(8, videoProgress))}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums">{videoProgress}% complete</div>
                </div>
              )}

              <div className={`${currentTheme.subCard} border rounded-xl p-4 space-y-2.5 text-left text-xs`}>
                <div className={`flex items-center gap-2.5 ${generationStep >= 1 ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-400 dark:text-zinc-500'}`}>
                  {generationStep > 1 ? <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" /> : <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
                  <span>1. Understanding Hindi / English prompt</span>
                </div>
                <div className={`flex items-center gap-2.5 ${generationStep >= 2 ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-400 dark:text-zinc-500'}`}>
                  {generationStep > 2 ? <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" /> : generationStep === 2 ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-white/20 shrink-0" />}
                  <span>2. Building storyboard & visual frames</span>
                </div>
                <div className={`flex items-center gap-2.5 ${generationStep >= 3 ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-400 dark:text-zinc-500'}`}>
                  {generationStep === 3 ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-white/20 shrink-0" />}
                  <span>3. Synthesizing motion & final render</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADMIN RATE LIST / PLAN ADD & EDIT MODAL */}
      <AnimatePresence>
        {showPlanModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto`}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/[0.08] pb-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {editingPlan ? `Edit Rate: ${editingPlan.name}` : 'Add New Plan (80%–90% Profit Target)'}
                </h3>
                <button
                  onClick={() => setShowPlanModal(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Plan Name</label>
                  <input
                    type="text"
                    value={planFormData.name}
                    onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none focus:border-orange-500/50"
                    placeholder="e.g. Creator Plus"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Category</label>
                  <select
                    value={planFormData.category}
                    onChange={(e) => setPlanFormData({ ...planFormData, category: e.target.value as 'subscription' | 'credit_pack' | 'single_pass' })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                  >
                    <option value="subscription" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Monthly Subscription</option>
                    <option value="credit_pack" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Credit Pack</option>
                    <option value="single_pass" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Single Pass</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Est. Server Cost (10–20%)</label>
                  <input
                    type="text"
                    value={planFormData.estCost}
                    onChange={(e) => setPlanFormData({ ...planFormData, estCost: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-rose-600 dark:text-rose-300 tabular-nums outline-none"
                    placeholder="~₹225"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Selling Price (INR)</label>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={planFormData.price}
                      onChange={(e) => setPlanFormData({ ...planFormData, price: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white font-semibold tabular-nums outline-none"
                      placeholder="₹1,499"
                    />
                    <div className="flex items-center gap-1">
                      {([80, 85, 90] as const).map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => applyTargetMargin(pct)}
                          className="flex-1 px-2 py-1 bg-emerald-100 dark:bg-emerald-500/15 hover:bg-emerald-200 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 rounded-lg font-medium text-[10px] cursor-pointer"
                          title={`Auto-calculate Price for ${pct}% Margin from Est. Cost`}
                        >
                          {pct}% Auto
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Net Profit</label>
                  <input
                    type="text"
                    value={planFormData.netProfit}
                    onChange={(e) => setPlanFormData({ ...planFormData, netProfit: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-emerald-600 dark:text-emerald-300 font-semibold tabular-nums outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Profit Margin</label>
                  <input
                    type="text"
                    value={planFormData.profitMargin}
                    onChange={(e) => setPlanFormData({ ...planFormData, profitMargin: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-emerald-600 dark:text-emerald-300 font-semibold tabular-nums outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Billing Period</label>
                  <input
                    type="text"
                    value={planFormData.period}
                    onChange={(e) => setPlanFormData({ ...planFormData, period: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                    placeholder="/ mo"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Badge</label>
                  <input
                    type="text"
                    value={planFormData.badge}
                    onChange={(e) => setPlanFormData({ ...planFormData, badge: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                    placeholder="Popular"
                  />
                </div>
              </div>

              <div className="text-xs space-y-3">
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Video Output / Duration Capacity</label>
                  <input
                    type="text"
                    value={planFormData.videoOutputText}
                    onChange={(e) => setPlanFormData({ ...planFormData, videoOutputText: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Tagline</label>
                  <input
                    type="text"
                    value={planFormData.tagline}
                    onChange={(e) => setPlanFormData({ ...planFormData, tagline: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Features (1 per line)</label>
                  <textarea
                    rows={3}
                    value={planFormData.featuresText}
                    onChange={(e) => setPlanFormData({ ...planFormData, featuresText: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePlan}
                  className={`flex-1 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer`}
                >
                  Save Plan Rate
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADMIN CUSTOMER ADD & EDIT MODAL */}
      <AnimatePresence>
        {showCustomerModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl`}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/[0.08] pb-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {editingCustomer ? `Edit Customer: ${editingCustomer.name}` : 'Add New Customer'}
                </h3>
                <button
                  onClick={() => setShowCustomerModal(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Full Name</label>
                  <input
                    type="text"
                    value={customerFormData.name}
                    onChange={(e) => setCustomerFormData({ ...customerFormData, name: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none focus:border-orange-500/50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Email</label>
                  <input
                    type="email"
                    value={customerFormData.email}
                    onChange={(e) => setCustomerFormData({ ...customerFormData, email: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none focus:border-orange-500/50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Phone</label>
                  <input
                    type="text"
                    value={customerFormData.phone}
                    onChange={(e) => setCustomerFormData({ ...customerFormData, phone: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none focus:border-orange-500/50"
                  />
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1">Active Plan</label>
                  <input
                    type="text"
                    value={customerFormData.planName}
                    onChange={(e) => setCustomerFormData({ ...customerFormData, planName: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-600 dark:text-zinc-400 block mb-1">Credits</label>
                    <input
                      type="number"
                      value={customerFormData.creditsRemaining}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, creditsRemaining: Number(e.target.value) })}
                      className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-emerald-600 dark:text-emerald-300 tabular-nums outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-slate-600 dark:text-zinc-400 block mb-1">Status</label>
                    <select
                      value={customerFormData.status}
                      onChange={(e) => setCustomerFormData({ ...customerFormData, status: e.target.value as 'Active' | 'Suspended' | 'VIP' })}
                      className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-slate-900 dark:text-white outline-none"
                    >
                      <option value="Active" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Active</option>
                      <option value="VIP" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">VIP</option>
                      <option value="Suspended" className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-white">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomerModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveCustomer}
                  className={`flex-1 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer`}
                >
                  Save Customer
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD CREDITS MODAL */}
      <AnimatePresence>
        {showAddCreditsModal && selectedCustomerForCredits && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl`}>
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/[0.08] pb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Add Video Credits</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{selectedCustomerForCredits.name}</p>
                </div>
                <button
                  onClick={() => setShowAddCreditsModal(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                  <span>Current Balance</span>
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{selectedCustomerForCredits.creditsRemaining} credits</span>
                </div>
                <div>
                  <label className="text-slate-600 dark:text-zinc-400 block mb-1.5">Credits to Add</label>
                  <input
                    type="number"
                    min={1}
                    value={creditsAmountToAdd}
                    onChange={(e) => setCreditsAmountToAdd(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.1] rounded-xl p-2.5 text-emerald-600 dark:text-emerald-300 font-semibold tabular-nums outline-none focus:border-orange-500/50"
                  />
                </div>
                <div className="flex gap-2">
                  {[25, 50, 100, 250].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCreditsAmountToAdd(preset)}
                      className={`flex-1 py-1.5 rounded-lg border text-xs font-medium tabular-nums cursor-pointer ${
                        creditsAmountToAdd === preset
                          ? currentTheme.accentBg
                          : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      +{preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddCreditsModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCreditsSubmit}
                  className={`flex-1 py-2.5 ${currentTheme.buttonBg} rounded-xl text-xs cursor-pointer`}
                >
                  Add Credits
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* IN-APP CONFIRMATION DIALOG */}
      <AnimatePresence>
        {confirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4"
          >
            <div className={`${currentTheme.card} border rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl`}>
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">{confirmDialog.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{confirmDialog.message}</p>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="flex-1 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] rounded-xl text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDialog.onConfirm}
                  className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 dark:hover:bg-rose-400 rounded-xl text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0D0F17]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/[0.08] px-2 py-1.5 flex items-center justify-around"
      >
        {[
          { id: 'create' as const, label: 'Create', icon: Wand2 },
          { id: 'studio' as const, label: 'Player', icon: Film },
          { id: 'gallery' as const, label: 'Gallery', icon: FolderOpen },
          { id: 'pricing' as const, label: 'Pricing', icon: Crown },
          { id: 'admin' as const, label: 'Admin', icon: BarChart3 }
        ].map(item => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                active ? currentTheme.accentText : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* IN-APP TOAST NOTIFICATION */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-[70] max-w-sm"
          >
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md text-xs font-medium ${
                toast.type === 'error'
                  ? 'bg-rose-50/95 dark:bg-rose-950/90 border-rose-300 dark:border-rose-500/40 text-rose-900 dark:text-rose-200'
                  : toast.type === 'info'
                  ? 'bg-white/95 dark:bg-zinc-900/95 border-slate-200 dark:border-white/15 text-slate-900 dark:text-zinc-100'
                  : 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span className="flex-1">{toast.message}</span>
              <button
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-slate-800 dark:text-white/50 dark:hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
