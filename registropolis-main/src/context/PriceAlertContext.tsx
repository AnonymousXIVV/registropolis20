import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { toast } from 'sonner';

export interface WatchedListing {
  watchId: string;
  listingId: string;
  section: string;
  title: string;
  image: string;
  seller: string;
  originalPrice: number;
  watchedPrice: number;
  currentPrice: number;
  watchedAt: number;
  hasAlert: boolean;
}

interface PriceAlertContextType {
  watchedListings: WatchedListing[];
  totalAlerts: number;
  isWatched: (section: string, listingId: string) => boolean;
  addWatch: (section: string, listing: { id: string; title: string; image: string; seller: string; price: number }) => void;
  removeWatch: (section: string, listingId: string) => void;
  clearAlert: (watchId: string) => void;
  clearAllAlerts: () => void;
}

const PriceAlertContext = createContext<PriceAlertContextType>({
  watchedListings: [],
  totalAlerts: 0,
  isWatched: () => false,
  addWatch: () => {},
  removeWatch: () => {},
  clearAlert: () => {},
  clearAllAlerts: () => {},
});

export const usePriceAlerts = () => useContext(PriceAlertContext);

const STORAGE_KEY = 'buzzer_price_alerts';

function loadFromStorage(): WatchedListing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items: WatchedListing[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export const PriceAlertProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [watchedListings, setWatchedListings] = useState<WatchedListing[]>(loadFromStorage);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const watchedRef = useRef<WatchedListing[]>(watchedListings);

  useEffect(() => {
    watchedRef.current = watchedListings;
    saveToStorage(watchedListings);
  }, [watchedListings]);

  const simulateDrop = useCallback(() => {
    const eligible = watchedRef.current.filter(w => !w.hasAlert && w.currentPrice > 10);
    if (eligible.length === 0) return;

    const target = eligible[Math.floor(Math.random() * eligible.length)];
    const dropPct = 0.05 + Math.random() * 0.12;
    const newPrice = Math.round(target.currentPrice * (1 - dropPct));
    const saved = target.currentPrice - newPrice;

    setWatchedListings(prev =>
      prev.map(w =>
        w.watchId === target.watchId
          ? { ...w, currentPrice: newPrice, hasAlert: true }
          : w
      )
    );

    toast(`Price drop on ${target.title}`, {
      description: `Now $${newPrice.toLocaleString()} — you save $${saved.toLocaleString()}!`,
      icon: '📉',
      duration: 6000,
      position: 'top-right',
    });
  }, []);

  useEffect(() => {
    const initial = 25000 + Math.random() * 15000;
    const seed = setTimeout(() => {
      simulateDrop();
      intervalRef.current = setInterval(simulateDrop, 30000 + Math.random() * 20000);
    }, initial);

    return () => {
      clearTimeout(seed);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [simulateDrop]);

  const isWatched = useCallback((section: string, listingId: string) => {
    return watchedRef.current.some(w => w.section === section && w.listingId === listingId);
  }, []);

  const addWatch = useCallback((
    section: string,
    listing: { id: string; title: string; image: string; seller: string; price: number }
  ) => {
    if (watchedRef.current.some(w => w.section === section && w.listingId === listing.id)) return;

    const newWatch: WatchedListing = {
      watchId: `watch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      listingId: listing.id,
      section,
      title: listing.title,
      image: listing.image,
      seller: listing.seller,
      originalPrice: listing.price,
      watchedPrice: listing.price,
      currentPrice: listing.price,
      watchedAt: Date.now(),
      hasAlert: false,
    };

    setWatchedListings(prev => [newWatch, ...prev]);
    toast(`Watching "${listing.title}"`, {
      description: "We'll notify you if the price drops.",
      icon: '🔔',
      duration: 3500,
      position: 'top-right',
    });
  }, []);

  const removeWatch = useCallback((section: string, listingId: string) => {
    setWatchedListings(prev => prev.filter(w => !(w.section === section && w.listingId === listingId)));
  }, []);

  const clearAlert = useCallback((watchId: string) => {
    setWatchedListings(prev => prev.map(w => w.watchId === watchId ? { ...w, hasAlert: false } : w));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setWatchedListings(prev => prev.map(w => ({ ...w, hasAlert: false })));
  }, []);

  const totalAlerts = watchedListings.filter(w => w.hasAlert).length;

  return (
    <PriceAlertContext.Provider value={{
      watchedListings, totalAlerts,
      isWatched, addWatch, removeWatch,
      clearAlert, clearAllAlerts,
    }}>
      {children}
    </PriceAlertContext.Provider>
  );
};
