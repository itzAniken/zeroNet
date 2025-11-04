import { v4 as uuidv4 } from 'uuid';

export interface MockWallet {
  id: string;
  address: string;
  publicKey: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  hash: string;
  type: 'MINT' | 'BURN' | 'TRANSFER' | 'TRADE';
  fromWalletId?: string;
  toWalletId?: string;
  tokenId: string;
  amount: number;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Balance {
  walletId: string;
  tokenId: string;
  amount: number;
}

export class MockChain {
  private transactions: Transaction[] = [];
  private wallets: Map<string, MockWallet> = new Map();
  private balances: Map<string, number> = new Map();

  constructor() {
    // Load from localStorage if available
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem('mockChain');
      if (stored) {
        const data = JSON.parse(stored);
        this.transactions = data.transactions.map((tx: any) => ({
          ...tx,
          createdAt: new Date(tx.createdAt)
        }));
        this.wallets = new Map(data.wallets);
        this.balances = new Map(data.balances);
      }
    } catch (error) {
      console.error('Failed to load mock chain:', error);
    }
  }

  private saveToStorage() {
    try {
      const data = {
        transactions: this.transactions,
        wallets: Array.from(this.wallets.entries()),
        balances: Array.from(this.balances.entries())
      };
      localStorage.setItem('mockChain', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save mock chain:', error);
    }
  }

  generateAddress(): MockWallet {
    const id = uuidv4();
    const address = `0x${Array.from({ length: 40 }, () => 
      Math.floor(Math.random() * 16).toString(16)).join('')}`;
    const publicKey = `04${Array.from({ length: 128 }, () => 
      Math.floor(Math.random() * 16).toString(16)).join('')}`;
    
    const wallet: MockWallet = {
      id,
      address,
      publicKey,
      createdAt: new Date()
    };
    
    this.wallets.set(id, wallet);
    this.saveToStorage();
    return wallet;
  }

  getWallet(walletId: string): MockWallet | undefined {
    return this.wallets.get(walletId);
  }

  hash(obj: any): string {
    const str = JSON.stringify(obj);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(16, '0');
  }

  mintDO2(walletId: string, amount: number, reason?: string): Transaction {
    const tx: Transaction = {
      id: uuidv4(),
      hash: this.hash({ walletId, amount, reason, timestamp: Date.now() }),
      type: 'MINT',
      toWalletId: walletId,
      tokenId: 'DO2',
      amount,
      metadata: { reason },
      createdAt: new Date()
    };

    this.transactions.push(tx);
    this.updateBalance(walletId, 'DO2', amount);
    this.saveToStorage();
    return tx;
  }

  burnDO2(walletId: string, amount: number, metadata?: Record<string, any>): Transaction {
    // Allow burning even with insufficient balance (creates carbon debt)
    const tx: Transaction = {
      id: uuidv4(),
      hash: this.hash({ walletId, amount, metadata, timestamp: Date.now() }),
      type: 'BURN',
      fromWalletId: walletId,
      tokenId: 'DO2',
      amount,
      metadata,
      createdAt: new Date()
    };

    this.transactions.push(tx);
    this.updateBalance(walletId, 'DO2', -amount);
    this.saveToStorage();
    return tx;
  }

  transferDO2(fromWalletId: string, toWalletId: string, amount: number): Transaction {
    const balance = this.getBalance(fromWalletId, 'DO2');
    if (balance < amount) {
      throw new Error('Insufficient balance');
    }

    const tx: Transaction = {
      id: uuidv4(),
      hash: this.hash({ fromWalletId, toWalletId, amount, timestamp: Date.now() }),
      type: 'TRANSFER',
      fromWalletId,
      toWalletId,
      tokenId: 'DO2',
      amount,
      createdAt: new Date()
    };

    this.transactions.push(tx);
    this.updateBalance(fromWalletId, 'DO2', -amount);
    this.updateBalance(toWalletId, 'DO2', amount);
    this.saveToStorage();
    return tx;
  }

  private updateBalance(walletId: string, tokenId: string, delta: number) {
    const key = `${walletId}:${tokenId}`;
    const current = this.balances.get(key) || 0;
    this.balances.set(key, current + delta); // Allow negative balances for carbon debt
  }

  getBalance(walletId: string, tokenId: string): number {
    const key = `${walletId}:${tokenId}`;
    return this.balances.get(key) || 0;
  }

  getTransactions(walletId?: string): Transaction[] {
    if (!walletId) return this.transactions;
    
    return this.transactions.filter(tx => 
      tx.fromWalletId === walletId || tx.toWalletId === walletId
    );
  }

  getAllWallets(): MockWallet[] {
    return Array.from(this.wallets.values());
  }
}

export const mockChain = new MockChain();
