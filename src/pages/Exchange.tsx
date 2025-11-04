import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWallet } from '@/contexts/WalletContext';
import { useExchange } from '@/contexts/ExchangeContext';
import { TrendingUp, TrendingDown } from 'lucide-react';

const Exchange = () => {
  const { wallet, balance } = useWallet();
  const { orders, trades, lastPrice, createOrder, cancelOrder } = useExchange();
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');

  const myOrders = orders.filter(o => o.walletId === wallet?.id && o.status !== 'FILLED' && o.status !== 'CANCELLED');
  
  const buyOrders = orders
    .filter(o => o.side === 'BUY' && o.status !== 'FILLED' && o.status !== 'CANCELLED')
    .sort((a, b) => b.price - a.price)
    .slice(0, 10);
    
  const sellOrders = orders
    .filter(o => o.side === 'SELL' && o.status !== 'FILLED' && o.status !== 'CANCELLED')
    .sort((a, b) => a.price - b.price)
    .slice(0, 10);

  const recentTrades = trades.slice(-10).reverse();

  const handleCreateOrder = () => {
    const p = parseFloat(price);
    const q = parseFloat(qty);
    
    if (isNaN(p) || p <= 0 || isNaN(q) || q <= 0) {
      return;
    }

    createOrder(side, p, q);
    setPrice('');
    setQty('');
  };

  const estimatedTotal = (parseFloat(price) || 0) * (parseFloat(qty) || 0);

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Exchange</h1>
            <p className="text-muted-foreground">P2P carbon credit trading</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground mb-1">Last Price</div>
            <div className="text-3xl font-bold text-primary">${lastPrice.toFixed(2)}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Book & Trades */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <Tabs defaultValue="orderbook">
                <TabsList className="mb-6">
                  <TabsTrigger value="orderbook">Order Book</TabsTrigger>
                  <TabsTrigger value="trades">Recent Trades</TabsTrigger>
                </TabsList>

                <TabsContent value="orderbook" className="space-y-6">
                  {/* Sell Orders */}
                  <div>
                    <div className="text-sm font-semibold mb-3 text-destructive">Sell Orders</div>
                    <div className="space-y-1">
                      {sellOrders.length === 0 ? (
                        <div className="text-center text-muted-foreground py-4 text-sm">No sell orders</div>
                      ) : (
                        sellOrders.map((order) => (
                          <div key={order.id} className="flex justify-between text-sm p-2 rounded hover:bg-muted">
                            <span className="text-destructive font-mono">${order.price.toFixed(2)}</span>
                            <span className="text-muted-foreground">{(order.qty - order.filledQty).toFixed(2)} DO2</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Spread */}
                  <div className="py-3 border-y border-border">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Spread</span>
                      <span className="text-2xl font-bold text-primary">${lastPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Buy Orders */}
                  <div>
                    <div className="text-sm font-semibold mb-3 text-accent">Buy Orders</div>
                    <div className="space-y-1">
                      {buyOrders.length === 0 ? (
                        <div className="text-center text-muted-foreground py-4 text-sm">No buy orders</div>
                      ) : (
                        buyOrders.map((order) => (
                          <div key={order.id} className="flex justify-between text-sm p-2 rounded hover:bg-muted">
                            <span className="text-accent font-mono">${order.price.toFixed(2)}</span>
                            <span className="text-muted-foreground">{(order.qty - order.filledQty).toFixed(2)} DO2</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="trades">
                  <div className="space-y-2">
                    {recentTrades.length === 0 ? (
                      <div className="text-center text-muted-foreground py-12">No trades yet</div>
                    ) : (
                      recentTrades.map((trade) => (
                        <div key={trade.id} className="flex justify-between items-center p-3 rounded-xl border border-border">
                          <div className="flex items-center gap-3">
                            {trade.takerSide === 'BUY' ? (
                              <TrendingUp className="w-5 h-5 text-accent" />
                            ) : (
                              <TrendingDown className="w-5 h-5 text-destructive" />
                            )}
                            <div>
                              <div className="font-semibold">${trade.price.toFixed(2)}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(trade.createdAt).toLocaleTimeString()}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold">{trade.qty.toFixed(2)} DO2</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>

            {/* My Orders */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">My Orders</h2>
              <div className="space-y-2">
                {myOrders.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">No open orders</div>
                ) : (
                  myOrders.map((order) => (
                    <div key={order.id} className="flex justify-between items-center p-4 rounded-xl border border-border">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            order.side === 'BUY' ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'
                          }`}>
                            {order.side}
                          </span>
                          <span className="font-mono">${order.price.toFixed(2)}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {order.filledQty.toFixed(2)} / {order.qty.toFixed(2)} DO2
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => cancelOrder(order.id)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Order Ticket */}
          <div>
            <Card className="p-6 sticky top-8">
              <h2 className="text-xl font-semibold mb-6">Place Order</h2>

              <Tabs value={side} onValueChange={(v) => setSide(v as 'BUY' | 'SELL')} className="mb-6">
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="BUY">Buy</TabsTrigger>
                  <TabsTrigger value="SELL">Sell</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-4 mb-6">
                <div>
                  <Label htmlFor="price">Price (USD)</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    step="0.01"
                    min="0"
                  />
                </div>

                <div>
                  <Label htmlFor="qty">Quantity (DO2)</Label>
                  <Input
                    id="qty"
                    type="number"
                    placeholder="0.00"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    step="0.01"
                    min="0"
                  />
                  {side === 'SELL' && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Available: {balance.toFixed(2)} DO2
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-muted">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Estimated Total</span>
                    <span className="text-lg font-bold">${estimatedTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleCreateOrder}
                disabled={!price || !qty}
                className="w-full"
                size="lg"
                variant={side === 'BUY' ? 'default' : 'destructive'}
              >
                {side === 'BUY' ? 'Place Buy Order' : 'Place Sell Order'}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Exchange;
