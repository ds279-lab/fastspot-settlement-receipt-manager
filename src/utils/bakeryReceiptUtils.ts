import { useEffect, useRef, useState } from 'react';

export type BakeryCurrency = 'USD' | 'UGX' | 'DZD' | 'EUR';

export const formatBakeryMoney = (amount: number, currency: BakeryCurrency): string => {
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

export const formatSlashDate = (isoDate: string): string => {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  return `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`;
};

export const getTodayIsoDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysIsoDate = (isoDate: string, days: number): string => {
  const parts = isoDate.split('-').map(Number);
  const base =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
  base.setDate(base.getDate() + days);
  const year = base.getFullYear();
  const month = String(base.getMonth() + 1).padStart(2, '0');
  const day = String(base.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const sanitizeFilenamePart = (value: string): string =>
  value.replace(/[\\/:*?"<>|]/g, '-').trim();

export const useLetterPreviewScale = (canonicalWidth = 760) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScale = () => {
      const availableWidth = container.clientWidth;
      if (availableWidth > 0) {
        setScale(Math.min(1, availableWidth / canonicalWidth));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(container);
    return () => observer.disconnect();
  }, [canonicalWidth]);

  return { containerRef, scale };
};

export const usePrintDocumentTitle = (printTitle: string) => {
  const savedTitleRef = useRef<string | null>(null);

  useEffect(() => {
    const handleBeforePrint = () => {
      if (savedTitleRef.current === null) {
        savedTitleRef.current = document.title;
      }
      document.title = printTitle;
    };

    const handleAfterPrint = () => {
      if (savedTitleRef.current !== null) {
        document.title = savedTitleRef.current;
        savedTitleRef.current = null;
      }
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      handleAfterPrint();
    };
  }, [printTitle]);

  const triggerSingleLetterPrint = (bodyClassName: string) => {
    if (savedTitleRef.current === null) {
      savedTitleRef.current = document.title;
    }
    const pageStyle = document.createElement('style');
    pageStyle.textContent = '@page { size: letter portrait; margin: 0.25in; }';
    let cleanedUp = false;

    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      document.body.classList.remove(bodyClassName);
      if (savedTitleRef.current !== null) {
        document.title = savedTitleRef.current;
        savedTitleRef.current = null;
      }
      window.removeEventListener('afterprint', cleanup);
      pageStyle.remove();
    };

    document.title = printTitle;
    document.body.classList.add(bodyClassName);
    document.head.appendChild(pageStyle);
    window.addEventListener('afterprint', cleanup, { once: true });

    try {
      window.print();
    } catch (error) {
      cleanup();
      console.error('Failed to print receipt:', error);
    }
  };

  return { triggerSingleLetterPrint };
};
