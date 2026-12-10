import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cake,
  Plus,
  Trash2,
  Printer,
  Save,
  RotateCcw,
  Sparkles,
  Upload,
  History,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Check,
} from 'lucide-react';
import './cakeReceipt.css';

export type CakeCurrency = 'USD' | 'UGX' | 'DZD' | 'EUR';
export type CakePricingMode = 'unit' | 'line';
export type CakeDocumentHeading = 'Invoice' | 'Receipt';

export interface CakeLineItem {
  id: string;
  qty: number;
  description: string;
  unitPrice: number;
  linePrice: number;
}

export interface CakeEnterpriseProfile {
  logoLine1: string;
  logoLine2: string;
  logoImageUrl: string;
  stampImageUrl: string;
  brandTitle: string;
  address: string;
  website: string;
  phone: string;
  email: string;
  thankYouText: string;
  gratitudeText: string;
}

export interface CakeReceiptRecord {
  id: string;
  enterpriseName?: string;
  subtotal?: number;
  savedName?: string;
  documentHeading: CakeDocumentHeading;
  receiptNumber: string;
  date: string;
  customerName: string;
  currency: CakeCurrency;
  pricingMode: CakePricingMode;
  items: CakeLineItem[];
  savedAt: string;
}

const PROFILE_STORAGE_KEY = 'gracas_cakes_profile_v1';
const RECEIPTS_STORAGE_KEY = 'gracas_cakes_receipts_v1';

const DEFAULT_PROFILE: CakeEnterpriseProfile = {
  logoLine1: "Graca's",
  logoLine2: 'Cakes',
  logoImageUrl: '',
  stampImageUrl: '',
  brandTitle: "GRACA'S\nCAKES",
  address: 'KAMPALA, UGANDA',
  website: 'www.gracascakes.com',
  phone: '+256 700 123 456',
  email: 'orders@gracascakes.com',
  thankYouText: 'thank you',
  gratitudeText: 'We are always grateful for your support!',
};

const QUICK_CAKE_PRESETS: Array<{ description: string; unitPrice: number }> = [
  { description: 'Banbury Cake', unitPrice: 15 },
  { description: 'Vanilla Birthday Cake', unitPrice: 45 },
  { description: 'Red Velvet Cake', unitPrice: 55 },
  { description: 'Chocolate Fudge Cake', unitPrice: 50 },
  { description: 'Apple Pie', unitPrice: 50 },
  { description: 'Special Pandesal', unitPrice: 4 },
  { description: 'Cinnamon Roll', unitPrice: 16.67 },
  { description: 'Heart Cupcakes (Box of 6)', unitPrice: 25 },
];

const createSampleItems = (): CakeLineItem[] => [
  { id: 'cake-1', qty: 10, description: 'Banbury Cake', unitPrice: 15, linePrice: 150 },
  { id: 'cake-2', qty: 1, description: 'Apple Pie', unitPrice: 50, linePrice: 50 },
  { id: 'cake-3', qty: 5, description: 'Special Pandesal', unitPrice: 4, linePrice: 20 },
  { id: 'cake-4', qty: 3, description: 'Cinnamon Roll', unitPrice: 16.67, linePrice: 50 },
];

const generateReceiptNumber = (): string => {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
};

const getTodayIsoDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatReceiptDate = (isoDate: string): string => {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatCakeMoney = (amount: number, currency: CakeCurrency): string => {
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.001;
  const formattedNumber = rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });

  switch (currency) {
    case 'USD':
      return `$${formattedNumber}`;
    case 'EUR':
      return `€${formattedNumber}`;
    case 'UGX':
      return `UGX ${Math.round(amount).toLocaleString('en-US')}`;
    case 'DZD':
      return `${formattedNumber} DA`;
    default:
      return `$${formattedNumber}`;
  }
};

const padTwo = (value: number): string => String(Math.max(0, Math.floor(value))).padStart(2, '0');

const TopRightWatercolorSplash: React.FC = () => (
  <svg
    viewBox="0 0 520 340"
    className="cake-splash-top-right"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="cakePinkWashA" cx="58%" cy="35%" r="58%">
        <stop offset="0%" stopColor="#f39ec0" stopOpacity="0.62" />
        <stop offset="55%" stopColor="#f8bfd5" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#fdebf2" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cakePinkWashB" cx="42%" cy="48%" r="52%">
        <stop offset="0%" stopColor="#f7aecb" stopOpacity="0.52" />
        <stop offset="65%" stopColor="#fbd5e4" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cakePinkWashC" cx="72%" cy="55%" r="48%">
        <stop offset="0%" stopColor="#ee8db3" stopOpacity="0.45" />
        <stop offset="60%" stopColor="#f9c6d9" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <filter id="cakeWatercolorBlur" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>

    <g filter="url(#cakeWatercolorBlur)">
      <path
        d="M110,10 C175,-12 295,-18 518,0 L520,255 C475,272 425,245 390,225 C340,198 308,215 262,192 C210,166 196,120 142,102 C95,86 78,42 110,10 Z"
        fill="url(#cakePinkWashA)"
      />
      <path
        d="M170,40 C245,8 360,22 470,48 C508,76 510,152 465,195 C418,240 342,202 288,180 C235,158 140,148 138,94 C137,68 148,50 170,40 Z"
        fill="url(#cakePinkWashB)"
      />
      <path
        d="M275,70 C340,42 465,58 510,128 C525,186 485,288 430,305 C380,318 355,255 315,210 C272,162 232,108 275,70 Z"
        fill="url(#cakePinkWashC)"
      />
      <ellipse cx="145" cy="180" rx="46" ry="34" fill="#f8c8da" fillOpacity="0.34" />
      <ellipse cx="470" cy="272" rx="42" ry="32" fill="#f7b7d0" fillOpacity="0.35" />
    </g>

    {/* Subtle watercolor edge veins */}
    <path
      d="M180,26 C242,40 278,86 355,95 C415,102 455,62 505,85"
      fill="none"
      stroke="#e99bb9"
      strokeWidth="1.4"
      strokeOpacity="0.35"
    />
    <path
      d="M210,125 C270,136 332,162 405,192 C448,210 475,248 492,268"
      fill="none"
      stroke="#e58daf"
      strokeWidth="1.2"
      strokeOpacity="0.3"
    />

    {/* Gold foil flecks */}
    {[
      [152, 46, 2.2], [176, 84, 1.8], [164, 118, 2.5], [198, 134, 1.7],
      [212, 54, 2.1], [238, 96, 1.6], [268, 40, 2.4], [295, 118, 1.9],
      [318, 72, 2.6], [344, 148, 2.1], [372, 92, 1.8], [398, 168, 2.3],
      [414, 52, 2.0], [435, 128, 2.5], [462, 82, 1.7], [478, 182, 2.4],
      [360, 206, 2.0], [388, 224, 1.6], [426, 248, 2.2], [452, 212, 1.9],
      [126, 168, 2.0], [148, 205, 1.5], [294, 174, 2.2], [326, 198, 1.8],
      [446, 286, 2.1], [492, 144, 1.7], [250, 152, 2.4], [340, 32, 1.9],
    ].map(([cx, cy, r], idx) => (
      <circle
        key={idx}
        cx={cx}
        cy={cy}
        r={r}
        fill={idx % 3 === 0 ? '#d8b25a' : idx % 3 === 1 ? '#ebd390' : '#b78b36'}
        fillOpacity={0.78}
      />
    ))}
  </svg>
);

const BottomLeftWatercolorSplash: React.FC = () => (
  <svg
    viewBox="0 0 420 340"
    className="cake-splash-bottom-left"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="cakeBotWashA" cx="36%" cy="62%" r="56%">
        <stop offset="0%" stopColor="#f4a4c4" stopOpacity="0.58" />
        <stop offset="60%" stopColor="#f9cadb" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cakeBotWashB" cx="54%" cy="46%" r="48%">
        <stop offset="0%" stopColor="#f7b7d0" stopOpacity="0.48" />
        <stop offset="65%" stopColor="#fde1eb" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
      <filter id="cakeBotBlur" x="-15%" y="-15%" width="130%" height="130%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>

    <g filter="url(#cakeBotBlur)">
      <path
        d="M0,78 C55,62 110,92 162,110 C228,132 292,115 335,165 C375,212 356,288 320,340 L0,340 Z"
        fill="url(#cakeBotWashA)"
      />
      <path
        d="M42,135 C95,88 188,75 245,120 C305,166 286,265 228,310 C172,350 75,326 30,278 C-5,240 2,172 42,135 Z"
        fill="url(#cakeBotWashB)"
      />
      <ellipse cx="288" cy="112" rx="44" ry="30" fill="#f8c8da" fillOpacity="0.34" />
    </g>

    <path
      d="M28,162 C82,140 142,124 210,145 C262,162 292,208 315,248"
      fill="none"
      stroke="#e58daf"
      strokeWidth="1.2"
      strokeOpacity="0.32"
    />

    {/* Gold foil flecks */}
    {[
      [34, 114, 2.1], [62, 148, 1.8], [94, 98, 2.3], [136, 128, 1.7],
      [182, 102, 2.4], [224, 134, 1.8], [262, 96, 2.0], [298, 146, 2.2],
      [328, 188, 1.7], [308, 232, 2.5], [272, 272, 1.9], [244, 308, 2.1],
      [48, 266, 2.3], [78, 296, 1.8], [164, 316, 2.0], [34, 206, 1.6],
      [284, 72, 1.5], [342, 264, 2.0],
    ].map(([cx, cy, r], idx) => (
      <circle
        key={idx}
        cx={cx}
        cy={cy}
        r={r}
        fill={idx % 3 === 0 ? '#d8b25a' : idx % 3 === 1 ? '#ebd390' : '#b78b36'}
        fillOpacity={0.78}
      />
    ))}
  </svg>
);

const GoldCircleLogoFrame: React.FC = () => (
  <svg
    viewBox="0 0 160 160"
    className="absolute inset-0 h-full w-full pointer-events-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cakeGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d9ba6c" />
        <stop offset="45%" stopColor="#b9923d" />
        <stop offset="75%" stopColor="#e4ca82" />
        <stop offset="100%" stopColor="#a77f2f" />
      </linearGradient>
    </defs>
    <circle
      cx="80"
      cy="80"
      r="72"
      fill="none"
      stroke="url(#cakeGoldRing)"
      strokeWidth="1.6"
      strokeOpacity="0.9"
    />
    <ellipse
      cx="80.5"
      cy="79.5"
      rx="70.5"
      ry="73"
      transform="rotate(-18 80 80)"
      fill="none"
      stroke="url(#cakeGoldRing)"
      strokeWidth="0.9"
      strokeOpacity="0.65"
    />
  </svg>
);

const WatercolorCupcakeIllustration: React.FC = () => (
  <svg
    viewBox="0 0 220 245"
    className="w-44 h-auto drop-shadow-xs select-none"
    aria-label="Cupcake illustration"
  >
    <defs>
      <linearGradient id="cupcakeWrapper" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#cc3f55" />
        <stop offset="32%" stopColor="#e2586c" />
        <stop offset="68%" stopColor="#c7374e" />
        <stop offset="100%" stopColor="#9f263b" />
      </linearGradient>
      <linearGradient id="cupcakeSponge" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e8b37b" />
        <stop offset="55%" stopColor="#d99a5b" />
        <stop offset="100%" stopColor="#bf7d40" />
      </linearGradient>
      <linearGradient id="cupcakeFrosting" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#fffdfc" />
        <stop offset="55%" stopColor="#f5ecee" />
        <stop offset="100%" stopColor="#e8d6dc" />
      </linearGradient>
      <linearGradient id="cupcakeHeartRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ea596f" />
        <stop offset="100%" stopColor="#bf2a44" />
      </linearGradient>
    </defs>

    {/* Subtle ground shadow */}
    <ellipse cx="110" cy="226" rx="64" ry="10" fill="#e5b8c8" fillOpacity="0.45" />

    {/* Fluted cupcake wrapper */}
    <path
      d="M44,142 Q110,156 176,142 L156,216 Q110,231 64,216 Z"
      fill="url(#cupcakeWrapper)"
    />
    {/* Wrapper vertical ribs */}
    {[64, 78, 92, 108, 124, 138, 152, 164].map((x, idx) => (
      <path
        key={idx}
        d={`M${x},147 L${x + (110 - x) * 0.24},220`}
        stroke={idx % 2 === 0 ? '#9c2337' : '#ee7487'}
        strokeWidth="2.1"
        strokeOpacity="0.42"
        strokeLinecap="round"
      />
    ))}

    {/* Baked sponge dome */}
    <path
      d="M40,138 C38,112 72,96 110,96 C148,96 182,112 180,138 C178,151 146,158 110,158 C74,158 42,151 40,138 Z"
      fill="url(#cupcakeSponge)"
    />

    {/* Piped frosting base */}
    <path
      d="M46,125 C40,108 58,92 78,94 C90,82 132,82 144,94 C166,92 182,108 174,125 C166,140 144,132 132,140 C118,148 100,144 88,138 C74,142 52,138 46,125 Z"
      fill="url(#cupcakeFrosting)"
      stroke="#e2ced5"
      strokeWidth="1.2"
    />

    {/* Middle frosting swirl */}
    <path
      d="M64,104 C60,86 82,74 110,74 C138,74 160,86 156,104 C150,118 130,116 110,118 C90,118 70,116 64,104 Z"
      fill="url(#cupcakeFrosting)"
      stroke="#e2ced5"
      strokeWidth="1.2"
    />

    {/* Top frosting peak */}
    <path
      d="M84,82 C82,64 100,52 114,50 C122,48 130,58 134,72 C138,84 124,94 110,94 C94,94 86,90 84,82 Z"
      fill="#fffefe"
      stroke="#e5d3da"
      strokeWidth="1.2"
    />

    {/* Swirl shadow lines */}
    <path
      d="M68,116 C90,124 134,124 152,112"
      fill="none"
      stroke="#dec7d0"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M84,96 C100,102 126,100 138,90"
      fill="none"
      stroke="#dec7d0"
      strokeWidth="1.6"
      strokeLinecap="round"
    />

    {/* Watercolor Heart Topper (Center Large) */}
    <path
      d="M110,64 C110,64 90,52 90,39 C90,30 97,25 104,25 C108,25 110,28 110,30 C110,28 112,25 116,25 C123,25 130,30 130,39 C130,52 110,64 110,64 Z"
      fill="url(#cupcakeHeartRed)"
    />
    {/* Left frosting heart */}
    <path
      d="M78,118 C78,118 65,109 65,100 C65,95 69,91 74,91 C76.5,91 78,93 78,95 C78,93 79.5,91 82,91 C87,91 91,95 91,100 C91,109 78,118 78,118 Z"
      fill="url(#cupcakeHeartRed)"
      transform="rotate(-14 78 105)"
    />
    {/* Right frosting heart */}
    <path
      d="M138,124 C138,124 127,116 127,108 C127,103 130.5,100 134.5,100 C136.5,100 138,101.5 138,103 C138,101.5 139.5,100 141.5,100 C145.5,100 149,103 149,108 C149,116 138,124 138,124 Z"
      fill="#e3566c"
      transform="rotate(14 138 112)"
    />
    {/* Small accent hearts */}
    <path
      d="M72,77 C72,77 65,72 65,67 C65,64 67.5,62 70,62 C71,62 72,63 72,64 C72,63 73,62 74,62 C76.5,62 79,64 79,67 C79,72 72,77 72,77 Z"
      fill="#e2596f"
      transform="rotate(-18 72 70)"
    />
    <path
      d="M150,74 C150,74 143,69 143,64 C143,61 145.5,59 148,59 C149,59 150,60 150,61 C150,60 151,59 152,59 C154.5,59 157,61 157,64 C157,69 150,74 150,74 Z"
      fill="#dd4a62"
      transform="rotate(16 150 67)"
    />
  </svg>
);

const ContactPinIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#231915]" fill="currentColor" aria-hidden="true">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  </svg>
);

const ContactGlobeIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#231915]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" />
    <ellipse cx="12" cy="12" rx="4.5" ry="9.5" />
    <line x1="2.8" y1="9" x2="21.2" y2="9" />
    <line x1="2.8" y1="15" x2="21.2" y2="15" />
  </svg>
);

const ContactPhoneIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#231915]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" />
    <path
      d="M9.3 8.2c.3-.3.8-.3 1.1 0l1 1c.3.3.3.7.1 1l-.5.6c.4.8 1.1 1.5 1.9 1.9l.6-.5c.3-.2.7-.2 1 .1l1 1c.3.3.3.8 0 1.1l-.5.5c-.7.7-1.8.9-2.8.4-1.9-.9-3.5-2.5-4.4-4.4-.5-1-.3-2.1.4-2.8l.5-.5z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

const ContactMailIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#231915]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
    <path d="M3.5 6.5L12 13l8.5-6.5" />
  </svg>
);

export const GracasCakesView: React.FC<{
  onNotify?: (message: string) => void;
}> = ({ onNotify }) => {
  const [profile, setProfile] = useState<CakeEnterpriseProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch (error) {
      console.warn("Failed to load Graca's Cakes profile:", error);
    }
    return DEFAULT_PROFILE;
  });

  const [savedReceipts, setSavedReceipts] = useState<CakeReceiptRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.warn("Failed to load Graca's Cakes receipts:", error);
    }
    return [];
  });

  const [documentHeading, setDocumentHeading] = useState<CakeDocumentHeading>('Invoice');
  const [receiptNumber, setReceiptNumber] = useState<string>('123456');
  const [date, setDate] = useState<string>('2026-12-10');
  const [customerName, setCustomerName] = useState<string>('');
  const [currency, setCurrency] = useState<CakeCurrency>('USD');
  const [pricingMode, setPricingMode] = useState<CakePricingMode>('line');
  const [items, setItems] = useState<CakeLineItem[]>(createSampleItems);
  const [showBrandingPanel, setShowBrandingPanel] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const stampInputRef = useRef<HTMLInputElement | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container) return;

    const updateScale = () => {
      const availableWidth = container.clientWidth;
      if (availableWidth > 0) {
        setPreviewScale(Math.min(1, availableWidth / 760));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error("Failed to save Graca's Cakes profile:", error);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(savedReceipts));
    } catch (error) {
      console.error("Failed to save Graca's Cakes receipts:", error);
    }
  }, [savedReceipts]);

  const getItemDisplayPrice = (item: CakeLineItem): number =>
    pricingMode === 'unit' ? item.qty * item.unitPrice : item.linePrice;

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + getItemDisplayPrice(item), 0),
    [items, pricingMode]
  );

  const handleUpdateItem = (
    id: string,
    field: 'qty' | 'description' | 'unitPrice' | 'linePrice',
    rawValue: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'description') {
          return { ...item, description: rawValue };
        }
        const numeric = Math.max(0, Number(rawValue) || 0);
        if (field === 'qty') {
          return {
            ...item,
            qty: numeric,
            linePrice: pricingMode === 'unit' ? numeric * item.unitPrice : item.linePrice,
          };
        }
        if (field === 'unitPrice') {
          return {
            ...item,
            unitPrice: numeric,
            linePrice: item.qty * numeric,
          };
        }
        return {
          ...item,
          linePrice: numeric,
          unitPrice: item.qty > 0 ? numeric / item.qty : numeric,
        };
      })
    );
  };

  const handleAddItem = (preset?: { description: string; unitPrice: number }) => {
    const unitPrice = preset?.unitPrice ?? 25;
    const newItem: CakeLineItem = {
      id: `cake-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      qty: 1,
      description: preset?.description ?? '',
      unitPrice,
      linePrice: unitPrice,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleNewBlankReceipt = () => {
    setReceiptNumber(generateReceiptNumber());
    setDate(getTodayIsoDate());
    setCustomerName('');
    setPricingMode('unit');
    setItems([
      {
        id: `cake-${Date.now()}`,
        qty: 1,
        description: 'Custom Celebration Cake',
        unitPrice: 45,
        linePrice: 45,
      },
    ]);
  };

  const handleResetSample = () => {
    setDocumentHeading('Invoice');
    setReceiptNumber('123456');
    setDate('2026-12-10');
    setCustomerName('');
    setCurrency('USD');
    setPricingMode('line');
    setItems(createSampleItems());
  };

  const handleSaveReceipt = () => {
    const validItems = items.filter((item) => item.description.trim() !== '');
    if (validItems.length === 0) {
      onNotify?.('Add at least one cake item before saving the receipt.');
      return;
    }

    const enterpriseName = brandLines.join(' ') || "GRACA'S CAKES";
    const formattedSubtotal = formatCakeMoney(subtotal, currency);
    const savedName = `${enterpriseName} - ${formattedSubtotal}`;

    const record: CakeReceiptRecord = {
      id: `graca-${Date.now()}`,
      enterpriseName,
      subtotal,
      savedName,
      documentHeading,
      receiptNumber: receiptNumber.trim() || generateReceiptNumber(),
      date,
      customerName: customerName.trim(),
      currency,
      pricingMode,
      items: validItems,
      savedAt: new Date().toISOString(),
    };

    setSavedReceipts((prev) => [record, ...prev]);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
    onNotify?.(`Saved receipt as "${savedName}"`);
  };

  const handleLoadSavedReceipt = (record: CakeReceiptRecord) => {
    setDocumentHeading(record.documentHeading);
    setReceiptNumber(record.receiptNumber);
    setDate(record.date);
    setCustomerName(record.customerName);
    setCurrency(record.currency);
    setPricingMode(record.pricingMode);
    setItems(record.items);
    setShowSavedDrawer(false);
    const total =
      record.subtotal ??
      record.items.reduce(
        (sum, item) =>
          sum + (record.pricingMode === 'unit' ? item.qty * item.unitPrice : item.linePrice),
        0
      );
    const label =
      record.savedName ||
      `${record.enterpriseName || enterpriseFilenamePart} - ${formatCakeMoney(total, record.currency)}`;
    onNotify?.(`Loaded "${label}"`);
  };

  const handleDeleteSavedReceipt = (id: string) => {
    setSavedReceipts((prev) => prev.filter((record) => record.id !== id));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile((prev) => ({ ...prev, logoImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleStampUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile((prev) => ({ ...prev, stampImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const brandLines = profile.brandTitle
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const enterpriseFilenamePart = (brandLines.join(' ') || "GRACA'S CAKES").replace(
    /[\\/:*?"<>|]/g,
    '-'
  );
  const subtotalFilenamePart = formatCakeMoney(subtotal, currency).replace(
    /[\\/:*?"<>|]/g,
    '-'
  );
  const printPdfTitle = `${enterpriseFilenamePart} - ${subtotalFilenamePart}`;
  const savedDocumentTitleRef = useRef<string | null>(null);

  useEffect(() => {
    const handleBeforePrint = () => {
      if (savedDocumentTitleRef.current === null) {
        savedDocumentTitleRef.current = document.title;
      }
      document.title = printPdfTitle;
    };

    const handleAfterPrint = () => {
      if (savedDocumentTitleRef.current !== null) {
        document.title = savedDocumentTitleRef.current;
        savedDocumentTitleRef.current = null;
      }
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      handleAfterPrint();
    };
  }, [printPdfTitle]);

  const handlePrintReceipt = () => {
    if (savedDocumentTitleRef.current === null) {
      savedDocumentTitleRef.current = document.title;
    }
    const pageStyle = document.createElement('style');
    pageStyle.textContent = '@page { size: letter portrait; margin: 0.25in; }';
    let cleanedUp = false;

    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      document.body.classList.remove('printing-cake-receipt');
      if (savedDocumentTitleRef.current !== null) {
        document.title = savedDocumentTitleRef.current;
        savedDocumentTitleRef.current = null;
      }
      window.removeEventListener('afterprint', cleanup);
      pageStyle.remove();
    };

    document.title = printPdfTitle;
    document.body.classList.add('printing-cake-receipt');
    document.head.appendChild(pageStyle);
    window.addEventListener('afterprint', cleanup, { once: true });

    try {
      window.print();
    } catch (error) {
      cleanup();
      console.error('Failed to print receipt:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Enterprise Header Banner */}
      <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-r from-rose-50 via-pink-50/70 to-amber-50/50 p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <Cake className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  GRACA&apos;S CAKES
                </h2>
                <span className="rounded-full border border-rose-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                  Cake Receipt Studio
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Populate cake purchase receipts in the signature blush-watercolor &amp; gold-foil style, save history, and print to PDF.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSavedDrawer((open) => !open)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-rose-50 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-rose-600" />
              <span>Saved ({savedReceipts.length})</span>
            </button>
            <button
              type="button"
              onClick={handleNewBlankReceipt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-slate-500" />
              <span>New Receipt</span>
            </button>
            <button
              type="button"
              onClick={handleSaveReceipt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 cursor-pointer"
            >
              {justSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              <span>{justSaved ? 'Saved!' : 'Save Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintReceipt}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Saved Receipts History Strip */}
        {showSavedDrawer && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Saved Graca&apos;s Cakes Receipts
              </h3>
              <button
                type="button"
                onClick={() => setShowSavedDrawer(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
            {savedReceipts.length === 0 ? (
              <p className="text-xs text-slate-500">
                No saved cake receipts yet. Populate the form below and click &ldquo;Save Receipt&rdquo;.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {savedReceipts.map((record) => {
                  const total =
                    record.subtotal ??
                    record.items.reduce(
                      (sum, item) =>
                        sum + (record.pricingMode === 'unit' ? item.qty * item.unitPrice : item.linePrice),
                      0
                    );
                  const displayEnterprise = record.enterpriseName || enterpriseFilenamePart;
                  const displayName =
                    record.savedName || `${displayEnterprise} - ${formatCakeMoney(total, record.currency)}`;
                  return (
                    <div
                      key={record.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSavedReceipt(record)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <p className="truncate text-xs font-bold text-slate-900">
                          {displayName}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {record.documentHeading} #{record.receiptNumber}
                          {record.customerName ? ` · ${record.customerName}` : ''} · {formatReceiptDate(record.date)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedReceipt(record.id)}
                        aria-label={`Delete receipt ${record.receiptNumber}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Split Studio: Left Populator Form + Right Live Receipt Sheet */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left: Receipt Populator Form */}
        <section className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Populate Cake Receipt</h3>
                <p className="text-xs text-slate-500">Changes appear live on the receipt preview</p>
              </div>
              <button
                type="button"
                onClick={handleResetSample}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                title="Load sample layout"
              >
                <RotateCcw className="h-3 w-3" />
                Sample
              </button>
            </div>

            {/* Header Metadata */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Document Title
                </label>
                <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {(['Invoice', 'Receipt'] as const).map((heading) => (
                    <button
                      key={heading}
                      type="button"
                      onClick={() => setDocumentHeading(heading)}
                      className={`rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        documentHeading === heading
                          ? 'bg-white text-rose-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {heading}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CakeCurrency)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-rose-400 focus:outline-none"
                >
                  <option value="USD">$ USD</option>
                  <option value="UGX">UGX</option>
                  <option value="DZD">DZD (DA)</option>
                  <option value="EUR">€ EUR</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Receipt / Invoice No.
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={receiptNumber}
                    onChange={(e) => setReceiptNumber(e.target.value)}
                    placeholder="123456"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-rose-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setReceiptNumber(generateReceiptNumber())}
                    title="Generate random number"
                    className="shrink-0 rounded-lg border border-slate-200 px-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Purchase Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-rose-400 focus:outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Customer Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Sarah Namukasa (leave blank to omit)"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-rose-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Items Section */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Cake &amp; Pastry Items
                </h4>
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPricingMode('unit')}
                    className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                      pricingMode === 'unit'
                        ? 'bg-white text-rose-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Qty × Unit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingMode('line')}
                    className={`rounded-md px-2 py-0.5 font-semibold cursor-pointer ${
                      pricingMode === 'line'
                        ? 'bg-white text-rose-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Line Price
                  </button>
                </div>
              </div>

              {/* Quick-add Cake Chips */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_CAKE_PRESETS.map((preset) => (
                  <button
                    key={preset.description}
                    type="button"
                    onClick={() => handleAddItem(preset)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50/70 px-2.5 py-1 text-[11px] font-medium text-rose-800 transition-colors hover:bg-rose-100 cursor-pointer"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    {preset.description}
                  </button>
                ))}
              </div>

              {/* Line Items List */}
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2"
                  >
                    <div className="col-span-1 text-center font-mono text-[11px] font-bold text-slate-400">
                      {padTwo(index + 1)}
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={1}
                        aria-label={`Quantity for item ${index + 1}`}
                        value={item.qty}
                        onChange={(e) => handleUpdateItem(item.id, 'qty', e.target.value)}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-900 focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-5">
                      <input
                        type="text"
                        aria-label={`Description for item ${index + 1}`}
                        value={item.description}
                        placeholder="Cake description"
                        onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        aria-label={`Price for item ${index + 1}`}
                        value={pricingMode === 'unit' ? item.unitPrice : item.linePrice}
                        onChange={(e) =>
                          handleUpdateItem(
                            item.id,
                            pricingMode === 'unit' ? 'unitPrice' : 'linePrice',
                            e.target.value
                          )
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        aria-label={`Remove item ${index + 1}`}
                        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleAddItem()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-rose-300 bg-rose-50/40 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Cake Line Item
                </button>
                <div className="text-xs font-bold text-slate-800">
                  Subtotal: <span className="text-rose-700">{formatCakeMoney(subtotal, currency)}</span>
                </div>
              </div>
            </div>

            {/* Collapsible Enterprise Branding & Contact Details */}
            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowBrandingPanel((open) => !open)}
                className="flex w-full items-center justify-between rounded-lg px-1 py-1.5 text-left text-xs font-bold text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                <span>Bakery Logo &amp; Contact Details</span>
                {showBrandingPanel ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showBrandingPanel && (
                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Circle Logo Line 1
                      </label>
                      <input
                        type="text"
                        value={profile.logoLine1}
                        onChange={(e) => setProfile((p) => ({ ...p, logoLine1: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Circle Logo Line 2
                      </label>
                      <input
                        type="text"
                        value={profile.logoLine2}
                        onChange={(e) => setProfile((p) => ({ ...p, logoLine2: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Upload className="h-3 w-3" />
                      Upload Logo Image
                    </button>
                    {profile.logoImageUrl && (
                      <button
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, logoImageUrl: '' }))}
                        className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Use Script Logo
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={stampInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleStampUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => stampInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Upload className="h-3 w-3" />
                      Upload Subtotal Stamp
                    </button>
                    {profile.stampImageUrl && (
                      <button
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, stampImageUrl: '' }))}
                        className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove Stamp
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Stacked Brand Name (line breaks allowed)
                    </label>
                    <textarea
                      rows={2}
                      value={profile.brandTitle}
                      onChange={(e) => setProfile((p) => ({ ...p, brandTitle: e.target.value }))}
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Address
                      </label>
                      <input
                        type="text"
                        value={profile.address}
                        onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Website
                      </label>
                      <input
                        type="text"
                        value={profile.website}
                        onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={profile.phone}
                        onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Email
                      </label>
                      <input
                        type="text"
                        value={profile.email}
                        onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Thank You Note
                      </label>
                      <input
                        type="text"
                        value={profile.gratitudeText}
                        onChange={(e) => setProfile((p) => ({ ...p, gratitudeText: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Live Printable Watercolor Receipt Preview (Single Letter Page) */}
        <section className="xl:col-span-7">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>Single US Letter Page Preview (8.5&Prime; &times; 11&Prime;)</span>
            <span>{Math.round(previewScale * 100)}% fit</span>
          </div>
          <div ref={previewContainerRef} className="w-full overflow-hidden">
            <div
              className="cake-print-sizer mx-auto"
              data-print-cake-receipt="true"
              style={{
                width: `${760 * previewScale}px`,
                height: `${984 * previewScale}px`,
              }}
            >
              <div
                className="cake-print-scaler"
                style={{
                  width: '760px',
                  height: '984px',
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <div className="cake-receipt-outer-frame">
                  <article className="cake-receipt-sheet">
                    {/* Decorative Watercolor + Gold Foil Splashes */}
                    <TopRightWatercolorSplash />
                    <BottomLeftWatercolorSplash />

                    {/* TOP HEADER: Gold Circle Logo + Sweeping Calligraphy Title */}
                    <div className="cake-receipt-content flex items-start justify-between gap-4 pt-1">
                      <div className="cake-logo-circle shrink-0">
                        <GoldCircleLogoFrame />
                        {profile.logoImageUrl ? (
                          <img
                            src={profile.logoImageUrl}
                            alt="Graca's Cakes logo"
                            className="h-28 w-28 rounded-full object-cover"
                          />
                        ) : (
                          <div className="cake-logo-text px-3">
                            <span className="block text-[2.05rem]">{profile.logoLine1}</span>
                            <span className="block text-[2.05rem] -mt-1 ml-3">{profile.logoLine2}</span>
                          </div>
                        )}
                      </div>

                      <div className="text-right pt-2 pr-4">
                        <h1 className="cake-doc-title">{documentHeading}</h1>
                        <div className="cake-doc-meta mt-4">
                          <p>No. {receiptNumber || '------'}</p>
                          <p>{formatReceiptDate(date)}</p>
                          {customerName.trim() && (
                            <p className="mt-0.5 italic">Prepared for {customerName.trim()}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* MIDDLE TABLE: Dusty Mauve Rules, Montserrat Headers, Cormorant Line Items */}
                    <div className="cake-receipt-content my-4 flex-1 flex flex-col justify-center">
                      <div className="cake-rule-thick" />
                      <div className="cake-table-header grid grid-cols-12 items-center py-2.5 px-1">
                        <div className="col-span-2">ITEM</div>
                        <div className="col-span-2">QTY</div>
                        <div className="col-span-5">DESCRIPTION</div>
                        <div className="col-span-3 text-right">PRICE</div>
                      </div>
                      <div className="cake-rule-thin" />

                      <div
                        className={`${
                          items.length > 7 ? 'py-2.5 space-y-1.5' : items.length > 5 ? 'py-3 space-y-2.5' : 'py-4 space-y-3.5'
                        } min-h-[180px]`}
                      >
                        {items.length === 0 ? (
                          <p className="cake-table-row py-8 text-center italic text-[#8d6b64]">
                            Add cake items on the left to populate this receipt.
                          </p>
                        ) : (
                          items.map((item, idx) => (
                            <div
                              key={item.id}
                              className={`cake-table-row grid grid-cols-12 items-baseline px-1 ${
                                items.length > 7 ? '!text-[0.95rem]' : ''
                              }`}
                            >
                              <div className="col-span-2">{padTwo(idx + 1)}</div>
                              <div className="col-span-2">{padTwo(item.qty)}</div>
                              <div className="col-span-5 pr-2 break-words">
                                {item.description || 'Cake Item'}
                              </div>
                              <div className="col-span-3 text-right tabular-nums">
                                {formatCakeMoney(getItemDisplayPrice(item), currency)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="cake-rule-thin mt-2" />
                      <div className="grid grid-cols-12 items-center py-3 px-1">
                        <div className="col-span-6 cake-subtotal-label">SUBTOTAL</div>
                        <div className="cake-subtotal-stamp-target col-span-6 text-right cake-subtotal-value tabular-nums">
                          {formatCakeMoney(subtotal, currency)}
                          {profile.stampImageUrl && (
                            <img
                              src={profile.stampImageUrl}
                              alt=""
                              aria-hidden="true"
                              className="cake-subtotal-stamp"
                            />
                          )}
                        </div>
                      </div>
                      <div className="cake-rule-thick" />
                    </div>

                    {/* BOTTOM FOOTER: Cupcake Illustration, Brand Name, Contact Info & Thank You */}
                    <div className="cake-receipt-content pt-1">
                      <div className="grid grid-cols-12 items-end gap-4">
                        {/* Left: Watercolor Cupcake */}
                        <div className="col-span-5 flex justify-start">
                          <WatercolorCupcakeIllustration />
                        </div>

                        {/* Right: Brand + Contact Details + Thank You */}
                        <div className="col-span-7 flex flex-col justify-between gap-5 pb-2">
                          <div className="flex flex-row items-center justify-between gap-4">
                            <div className="cake-brand-stack shrink-0">
                              {brandLines.map((line, i) => (
                                <div key={i}>{line}</div>
                              ))}
                            </div>

                            <div className="space-y-1.5 min-w-0">
                              {profile.address && (
                                <div className="cake-contact-row flex items-center gap-2">
                                  <ContactPinIcon />
                                  <span className="break-words">{profile.address}</span>
                                </div>
                              )}
                              {profile.website && (
                                <div className="cake-contact-row flex items-center gap-2">
                                  <ContactGlobeIcon />
                                  <span className="break-all">{profile.website}</span>
                                </div>
                              )}
                              {profile.phone && (
                                <div className="cake-contact-row flex items-center gap-2">
                                  <ContactPhoneIcon />
                                  <span>{profile.phone}</span>
                                </div>
                              )}
                              {profile.email && (
                                <div className="cake-contact-row flex items-center gap-2">
                                  <ContactMailIcon />
                                  <span className="break-all">{profile.email}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="text-right pr-3">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <span className="cake-thank-you">{profile.thankYouText}</span>
                              <svg
                                viewBox="0 0 30 24"
                                className="h-5 w-5 -mt-3 text-[#3b2620]"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                aria-hidden="true"
                              >
                                <path d="M10,18 C10,18 3,12.5 3,7.5 C3,4.8 5,3 7.3,3 C8.8,3 9.7,4 10,4.8 C10.3,4 11.2,3 12.7,3 C15,3 17,4.8 17,7.5 C17,12.5 10,18 10,18 Z" />
                                <path d="M22,12 C22,12 18,8.8 18,6 C18,4.4 19.2,3.4 20.5,3.4 C21.4,3.4 21.8,4 22,4.4 C22.2,4 22.6,3.4 23.5,3.4 C24.8,3.4 26,4.4 26,6 C26,8.8 22,12 22,12 Z" />
                              </svg>
                            </div>
                            <p className="cake-gratitude-line mt-1">{profile.gratitudeText}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
