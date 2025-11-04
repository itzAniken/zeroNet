import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/contexts/WalletContext';
import { Copy, ExternalLink, QrCode } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const Wallet = () => {
  const { wallet, balance, transfer } = useWallet();
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const handleTransfer = () => {
    const qty = parseFloat(amount);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Invalid amount');
      return;
    }
    if (!toAddress) {
      toast.error('Please enter recipient address');
      return;
    }
    // For demo, just show toast (no real transfer to external addresses)
    toast.info('Transfer simulated (demo only)');
    setToAddress('');
    setAmount('');
  };

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Wallet</h1>
          <p className="text-muted-foreground">Manage your DO2 tokens</p>
        </div>

        {/* Wallet Info */}
        <Card className="p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Wallet Address</div>
              <div className="font-mono text-sm mb-2">{wallet?.address}</div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(wallet?.address || '')}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Address
              </Button>
            </div>
            <div className="w-32 h-32 bg-muted rounded-xl flex items-center justify-center">
              <QrCode className="w-16 h-16 text-muted-foreground" />
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <div className="text-sm text-muted-foreground mb-1">Public Key</div>
            <div className="font-mono text-xs text-muted-foreground break-all">
              {wallet?.publicKey}
            </div>
          </div>
        </Card>

        {/* Balance */}
        <Card className="p-6 mb-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <div className="text-sm text-muted-foreground mb-2">Total Balance</div>
          <div className="text-4xl font-bold text-primary mb-2">{balance.toFixed(2)} DO2</div>
          <div className="text-lg text-muted-foreground">≈ ${(balance * 10.5).toFixed(2)} USD</div>
        </Card>

        {/* Transfer */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Transfer DO2</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="toAddress">Recipient Address</Label>
              <Input
                id="toAddress"
                placeholder="0x..."
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                className="font-mono"
              />
            </div>
            <div>
              <Label htmlFor="amount">Amount (DO2)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                step="0.01"
                min="0"
                max={balance}
              />
              <div className="text-xs text-muted-foreground mt-1">
                Available: {balance.toFixed(2)} DO2
              </div>
            </div>
            <Button onClick={handleTransfer} className="w-full" disabled={!toAddress || !amount}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Send Transfer
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Wallet;
