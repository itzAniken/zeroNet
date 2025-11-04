import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useWallet } from '@/contexts/WalletContext';
import { mockChain, Transaction } from '@/lib/mockChain';
import { TrendingUp, Pickaxe, Flame, Send, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { wallet, balance } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (wallet) {
      setTransactions(mockChain.getTransactions(wallet.id).slice(-10).reverse());
    }
  }, [wallet, balance]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'MINT': return 'text-accent';
      case 'BURN': return 'text-destructive';
      case 'TRANSFER': return 'text-primary';
      case 'TRADE': return 'text-blue-500';
      default: return 'text-muted-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'MINT': return Pickaxe;
      case 'BURN': return Flame;
      case 'TRANSFER': return Send;
      case 'TRADE': return TrendingUp;
      default: return ExternalLink;
    }
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your zeroNet wallet</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <div className="text-sm text-muted-foreground mb-1">Total Balance</div>
            <div className="text-3xl font-bold text-primary mb-1">{balance.toFixed(2)} DO2</div>
            <div className="text-sm text-muted-foreground">≈ ${(balance * 10.5).toFixed(2)} USD</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-muted-foreground mb-1">Wallet Address</div>
            <div className="text-sm font-mono mb-2 truncate">{wallet?.address}</div>
            <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(wallet?.address || '')}>
              Copy Address
            </Button>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-muted-foreground mb-1">Network</div>
            <div className="text-lg font-semibold mb-1">Mock Chain</div>
            <div className="flex items-center gap-2 text-sm text-accent">
              <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Connected
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-4 gap-4">
            <Link to="/mine" className="block">
              <Button className="w-full h-20 flex flex-col gap-2" variant="outline">
                <Pickaxe className="w-6 h-6" />
                Mine DO2
              </Button>
            </Link>
            <Link to="/burn" className="block">
              <Button className="w-full h-20 flex flex-col gap-2" variant="outline">
                <Flame className="w-6 h-6" />
                Burn DO2
              </Button>
            </Link>
            <Link to="/exchange" className="block">
              <Button className="w-full h-20 flex flex-col gap-2" variant="outline">
                <TrendingUp className="w-6 h-6" />
                Trade
              </Button>
            </Link>
            <Link to="/wallet" className="block">
              <Button className="w-full h-20 flex flex-col gap-2" variant="outline">
                <Send className="w-6 h-6" />
                Transfer
              </Button>
            </Link>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No transactions yet</p>
            ) : (
              transactions.map((tx) => {
                const Icon = getTypeIcon(tx.type);
                return (
                  <div key={tx.id} className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors">
                    <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center ${getTypeColor(tx.type)}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{tx.type}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${tx.fromWalletId === wallet?.id ? 'text-destructive' : 'text-accent'}`}>
                        {tx.fromWalletId === wallet?.id ? '-' : '+'}{tx.amount.toFixed(2)} DO2
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">
                        {tx.hash.substring(0, 8)}...
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
