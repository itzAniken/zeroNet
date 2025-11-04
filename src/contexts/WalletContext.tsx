import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockChain, MockWallet } from '@/lib/mockChain';
import { toast } from 'sonner';

interface WalletContextType {
  wallet: MockWallet | null;
  balance: number;
  createWallet: () => void;
  mine: (amount: number, reason: string) => void;
  burn: (amount: number, metadata: Record<string, any>) => void;
  transfer: (toWalletId: string, amount: number) => void;
  refreshBalance: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [wallet, setWallet] = useState<MockWallet | null>(null);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    // Load wallet from localStorage
    const storedWalletId = localStorage.getItem('currentWalletId');
    if (storedWalletId) {
      const w = mockChain.getWallet(storedWalletId);
      if (w) {
        setWallet(w);
        setBalance(mockChain.getBalance(storedWalletId, 'DO2'));
      }
    }
  }, []);

  const createWallet = () => {
    const newWallet = mockChain.generateAddress();
    setWallet(newWallet);
    localStorage.setItem('currentWalletId', newWallet.id);
    
    // Airdrop initial tokens
    mockChain.mintDO2(newWallet.id, 100, 'Initial airdrop');
    setBalance(100);
    
    toast.success('Wallet created! You received 100 DO2 as welcome bonus.');
  };

  const mine = (amount: number, reason: string) => {
    if (!wallet) {
      toast.error('No wallet connected');
      return;
    }
    
    mockChain.mintDO2(wallet.id, amount, reason);
    refreshBalance();
    toast.success(`Mined ${amount.toFixed(2)} DO2`);
  };

  const burn = (amount: number, metadata: Record<string, any>) => {
    if (!wallet) {
      toast.error('No wallet connected');
      return;
    }

    mockChain.burnDO2(wallet.id, amount, metadata);
    refreshBalance();
    toast.success(`Burned ${amount.toFixed(2)} DO2`);
  };

  const transfer = (toWalletId: string, amount: number) => {
    if (!wallet) {
      toast.error('No wallet connected');
      return;
    }

    try {
      mockChain.transferDO2(wallet.id, toWalletId, amount);
      refreshBalance();
      toast.success(`Transferred ${amount.toFixed(2)} DO2`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const refreshBalance = () => {
    if (wallet) {
      setBalance(mockChain.getBalance(wallet.id, 'DO2'));
    }
  };

  return (
    <WalletContext.Provider value={{ wallet, balance, createWallet, mine, burn, transfer, refreshBalance }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};
