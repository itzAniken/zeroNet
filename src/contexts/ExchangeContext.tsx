import React, { createContext, useContext, useState, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { useWallet } from './WalletContext';

export interface Order {
  id: string;
  walletId: string;
  side: 'BUY' | 'SELL';
  price: number;
  qty: number;
  filledQty: number;
  status: 'OPEN' | 'PARTIAL' | 'FILLED' | 'CANCELLED';
  createdAt: Date;
}

export interface Trade {
  id: string;
  buyOrderId: string;
  sellOrderId: string;
  price: number;
  qty: number;
  takerSide: 'BUY' | 'SELL';
  createdAt: Date;
}

interface ExchangeContextType {
  orders: Order[];
  trades: Trade[];
  lastPrice: number;
  createOrder: (side: 'BUY' | 'SELL', price: number, qty: number) => void;
  cancelOrder: (orderId: string) => void;
}

const ExchangeContext = createContext<ExchangeContextType | undefined>(undefined);

export const ExchangeProvider = ({ children }: { children: ReactNode }) => {
  const { wallet, balance, refreshBalance } = useWallet();
  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = localStorage.getItem('orders');
    return stored ? JSON.parse(stored).map((o: any) => ({ ...o, createdAt: new Date(o.createdAt) })) : [];
  });
  const [trades, setTrades] = useState<Trade[]>(() => {
    const stored = localStorage.getItem('trades');
    return stored ? JSON.parse(stored).map((t: any) => ({ ...t, createdAt: new Date(t.createdAt) })) : [];
  });
  const [lastPrice, setLastPrice] = useState(10.5);

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('orders', JSON.stringify(newOrders));
  };

  const saveTrades = (newTrades: Trade[]) => {
    setTrades(newTrades);
    localStorage.setItem('trades', JSON.stringify(newTrades));
  };

  const matchOrders = (newOrder: Order) => {
    const ordersCopy = [...orders, newOrder];
    const tradesCopy = [...trades];
    let updatedOrder = { ...newOrder };

    // Get opposite side orders
    const oppositeOrders = ordersCopy
      .filter(o => o.side !== newOrder.side && o.status !== 'FILLED' && o.status !== 'CANCELLED')
      .sort((a, b) => {
        // Sort by price (best price first)
        if (newOrder.side === 'BUY') {
          return a.price - b.price; // For buy orders, match with cheapest sells
        } else {
          return b.price - a.price; // For sell orders, match with highest buys
        }
      });

    for (const oppositeOrder of oppositeOrders) {
      if (updatedOrder.filledQty >= updatedOrder.qty) break;

      // Check if prices match
      const canMatch = newOrder.side === 'BUY' 
        ? newOrder.price >= oppositeOrder.price 
        : newOrder.price <= oppositeOrder.price;

      if (!canMatch) continue;

      const remainingQty = updatedOrder.qty - updatedOrder.filledQty;
      const oppositeRemainingQty = oppositeOrder.qty - oppositeOrder.filledQty;
      const matchQty = Math.min(remainingQty, oppositeRemainingQty);

      // Create trade
      const trade: Trade = {
        id: uuidv4(),
        buyOrderId: newOrder.side === 'BUY' ? updatedOrder.id : oppositeOrder.id,
        sellOrderId: newOrder.side === 'SELL' ? updatedOrder.id : oppositeOrder.id,
        price: oppositeOrder.price,
        qty: matchQty,
        takerSide: newOrder.side,
        createdAt: new Date()
      };
      tradesCopy.push(trade);

      // Update orders
      updatedOrder.filledQty += matchQty;
      oppositeOrder.filledQty += matchQty;

      if (updatedOrder.filledQty >= updatedOrder.qty) {
        updatedOrder.status = 'FILLED';
      } else if (updatedOrder.filledQty > 0) {
        updatedOrder.status = 'PARTIAL';
      }

      if (oppositeOrder.filledQty >= oppositeOrder.qty) {
        oppositeOrder.status = 'FILLED';
      } else if (oppositeOrder.filledQty > 0) {
        oppositeOrder.status = 'PARTIAL';
      }

      setLastPrice(oppositeOrder.price);
    }

    const finalOrders = ordersCopy.map(o => 
      o.id === updatedOrder.id ? updatedOrder : o
    );

    saveOrders(finalOrders);
    saveTrades(tradesCopy);
    refreshBalance();

    if (updatedOrder.filledQty > 0) {
      toast.success(`Order ${updatedOrder.status.toLowerCase()}: ${updatedOrder.filledQty.toFixed(2)} / ${updatedOrder.qty.toFixed(2)} DO2`);
    }
  };

  const createOrder = (side: 'BUY' | 'SELL', price: number, qty: number) => {
    if (!wallet) {
      toast.error('No wallet connected');
      return;
    }

    // Validate balance for sell orders
    if (side === 'SELL' && balance < qty) {
      toast.error('Insufficient DO2 balance');
      return;
    }

    const order: Order = {
      id: uuidv4(),
      walletId: wallet.id,
      side,
      price,
      qty,
      filledQty: 0,
      status: 'OPEN',
      createdAt: new Date()
    };

    matchOrders(order);
  };

  const cancelOrder = (orderId: string) => {
    const updatedOrders = orders.map(o => 
      o.id === orderId ? { ...o, status: 'CANCELLED' as const } : o
    );
    saveOrders(updatedOrders);
    toast.success('Order cancelled');
  };

  return (
    <ExchangeContext.Provider value={{ orders, trades, lastPrice, createOrder, cancelOrder }}>
      {children}
    </ExchangeContext.Provider>
  );
};

export const useExchange = () => {
  const context = useContext(ExchangeContext);
  if (!context) {
    throw new Error('useExchange must be used within ExchangeProvider');
  }
  return context;
};
