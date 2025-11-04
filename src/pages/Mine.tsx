import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from '@/contexts/WalletContext';
import { Leaf, Factory, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const Mine = () => {
  const { mine, burn, balance } = useWallet();
  const [active, setActive] = useState(false);
  const [netCarbonRate, setNetCarbonRate] = useState(100); // kg CO2/day (simulated UN data)
  const [accumulatedDO2, setAccumulatedDO2] = useState(0);

  // DO2 rate per minute based on net carbon absorption/emission
  const do2RatePerMinute = netCarbonRate / 1440; // 1440 minutes in a day
  const isAbsorbing = netCarbonRate > 0;
  const dailyDO2 = Math.abs(netCarbonRate); // 1:1 ratio for prototype

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (active) {
      interval = setInterval(() => {
        const deltaPerSecond = do2RatePerMinute / 60;
        setAccumulatedDO2(prev => prev + deltaPerSecond);
        
        // Apply accumulated DO2 every 10 seconds
        if (Math.abs(accumulatedDO2) >= 0.01) {
          if (isAbsorbing) {
            mine(Math.abs(accumulatedDO2), `Carbon absorption: ${netCarbonRate.toFixed(1)} kg CO2/day (UN verified)`);
          } else {
            burn(Math.abs(accumulatedDO2), { 
              reason: 'Carbon emissions',
              emissionRate: Math.abs(netCarbonRate),
              source: 'UN verified data'
            });
          }
          setAccumulatedDO2(0);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [active, do2RatePerMinute, accumulatedDO2, isAbsorbing, mine, burn, netCarbonRate]);

  const handleToggle = () => {
    if (active && accumulatedDO2 !== 0) {
      // Flush remaining accumulated DO2
      if (isAbsorbing) {
        mine(Math.abs(accumulatedDO2), `Carbon absorption: ${netCarbonRate.toFixed(1)} kg CO2/day (UN verified)`);
      } else {
        burn(Math.abs(accumulatedDO2), { 
          reason: 'Carbon emissions',
          emissionRate: Math.abs(netCarbonRate),
          source: 'UN verified data'
        });
      }
      setAccumulatedDO2(0);
    }
    setActive(!active);
  };

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Carbon Monitoring</h1>
          <p className="text-muted-foreground">UN-verified carbon absorption & emission tracking</p>
        </div>

        {/* Info Banner */}
        <Card className="p-4 mb-6 bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold mb-1">Enterprise Carbon Tracking</p>
              <p className="text-muted-foreground">
                This platform is designed for large corporations and nations. Carbon data is verified through UN reporting systems. 
                DO2 tokens are automatically mined when absorbing carbon or burned when emitting.
              </p>
            </div>
          </div>
        </Card>

        {/* Current Status */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-3">
              {isAbsorbing ? (
                <Leaf className="w-5 h-5 text-emerald-500" />
              ) : (
                <Factory className="w-5 h-5 text-amber-500" />
              )}
              <div className="text-sm text-muted-foreground">Status</div>
            </div>
            <Badge variant={isAbsorbing ? "default" : "destructive"} className="text-sm">
              {isAbsorbing ? 'Carbon Absorbing' : 'Carbon Emitting'}
            </Badge>
          </Card>
          
          <Card className="p-6">
            <div className="text-sm text-muted-foreground mb-1">Net Carbon Rate</div>
            <div className={`text-2xl font-bold ${isAbsorbing ? 'text-emerald-500' : 'text-amber-500'}`}>
              {isAbsorbing ? '+' : ''}{netCarbonRate.toFixed(1)} kg/day
            </div>
            <div className="text-xs text-muted-foreground mt-1">UN verified data</div>
          </Card>
          
          <Card className="p-6">
            <div className="text-sm text-muted-foreground mb-1">DO2 Rate</div>
            <div className={`text-2xl font-bold ${isAbsorbing ? 'text-primary' : 'text-destructive'}`}>
              {isAbsorbing ? '+' : '-'}{dailyDO2.toFixed(2)} DO2/day
            </div>
            <div className="text-xs text-muted-foreground mt-1">{do2RatePerMinute.toFixed(4)} DO2/min</div>
          </Card>
        </div>

        {/* Carbon Data Input (Demo) */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">UN-Verified Carbon Data</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="carbonRate">Net Carbon Rate (kg CO2/day)</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Positive = absorbing (e.g., forests, carbon capture), Negative = emitting (e.g., manufacturing, energy)
              </p>
              <Input
                id="carbonRate"
                type="number"
                value={netCarbonRate}
                onChange={(e) => setNetCarbonRate(parseFloat(e.target.value) || 0)}
                disabled={active}
                className="max-w-xs"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              💡 Demo: Adjust this value to simulate UN-verified carbon data. In production, this would be fetched from UN climate databases.
            </p>
          </div>
        </Card>

        {/* Active Monitoring */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              isAbsorbing ? 'bg-emerald-500/10' : 'bg-amber-500/10'
            }`}>
              {isAbsorbing ? (
                <Leaf className={`w-6 h-6 text-emerald-500 ${active ? 'animate-pulse' : ''}`} />
              ) : (
                <Factory className={`w-6 h-6 text-amber-500 ${active ? 'animate-pulse' : ''}`} />
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold">
                {isAbsorbing ? 'Carbon Absorption Active' : 'Carbon Emission Active'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {active 
                  ? isAbsorbing 
                    ? 'Mining DO2 tokens based on carbon absorption...' 
                    : 'Burning DO2 tokens due to carbon emissions...'
                  : 'Start monitoring to track carbon impact'}
              </p>
            </div>
          </div>

          {active && (
            <div className="mb-6 space-y-3 p-4 bg-muted/50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Current Balance</span>
                <span className={`font-semibold ${balance < 0 ? 'text-destructive' : 'text-primary'}`}>
                  {balance.toFixed(4)} DO2
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pending</span>
                <span className={`font-semibold ${isAbsorbing ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {isAbsorbing ? '+' : '-'}{Math.abs(accumulatedDO2).toFixed(6)} DO2
                </span>
              </div>
              {balance < 0 && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-2">
                  <Info className="w-3 h-3" />
                  Warning: Negative balance indicates carbon debt
                </p>
              )}
            </div>
          )}

          <Button 
            onClick={handleToggle} 
            className="w-full" 
            size="lg"
            variant={active ? "destructive" : "default"}
          >
            {active ? 'Stop Monitoring' : 'Start Monitoring'}
          </Button>
        </Card>
      </div>
    </Layout>
  );
};

export default Mine;
