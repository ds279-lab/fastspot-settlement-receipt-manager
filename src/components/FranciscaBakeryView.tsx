import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CakeSlice,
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
import {
  BakeryCurrency,
  addDaysIsoDate,
  formatBakeryMoney,
  formatSlashDate,
  getTodayIsoDate,
  sanitizeFilenamePart,
  useLetterPreviewScale,
  usePrintDocumentTitle,
} from '../utils/bakeryReceiptUtils';
import './franciscaReceipt.css';

export type FranciscaDocumentHeading = 'Invoice' | 'Receipt';

export interface FranciscaLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface FranciscaBakeryProfile {
  enterpriseName: string;
  logoScriptLine: string;
  logoSubLine: string;
  logoImageUrl: string;
  stampImageUrl: string;
  fromAddress: string;
  fromEmail: string;
  fromPhone: string;
  paymentMethod: string;
  bankAccount: string;
  secondaryAccountLabel: string;
  secondaryAccountValue: string;
  thankYouText: string;
  website: string;
  socialHandle: string;
}

export interface FranciscaReceiptRecord {
  id: string;
  enterpriseName: string;
  subtotal: number;
  total: number;
  savedName: string;
  documentHeading: FranciscaDocumentHeading;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  clientPhone: string;
  currency: BakeryCurrency;
  taxPercent: number;
  paymentMethod: string;
  bankAccount: string;
  secondaryAccountLabel: string;
  secondaryAccountValue: string;
  items: FranciscaLineItem[];
  savedAt: string;
}

const PROFILE_STORAGE_KEY = 'francisca_bakery_profile_v1';
const RECEIPTS_STORAGE_KEY = 'francisca_bakery_receipts_v1';

const DEFAULT_PROFILE: FranciscaBakeryProfile = {
  enterpriseName: 'Francisca Da Graca Bakery',
  logoScriptLine: 'Francisca',
  logoSubLine: 'DA GRACA BAKERY',
  logoImageUrl: '',
  stampImageUrl: '',
  fromAddress: '220 Windmill St., Kampala',
  fromEmail: 'orders@franciscadagraca.com',
  fromPhone: '123-456-8888',
  paymentMethod: 'Cash, Card, PayPal, Venmo, Other',
  bankAccount: 'BCX3918272487649126',
  secondaryAccountLabel: 'PAYPAL ACCOUNT',
  secondaryAccountValue: 'orders@franciscadagraca.com',
  thankYouText: 'Thank you for choosing us!',
  website: 'www.franciscadagracabakery.com',
  socialHandle: '@franciscadagracabakery',
};

const QUICK_BAKERY_PRESETS: Array<{ description: string; unitPrice: number }> = [
  { description: 'Coconut Cupcakes', unitPrice: 3 },
  { description: 'Blueberry Muffins', unitPrice: 2 },
  { description: 'Lemon Souffle', unitPrice: 10 },
  { description: 'Dark Chocolate Mousse Cake', unitPrice: 12 },
  { description: 'Lime Tart', unitPrice: 11 },
  { description: 'Vanilla Celebration Cake', unitPrice: 45 },
  { description: 'Red Velvet Layer Cake', unitPrice: 55 },
  { description: 'Custom Tiered Cake', unitPrice: 90 },
];

const createSampleItems = (): FranciscaLineItem[] => [
  { id: 'fb-1', description: 'Coconut Cupcakes', qty: 12, unitPrice: 3 },
  { id: 'fb-2', description: 'Blueberry Muffins', qty: 12, unitPrice: 2 },
  { id: 'fb-3', description: 'Lemon Souffle', qty: 8, unitPrice: 10 },
  { id: 'fb-4', description: 'Dark Chocolate Mousse Cake', qty: 6, unitPrice: 12 },
  { id: 'fb-5', description: 'Lime Tart', qty: 8, unitPrice: 11 },
];

const generateReceiptCode = (): string => String(Math.floor(1000 + Math.random() * 9000));

const WatercolorDripCakeWatermark: React.FC = () => (
  <svg
    viewBox="0 0 420 340"
    className="francisca-cake-watermark"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="fbStandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#d7cedc" />
        <stop offset="50%" stopColor="#eeeaf2" />
        <stop offset="100%" stopColor="#cdc3d4" />
      </linearGradient>
      <linearGradient id="fbSpongeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#efd8bc" />
        <stop offset="50%" stopColor="#faebd7" />
        <stop offset="100%" stopColor="#e5c8a6" />
      </linearGradient>
      <linearGradient id="fbCreamBand" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f5edea" />
        <stop offset="50%" stopColor="#fffaf8" />
        <stop offset="100%" stopColor="#ede2df" />
      </linearGradient>
      <linearGradient id="fbLavenderDrip" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#c9b4d8" />
        <stop offset="65%" stopColor="#b094c6" />
        <stop offset="100%" stopColor="#9d7db5" />
      </linearGradient>
      <radialGradient id="fbPeachBerry" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#f8c8be" />
        <stop offset="65%" stopColor="#e58c82" />
        <stop offset="100%" stopColor="#cd6e66" />
      </radialGradient>
      <radialGradient id="fbBlushFlower" cx="45%" cy="45%" r="60%">
        <stop offset="0%" stopColor="#fde9e6" />
        <stop offset="70%" stopColor="#f0bec0" />
        <stop offset="100%" stopColor="#dfa0a6" />
      </radialGradient>
    </defs>

    {/* Soft pedestal plate & shadow */}
    <ellipse cx="210" cy="274" rx="145" ry="20" fill="url(#fbStandGrad)" />
    <ellipse cx="210" cy="268" rx="136" ry="13" fill="#f7f4f9" />
    <path d="M188,285 L232,285 L242,318 L178,318 Z" fill="url(#fbStandGrad)" />
    <ellipse cx="210" cy="318" rx="52" ry="9" fill="#d7cedc" />

    {/* 3-Layer Cake Body */}
    <rect x="92" y="102" width="236" height="162" rx="12" fill="url(#fbSpongeGrad)" />
    {/* Cream filling bands between layers */}
    <rect x="92" y="148" width="236" height="15" fill="url(#fbCreamBand)" />
    <rect x="92" y="202" width="236" height="15" fill="url(#fbCreamBand)" />
    <ellipse cx="210" cy="102" rx="118" ry="18" fill="#f9f2ec" />

    {/* Lavender Buttercream Drip Icing */}
    <path
      d="M90,104 C90,91 142,84 210,84 C278,84 330,91 330,104
         L330,136 C324,142 318,136 318,125 C318,116 310,118 308,148
         C306,164 297,164 296,144 C294,122 284,122 282,168
         C280,185 270,185 268,162 C266,130 255,126 252,150
         C249,165 240,164 238,140 C236,122 224,124 221,178
         C218,195 207,195 205,172 C202,130 191,126 188,154
         C185,170 175,168 173,144 C170,122 158,124 155,160
         C152,178 142,176 140,148 C138,124 128,124 125,146
         C122,160 112,158 110,132 C108,118 96,122 94,138
         C92,144 90,140 90,132 Z"
      fill="url(#fbLavenderDrip)"
    />

    {/* Top Sage Leaves */}
    <ellipse cx="148" cy="60" rx="22" ry="9" transform="rotate(-38 148 60)" fill="#a9bc9f" />
    <ellipse cx="272" cy="58" rx="22" ry="9" transform="rotate(34 272 58)" fill="#a9bc9f" />
    <ellipse cx="212" cy="36" rx="18" ry="8" transform="rotate(-14 212 36)" fill="#b8cab0" />

    {/* Top Blossoms & Fruit */}
    <circle cx="242" cy="70" r="24" fill="url(#fbBlushFlower)" />
    <circle cx="176" cy="74" r="21" fill="url(#fbBlushFlower)" />
    <circle cx="144" cy="84" r="17" fill="url(#fbPeachBerry)" />
    <circle cx="204" cy="82" r="19" fill="url(#fbPeachBerry)" />
    <circle cx="268" cy="84" r="16" fill="url(#fbPeachBerry)" />
    <circle cx="228" cy="92" r="9" fill="#8fa2b8" />
    <circle cx="164" cy="93" r="8" fill="#8fa2b8" />

    {/* Base Plate Flowers & Berries */}
    <ellipse cx="116" cy="252" rx="18" ry="8" transform="rotate(-24 116 252)" fill="#a9bc9f" />
    <ellipse cx="304" cy="252" rx="18" ry="8" transform="rotate(24 304 252)" fill="#a9bc9f" />
    <circle cx="136" cy="256" r="15" fill="url(#fbBlushFlower)" />
    <circle cx="284" cy="254" r="16" fill="url(#fbPeachBerry)" />
    <circle cx="160" cy="264" r="8" fill="#8fa2b8" />
    <circle cx="262" cy="264" r="8" fill="#8fa2b8" />
  </svg>
);

export const FranciscaBakeryView: React.FC<{
  onNotify?: (message: string) => void;
}> = ({ onNotify }) => {
  const [profile, setProfile] = useState<FranciscaBakeryProfile>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch (error) {
      console.warn('Failed to load Francisca Da Graca Bakery profile:', error);
    }
    return DEFAULT_PROFILE;
  });

  const [savedReceipts, setSavedReceipts] = useState<FranciscaReceiptRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RECEIPTS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (error) {
      console.warn('Failed to load Francisca Da Graca Bakery receipts:', error);
    }
    return [];
  });

  const [documentHeading, setDocumentHeading] = useState<FranciscaDocumentHeading>('Invoice');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('0001');
  const [invoiceDate, setInvoiceDate] = useState<string>('2026-12-10');
  const [dueDate, setDueDate] = useState<string>('2026-12-17');

  const [clientName, setClientName] = useState<string>('Donna Jones');
  const [clientAddress, setClientAddress] = useState<string>('125 Oak St., Kampala');
  const [clientEmail, setClientEmail] = useState<string>('donnaj124@gmail.com');
  const [clientPhone, setClientPhone] = useState<string>('123-456-7777');

  const [currency, setCurrency] = useState<BakeryCurrency>('USD');
  const [taxPercent, setTaxPercent] = useState<number>(10);
  const [paymentMethod, setPaymentMethod] = useState<string>(profile.paymentMethod);
  const [bankAccount, setBankAccount] = useState<string>(profile.bankAccount);
  const [secondaryAccountLabel, setSecondaryAccountLabel] = useState<string>(
    profile.secondaryAccountLabel
  );
  const [secondaryAccountValue, setSecondaryAccountValue] = useState<string>(
    profile.secondaryAccountValue
  );
  const [items, setItems] = useState<FranciscaLineItem[]>(createSampleItems);

  const [showBrandingPanel, setShowBrandingPanel] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const stampInputRef = useRef<HTMLInputElement | null>(null);
  const { containerRef: previewContainerRef, scale: previewScale } = useLetterPreviewScale(760);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save Francisca Da Graca Bakery profile:', error);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(savedReceipts));
    } catch (error) {
      console.error('Failed to save Francisca Da Graca Bakery receipts:', error);
    }
  }, [savedReceipts]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [items]
  );

  const taxAmount = useMemo(
    () => (subtotal * Math.max(0, taxPercent)) / 100,
    [subtotal, taxPercent]
  );

  const grandTotal = useMemo(() => subtotal + taxAmount, [subtotal, taxAmount]);

  const enterpriseFilenamePart = sanitizeFilenamePart(
    profile.enterpriseName || 'Francisca Da Graca Bakery'
  );
  const subtotalFilenamePart = sanitizeFilenamePart(formatBakeryMoney(subtotal, currency));
  const printPdfTitle = `${enterpriseFilenamePart} - ${subtotalFilenamePart}`;

  const { triggerSingleLetterPrint } = usePrintDocumentTitle(printPdfTitle);

  const handleUpdateItem = (
    id: string,
    field: 'description' | 'qty' | 'unitPrice',
    rawValue: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'description') {
          return { ...item, description: rawValue };
        }
        return {
          ...item,
          [field]: Math.max(0, Number(rawValue) || 0),
        };
      })
    );
  };

  const handleAddItem = (preset?: { description: string; unitPrice: number }) => {
    const newItem: FranciscaLineItem = {
      id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: preset?.description ?? '',
      qty: 1,
      unitPrice: preset?.unitPrice ?? 25,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleNewBlankReceipt = () => {
    const today = getTodayIsoDate();
    setInvoiceNumber(generateReceiptCode());
    setInvoiceDate(today);
    setDueDate(addDaysIsoDate(today, 7));
    setClientName('');
    setClientAddress('');
    setClientEmail('');
    setClientPhone('');
    setItems([
      {
        id: `fb-${Date.now()}`,
        description: 'Custom Celebration Cake',
        qty: 1,
        unitPrice: 50,
      },
    ]);
  };

  const handleResetSample = () => {
    setDocumentHeading('Invoice');
    setInvoiceNumber('0001');
    setInvoiceDate('2026-12-10');
    setDueDate('2026-12-17');
    setClientName('Donna Jones');
    setClientAddress('125 Oak St., Kampala');
    setClientEmail('donnaj124@gmail.com');
    setClientPhone('123-456-7777');
    setCurrency('USD');
    setTaxPercent(10);
    setPaymentMethod(profile.paymentMethod);
    setBankAccount(profile.bankAccount);
    setSecondaryAccountLabel(profile.secondaryAccountLabel);
    setSecondaryAccountValue(profile.secondaryAccountValue);
    setItems(createSampleItems());
  };

  const handleSaveReceipt = () => {
    const validItems = items.filter((item) => item.description.trim() !== '');
    if (validItems.length === 0) {
      onNotify?.('Add at least one cake or pastry item before saving the receipt.');
      return;
    }

    const enterpriseName = profile.enterpriseName.trim() || 'Francisca Da Graca Bakery';
    const savedName = `${enterpriseName} - ${formatBakeryMoney(subtotal, currency)}`;

    const record: FranciscaReceiptRecord = {
      id: `francisca-${Date.now()}`,
      enterpriseName,
      subtotal,
      total: grandTotal,
      savedName,
      documentHeading,
      invoiceNumber: invoiceNumber.trim() || generateReceiptCode(),
      invoiceDate,
      dueDate,
      clientName: clientName.trim(),
      clientAddress: clientAddress.trim(),
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      currency,
      taxPercent,
      paymentMethod,
      bankAccount,
      secondaryAccountLabel,
      secondaryAccountValue,
      items: validItems,
      savedAt: new Date().toISOString(),
    };

    setSavedReceipts((prev) => [record, ...prev]);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
    onNotify?.(`Saved receipt as "${savedName}"`);
  };

  const handleLoadSavedReceipt = (record: FranciscaReceiptRecord) => {
    setDocumentHeading(record.documentHeading);
    setInvoiceNumber(record.invoiceNumber);
    setInvoiceDate(record.invoiceDate);
    setDueDate(record.dueDate);
    setClientName(record.clientName);
    setClientAddress(record.clientAddress);
    setClientEmail(record.clientEmail);
    setClientPhone(record.clientPhone);
    setCurrency(record.currency);
    setTaxPercent(record.taxPercent);
    setPaymentMethod(record.paymentMethod);
    setBankAccount(record.bankAccount);
    setSecondaryAccountLabel(record.secondaryAccountLabel);
    setSecondaryAccountValue(record.secondaryAccountValue);
    setItems(record.items);
    setShowSavedDrawer(false);
    onNotify?.(`Loaded "${record.savedName}"`);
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

  const numberLabel = documentHeading === 'Invoice' ? 'INVOICE NO.' : 'RECEIPT NO.';
  const dateLabel = documentHeading === 'Invoice' ? 'INVOICE DATE' : 'RECEIPT DATE';

  return (
    <div className="space-y-6">
      {/* Top Enterprise Banner */}
      <div className="rounded-2xl border border-purple-200/80 bg-gradient-to-r from-purple-50 via-rose-50/60 to-slate-50 p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-700 text-white shadow-sm">
              <CakeSlice className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  {profile.enterpriseName}
                </h2>
                <span className="rounded-full border border-purple-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
                  Bakery Receipt Studio
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                Populate cake &amp; pastry receipts with billing details, payment methods, tax, and the pastel drip-cake watermark, then save or print to PDF.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSavedDrawer((open) => !open)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-purple-50 cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-purple-600" />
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-purple-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-purple-800 cursor-pointer"
            >
              {justSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              <span>{justSaved ? 'Saved!' : 'Save Receipt'}</span>
            </button>
            <button
              type="button"
              onClick={() => triggerSingleLetterPrint('printing-francisca-receipt')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Saved Receipts History Strip */}
        {showSavedDrawer && (
          <div className="mt-4 rounded-xl border border-purple-200 bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Saved Francisca Da Graca Bakery Receipts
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
                No saved bakery receipts yet. Populate the form below and click &ldquo;Save Receipt&rdquo;.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {savedReceipts.map((record) => (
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
                        {record.savedName}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {record.documentHeading} #{record.invoiceNumber}
                        {record.clientName ? ` · ${record.clientName}` : ''} ·{' '}
                        {formatSlashDate(record.invoiceDate)}
                        {record.taxPercent > 0
                          ? ` · Total ${formatBakeryMoney(record.total, record.currency)}`
                          : ''}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedReceipt(record.id)}
                      aria-label={`Delete receipt ${record.invoiceNumber}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Split Studio: Left Populator Form + Right Live Receipt Sheet */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left: Populator Form */}
        <section className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Populate Bakery Receipt</h3>
                <p className="text-xs text-slate-500">Updates the single-page Letter preview live</p>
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

            {/* Document Metadata */}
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
                          ? 'bg-white text-purple-700 shadow-xs'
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
                  onChange={(e) => setCurrency(e.target.value as BakeryCurrency)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-purple-400 focus:outline-none"
                >
                  <option value="USD">$ USD</option>
                  <option value="UGX">UGX</option>
                  <option value="DZD">DZD (DA)</option>
                  <option value="EUR">€ EUR</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  {numberLabel}
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    placeholder="0001"
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setInvoiceNumber(generateReceiptCode())}
                    title="Generate number"
                    className="shrink-0 rounded-lg border border-slate-200 px-2 text-slate-500 hover:bg-slate-50 hover:text-slate-800 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Tax (%)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  {dateLabel}
                </label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Billed To Section */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Billed To (Customer)
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Customer Name"
                  className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-purple-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  placeholder="Customer Address"
                  className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                />
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Customer Email"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Customer Phone"
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Bakery Items */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Cake &amp; Bakery Items
                </h4>
                <span className="text-[11px] font-medium text-slate-500">Qty &times; Unit Price</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_BAKERY_PRESETS.map((preset) => (
                  <button
                    key={preset.description}
                    type="button"
                    onClick={() => handleAddItem(preset)}
                    className="inline-flex items-center gap-1 rounded-full border border-purple-200/80 bg-purple-50/70 px-2.5 py-1 text-[11px] font-medium text-purple-800 transition-colors hover:bg-purple-100 cursor-pointer"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    {preset.description}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2"
                  >
                    <div className="col-span-6">
                      <input
                        type="text"
                        aria-label={`Description for item ${index + 1}`}
                        value={item.description}
                        placeholder="Cake or pastry item"
                        onChange={(e) => handleUpdateItem(item.id, 'description', e.target.value)}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        min={1}
                        aria-label={`Quantity for item ${index + 1}`}
                        value={item.qty}
                        onChange={(e) => handleUpdateItem(item.id, 'qty', e.target.value)}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-900 focus:border-purple-400 focus:outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        aria-label={`Unit price for item ${index + 1}`}
                        value={item.unitPrice}
                        onChange={(e) => handleUpdateItem(item.id, 'unitPrice', e.target.value)}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-right text-xs font-semibold text-slate-900 focus:border-purple-400 focus:outline-none"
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-purple-300 bg-purple-50/40 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-50 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Bakery Item
                </button>
                <div className="text-right text-xs font-bold text-slate-800">
                  <div>
                    Subtotal:{' '}
                    <span className="text-purple-700">{formatBakeryMoney(subtotal, currency)}</span>
                  </div>
                  {taxPercent > 0 && (
                    <div className="text-[11px] font-semibold text-slate-500">
                      Total ({taxPercent}% tax): {formatBakeryMoney(grandTotal, currency)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Payment Details
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                    Payment Method
                  </label>
                  <input
                    type="text"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                    Bank Account
                  </label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                    Account Label 2
                  </label>
                  <input
                    type="text"
                    value={secondaryAccountLabel}
                    onChange={(e) => setSecondaryAccountLabel(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                    Account Value 2
                  </label>
                  <input
                    type="text"
                    value={secondaryAccountValue}
                    onChange={(e) => setSecondaryAccountValue(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Collapsible Bakery Profile & Branding */}
            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowBrandingPanel((open) => !open)}
                className="flex w-full items-center justify-between rounded-lg px-1 py-1.5 text-left text-xs font-bold text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                <span>Bakery Profile, Logo &amp; Social Footer</span>
                {showBrandingPanel ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showBrandingPanel && (
                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                      Enterprise Name (From)
                    </label>
                    <input
                      type="text"
                      value={profile.enterpriseName}
                      onChange={(e) => setProfile((p) => ({ ...p, enterpriseName: e.target.value }))}
                      className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Seal Script Text
                      </label>
                      <input
                        type="text"
                        value={profile.logoScriptLine}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, logoScriptLine: e.target.value }))
                        }
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Seal Subtitle
                      </label>
                      <input
                        type="text"
                        value={profile.logoSubLine}
                        onChange={(e) => setProfile((p) => ({ ...p, logoSubLine: e.target.value }))}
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
                        Use Script Seal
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
                      Upload Total Stamp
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

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Bakery Address
                      </label>
                      <input
                        type="text"
                        value={profile.fromAddress}
                        onChange={(e) => setProfile((p) => ({ ...p, fromAddress: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Bakery Email
                      </label>
                      <input
                        type="text"
                        value={profile.fromEmail}
                        onChange={(e) => setProfile((p) => ({ ...p, fromEmail: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                        Bakery Phone
                      </label>
                      <input
                        type="text"
                        value={profile.fromPhone}
                        onChange={(e) => setProfile((p) => ({ ...p, fromPhone: e.target.value }))}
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
                        Social Handle
                      </label>
                      <input
                        type="text"
                        value={profile.socialHandle}
                        onChange={(e) => setProfile((p) => ({ ...p, socialHandle: e.target.value }))}
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Single US Letter Page Preview */}
        <section className="xl:col-span-7">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
            <span>Single US Letter Page Preview (8.5&Prime; &times; 11&Prime;)</span>
            <span>{Math.round(previewScale * 100)}% fit</span>
          </div>

          <div ref={previewContainerRef} className="w-full overflow-hidden">
            <div
              className="francisca-print-sizer mx-auto"
              data-print-francisca-receipt="true"
              style={{
                width: `${760 * previewScale}px`,
                height: `${984 * previewScale}px`,
              }}
            >
              <div
                className="francisca-print-scaler"
                style={{
                  width: '760px',
                  height: '984px',
                  transform: `scale(${previewScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <div className="francisca-receipt-outer-frame">
                  <article className="francisca-receipt-sheet">
                    {/* Center Watercolor Layered Drip Cake Watermark */}
                    <WatercolorDripCakeWatermark />

                    {/* TOP HEADER: Calligraphy Title Left + Circular Pastel Seal Right */}
                    <div className="relative z-10 flex items-center justify-between">
                      <h1 className="francisca-doc-title pt-2">{documentHeading}</h1>

                      <div className="francisca-logo-badge shrink-0">
                        {profile.logoImageUrl ? (
                          <img
                            src={profile.logoImageUrl}
                            alt="Francisca Da Graca Bakery logo"
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <>
                            <span className="francisca-logo-script">
                              {profile.logoScriptLine}
                            </span>
                            <span className="francisca-logo-sub">{profile.logoSubLine}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* BILLED TO & FROM ROW */}
                    <div className="relative z-10 mt-5 grid grid-cols-2 gap-8">
                      <div>
                        <p className="francisca-party-label">Billed to:</p>
                        <p className="francisca-party-name mt-2">
                          {clientName.trim() || 'Valued Customer'}
                        </p>
                        {clientAddress.trim() && (
                          <p className="francisca-party-line">{clientAddress}</p>
                        )}
                        {clientEmail.trim() && (
                          <p className="francisca-party-line">{clientEmail}</p>
                        )}
                        {clientPhone.trim() && (
                          <p className="francisca-party-line">{clientPhone}</p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="francisca-party-label">From:</p>
                        <p className="francisca-party-name mt-2">{profile.enterpriseName}</p>
                        {profile.fromAddress.trim() && (
                          <p className="francisca-party-line">{profile.fromAddress}</p>
                        )}
                        {profile.fromEmail.trim() && (
                          <p className="francisca-party-line">{profile.fromEmail}</p>
                        )}
                        {profile.fromPhone.trim() && (
                          <p className="francisca-party-line">{profile.fromPhone}</p>
                        )}
                      </div>
                    </div>

                    {/* 3-COLUMN METADATA BAR */}
                    <div className="relative z-10 mt-5 francisca-box-border grid grid-cols-3 divide-x divide-[#e4e1e7] bg-white/60">
                      <div className="px-4 py-2.5">
                        <div className="francisca-meta-heading">{numberLabel}</div>
                        <div className="francisca-meta-value">{invoiceNumber || '0001'}</div>
                      </div>
                      <div className="px-4 py-2.5 text-center">
                        <div className="francisca-meta-heading">{dateLabel}</div>
                        <div className="francisca-meta-value">{formatSlashDate(invoiceDate)}</div>
                      </div>
                      <div className="px-4 py-2.5 text-right">
                        <div className="francisca-meta-heading">DUE DATE</div>
                        <div className="francisca-meta-value">{formatSlashDate(dueDate)}</div>
                      </div>
                    </div>

                    {/* ITEMS TABLE OVER WATERMARK */}
                    <div className="relative z-10 mt-4 francisca-box-border flex-1 flex flex-col">
                      <div className="grid grid-cols-12 border-b border-[#e4e1e7] px-4 py-2.5">
                        <div className="col-span-6 francisca-table-th">ITEM</div>
                        <div className="col-span-2 text-center francisca-table-th">QTY</div>
                        <div className="col-span-2 text-center francisca-table-th">PRICE</div>
                        <div className="col-span-2 text-right francisca-table-th">TOTAL</div>
                      </div>

                      <div
                        className={`flex-1 px-4 ${
                          items.length > 7
                            ? 'py-2 space-y-1.5'
                            : items.length > 5
                            ? 'py-2.5 space-y-2.5'
                            : 'py-3.5 space-y-3.5'
                        }`}
                      >
                        {items.length === 0 ? (
                          <p className="francisca-table-td py-6 text-center italic text-slate-400">
                            Add cake or pastry items on the left to populate this receipt.
                          </p>
                        ) : (
                          items.map((item) => (
                            <div
                              key={item.id}
                              className={`francisca-table-td grid grid-cols-12 items-baseline ${
                                items.length > 7 ? '!text-[0.69rem]' : ''
                              }`}
                            >
                              <div className="col-span-6 pr-2 break-words">
                                {item.description || 'Bakery Item'}
                              </div>
                              <div className="col-span-2 text-center tabular-nums">{item.qty}</div>
                              <div className="col-span-2 text-center tabular-nums">
                                {formatBakeryMoney(item.unitPrice, currency)}
                              </div>
                              <div className="col-span-2 text-right tabular-nums">
                                {formatBakeryMoney(item.qty * item.unitPrice, currency)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* PAYMENT & TOTALS 3x4 GRID */}
                    <div className="relative z-10 mt-4 francisca-box-border divide-y divide-[#e4e1e7] bg-white/55">
                      <div className="grid grid-cols-12 items-center">
                        <div className="col-span-3 px-3.5 py-2.5 francisca-table-th">
                          PAYMENT METHOD
                        </div>
                        <div className="col-span-5 px-3 py-2.5 francisca-table-td">
                          {paymentMethod}
                        </div>
                        <div className="col-span-2 border-l border-[#e4e1e7] px-3 py-2.5 text-center francisca-table-th">
                          SUBTOTAL
                        </div>
                        <div className="col-span-2 border-l border-[#e4e1e7] px-3.5 py-2.5 text-right francisca-table-td tabular-nums">
                          {formatBakeryMoney(subtotal, currency)}
                        </div>
                      </div>

                      <div className="grid grid-cols-12 items-center">
                        <div className="col-span-3 px-3.5 py-2.5 francisca-table-th">
                          BANK ACCOUNT
                        </div>
                        <div className="col-span-5 px-3 py-2.5 francisca-table-td break-all">
                          {bankAccount}
                        </div>
                        <div className="col-span-2 border-l border-[#e4e1e7] px-3 py-2.5 text-center francisca-table-th">
                          TAX ({taxPercent}%)
                        </div>
                        <div className="col-span-2 border-l border-[#e4e1e7] px-3.5 py-2.5 text-right francisca-table-td tabular-nums">
                          {formatBakeryMoney(taxAmount, currency)}
                        </div>
                      </div>

                      <div className="grid grid-cols-12 items-center">
                        <div className="col-span-3 px-3.5 py-2.5 francisca-table-th">
                          {secondaryAccountLabel || 'ACCOUNT'}
                        </div>
                        <div className="col-span-5 px-3 py-2.5 francisca-table-td break-all">
                          {secondaryAccountValue}
                        </div>
                        <div className="col-span-2 border-l border-[#e4e1e7] px-3 py-2.5 text-center francisca-table-th">
                          TOTAL
                        </div>
                        <div className="francisca-total-amount col-span-2 border-l border-[#e4e1e7] px-3.5 py-2.5 text-right text-[0.78rem] font-bold text-[#1e1e22] tabular-nums">
                          {formatBakeryMoney(grandTotal, currency)}
                          {profile.stampImageUrl && (
                            <img
                              src={profile.stampImageUrl}
                              alt=""
                              aria-hidden="true"
                              className="francisca-total-stamp"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* BOTTOM THANK YOU & SOCIAL FOOTER */}
                    <div className="relative z-10 mt-5 text-center space-y-3">
                      <p className="francisca-thank-you">{profile.thankYouText}</p>

                      <div className="flex items-center justify-center gap-3 pt-1">
                        {profile.website && (
                          <span className="francisca-footer-link">{profile.website}</span>
                        )}

                        <div className="flex items-center gap-1.5" aria-hidden="true">
                          {/* Mail / Web */}
                          <span className="francisca-social-pill">
                            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="5" width="18" height="14" rx="2" />
                              <path d="M3 7l9 6 9-6" />
                            </svg>
                          </span>
                          {/* Instagram */}
                          <span className="francisca-social-pill">
                            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="18" height="18" rx="5" />
                              <circle cx="12" cy="12" r="4" />
                              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                            </svg>
                          </span>
                          {/* Facebook */}
                          <span className="francisca-social-pill">
                            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor">
                              <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                            </svg>
                          </span>
                        </div>

                        {profile.socialHandle && (
                          <span className="francisca-footer-link">{profile.socialHandle}</span>
                        )}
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
