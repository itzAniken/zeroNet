import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/contexts/WalletContext';
import { Flame, FileCheck, Download } from 'lucide-react';
import { toast } from 'sonner';

const Burn = () => {
  const { balance, burn } = useWallet();
  const [emissions, setEmissions] = useState('');
  const [certificates, setCertificates] = useState<any[]>([]);

  const requiredDO2 = parseFloat(emissions) || 0;
  const canBurn = requiredDO2 > 0 && requiredDO2 <= balance;

  const handleBurn = () => {
    if (!canBurn) return;

    const certNo = `ZN-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${String(certificates.length + 1).padStart(4, '0')}`;
    
    burn(requiredDO2, {
      emissionsKg: requiredDO2,
      certificateNo: certNo
    });

    const newCert = {
      id: certNo,
      emissionsKg: requiredDO2,
      do2Burned: requiredDO2,
      date: new Date().toISOString(),
      hash: Math.random().toString(16).substring(2, 18)
    };

    setCertificates([newCert, ...certificates]);
    setEmissions('');
  };

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Burn DO2</h1>
          <p className="text-muted-foreground">Offset emissions by burning tokens</p>
        </div>

        {/* Burn Interface */}
        <Card className="p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
              <Flame className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Carbon Offset Burn</h2>
              <p className="text-sm text-muted-foreground">1 DO2 = 1 kg CO₂e offset</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <Label htmlFor="emissions">Emissions (kg CO₂e)</Label>
              <Input
                id="emissions"
                type="number"
                placeholder="0.00"
                value={emissions}
                onChange={(e) => setEmissions(e.target.value)}
                step="0.01"
                min="0"
              />
            </div>

            <div className="p-4 rounded-xl bg-muted">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-muted-foreground">Required DO2</span>
                <span className="text-lg font-bold text-destructive">{requiredDO2.toFixed(2)} DO2</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Your Balance</span>
                <span className="text-sm font-semibold">{balance.toFixed(2)} DO2</span>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleBurn} 
            disabled={!canBurn}
            className="w-full"
            variant="destructive"
            size="lg"
          >
            <Flame className="w-5 h-5 mr-2" />
            Burn {requiredDO2.toFixed(2)} DO2
          </Button>
        </Card>

        {/* Burn Certificates */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Burn Certificates</h2>
            <FileCheck className="w-6 h-6 text-muted-foreground" />
          </div>

          {certificates.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No certificates yet</p>
              <p className="text-sm">Burn DO2 to generate certificates</p>
            </div>
          ) : (
            <div className="space-y-3">
              {certificates.map((cert) => (
                <div key={cert.id} className="p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-semibold mb-1">{cert.id}</div>
                      <div className="text-sm text-muted-foreground">
                        Burned {cert.do2Burned.toFixed(2)} DO2 ({cert.emissionsKg.toFixed(2)} kg CO₂e)
                      </div>
                      <div className="text-xs font-mono text-muted-foreground mt-1">
                        Hash: {cert.hash}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </Layout>
  );
};

export default Burn;
