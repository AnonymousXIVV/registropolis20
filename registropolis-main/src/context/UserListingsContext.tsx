import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { listingsAPI } from '@/services/listingsService';
import { toast } from 'sonner';

export type ListingSection = 'marketplace' | 'job' | 'service' | 'real-estate' | 'transport' | 'event';
export type ListingStatus = 'active' | 'paused' | 'sold';

export interface UserListing {
  id: string;
  section: ListingSection;
  data: any;
  createdAt: Date;
  status: ListingStatus;
  userId?: string;
}

interface UserListingsContextValue {
  listings: UserListing[];
  addListing: (section: ListingSection, data: any) => void;
  removeListing: (id: string) => void;
  updateListing: (id: string, data: any) => void;
  setListingStatus: (id: string, status: ListingStatus) => void;
  getListingsForSection: (section: ListingSection) => any[];
  totalCount: number;
}

const UserListingsContext = createContext<UserListingsContextValue>({
  listings: [],
  addListing: () => {},
  removeListing: () => {},
  updateListing: () => {},
  setListingStatus: () => {},
  getListingsForSection: () => [],
  totalCount: 0,
});

function fromAPI(l: any): UserListing {
  return {
    id: l.id,
    section: l.section as ListingSection,
    data: l.data,
    createdAt: new Date(l.createdAt),
    status: (l.status ?? 'active') as ListingStatus,
    userId: l.userId,
  };
}

export const UserListingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [allListings, setAllListings] = useState<UserListing[]>([]);

  useEffect(() => {
    let cancelled = false;
    listingsAPI.getAll()
      .then(({ listings }) => {
        if (!cancelled) setAllListings(listings.map(fromAPI));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const listings = useMemo(
    () => allListings.filter(l => l.userId === user?.id),
    [allListings, user?.id],
  );

  const addListing = useCallback((section: ListingSection, data: any) => {
    const id = data.id ?? `lst_${Date.now()}`;
    const optimistic: UserListing = {
      id,
      section,
      data: { ...data, id },
      createdAt: new Date(),
      status: 'active',
      userId: user?.id,
    };
    setAllListings(prev => [optimistic, ...prev]);

    if (!user?.id) return;
    listingsAPI.create(section, { ...data, id }, user.id)
      .then(({ listing }) => {
        setAllListings(prev => prev.map(l => l.id === id ? fromAPI(listing) : l));
      })
      .catch(() => {
        toast.error('Could not save listing to server — it may disappear on refresh');
      });
  }, [user?.id]);

  const removeListing = useCallback((id: string) => {
    setAllListings(prev => prev.filter(l => l.id !== id));
    listingsAPI.remove(id).catch(() => {});
  }, []);

  const updateListing = useCallback((id: string, data: any) => {
    setAllListings(prev => prev.map(l => l.id === id ? { ...l, data } : l));
    listingsAPI.update(id, data).catch(() => {});
  }, []);

  const setListingStatus = useCallback((id: string, status: ListingStatus) => {
    setAllListings(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    listingsAPI.setStatus(id, status).catch(() => {});
  }, []);

  const getListingsForSection = useCallback(
    (section: ListingSection) =>
      allListings.filter(l => l.section === section && l.status !== 'paused').map(l => l.data),
    [allListings],
  );

  const value = useMemo(() => ({
    listings,
    addListing,
    removeListing,
    updateListing,
    setListingStatus,
    getListingsForSection,
    totalCount: listings.length,
  }), [listings, addListing, removeListing, updateListing, setListingStatus, getListingsForSection]);

  return (
    <UserListingsContext.Provider value={value}>
      {children}
    </UserListingsContext.Provider>
  );
};

export const useUserListings = () => useContext(UserListingsContext);
