import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

export interface ListingChatInfo {
  listingId: string;
  listingTitle: string;
  listingPrice: string;
  listingImage?: string;
  listingCategory: string;
  sellerName: string;
  sellerAvatar?: string;
  triggerOffer?: boolean;
}

interface ChatContextType {
  pendingChat: ListingChatInfo | null;
  openChatWithListing: (info: ListingChatInfo) => void;
  clearPendingChat: () => void;
  unreadByListing: Record<string, number>;
  getUnreadForListing: (listingId: string, category: string) => number;
  markListingRead: (listingId: string, category: string) => void;
  setListingUnread: (listingId: string, category: string, count: number) => void;
  incrementListingUnread: (listingId: string, category: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const listingKey = (listingId: string, category: string) =>
  `${category}-${listingId}`;

const INITIAL_UNREAD: Record<string, number> = {
  'Marketplace-1': 2,
  'Marketplace-3': 1,
  'Real Estate-2': 3,
  'Jobs-1': 1,
  'Events-3': 2,
  'Transport-2': 1,
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [pendingChat, setPendingChat] = useState<ListingChatInfo | null>(null);
  const [unreadByListing, setUnreadByListing] = useState<Record<string, number>>(INITIAL_UNREAD);
  const navigate = useNavigate();

  const getUnreadForListing = useCallback((listingId: string, category: string) => {
    return unreadByListing[listingKey(listingId, category)] ?? 0;
  }, [unreadByListing]);

  const markListingRead = useCallback((listingId: string, category: string) => {
    setUnreadByListing(prev => {
      const key = listingKey(listingId, category);
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const setListingUnread = useCallback((listingId: string, category: string, count: number) => {
    setUnreadByListing(prev => ({
      ...prev,
      [listingKey(listingId, category)]: count,
    }));
  }, []);

  const incrementListingUnread = useCallback((listingId: string, category: string) => {
    setUnreadByListing(prev => {
      const key = listingKey(listingId, category);
      return { ...prev, [key]: (prev[key] ?? 0) + 1 };
    });
  }, []);

  const openChatWithListing = useCallback((info: ListingChatInfo) => {
    setPendingChat(info);
    markListingRead(info.listingId, info.listingCategory);
    navigate('/dashboard/messages');
  }, [navigate, markListingRead]);

  const clearPendingChat = useCallback(() => {
    setPendingChat(null);
  }, []);

  return (
    <ChatContext.Provider value={{
      pendingChat,
      openChatWithListing,
      clearPendingChat,
      unreadByListing,
      getUnreadForListing,
      markListingRead,
      setListingUnread,
      incrementListingUnread,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChatContext must be used within ChatProvider');
  return ctx;
};
