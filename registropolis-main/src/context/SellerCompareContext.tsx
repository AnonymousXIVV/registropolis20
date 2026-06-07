import React, { createContext, useContext, useState, useCallback } from 'react';
import { MarketplaceListing, SELLER_METADATA } from '@/data/marketplaceData';

export interface PinnedSeller {
  name: string;
  verified: boolean;
  rating: number;
  listings: MarketplaceListing[];
  meta: { memberSince: string; responseTime: string; totalSales: number; bio: string };
}

interface SellerCompareContextValue {
  pinned: PinnedSeller[];
  pin: (seller: PinnedSeller) => void;
  unpin: (name: string) => void;
  isPinned: (name: string) => boolean;
  clear: () => void;
}

const SellerCompareContext = createContext<SellerCompareContextValue>({
  pinned: [],
  pin: () => {},
  unpin: () => {},
  isPinned: () => false,
  clear: () => {},
});

export function SellerCompareProvider({ children }: { children: React.ReactNode }) {
  const [pinned, setPinned] = useState<PinnedSeller[]>([]);

  const pin = useCallback((seller: PinnedSeller) => {
    setPinned(prev => {
      if (prev.some(s => s.name === seller.name)) return prev;
      if (prev.length >= 2) return [prev[1], seller];
      return [...prev, seller];
    });
  }, []);

  const unpin = useCallback((name: string) => {
    setPinned(prev => prev.filter(s => s.name !== name));
  }, []);

  const isPinned = useCallback((name: string) =>
    pinned.some(s => s.name === name), [pinned]);

  const clear = useCallback(() => setPinned([]), []);

  return (
    <SellerCompareContext.Provider value={{ pinned, pin, unpin, isPinned, clear }}>
      {children}
    </SellerCompareContext.Provider>
  );
}

export function useSellerCompare() { return useContext(SellerCompareContext); }

export function buildPinnedSeller(name: string, listings: MarketplaceListing[]): PinnedSeller {
  const sellerListings = listings.filter(l => l.seller === name);
  const rating = sellerListings.length > 0
    ? sellerListings.reduce((s, l) => s + l.sellerRating, 0) / sellerListings.length
    : 4.8;
  const verified = sellerListings.some(l => l.verified);
  const meta = SELLER_METADATA[name] ?? {
    memberSince: 'Jan 2022', responseTime: '< 1 hour', totalSales: sellerListings.length * 6, bio: '',
  };
  return { name, verified, rating, listings: sellerListings, meta };
}
