import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Pickaxe, Flame, TrendingUp, Leaf, Shield, Zap } from 'lucide-react';
import { useWallet } from '@/contexts/WalletContext';

const Landing = () => {
  const { wallet, createWallet } = useWallet();

  const features = [
    {
      icon: Pickaxe,
      title: 'Mine DO2 Tokens',
      description: 'Simulate proof-of-stake mining with adjustable parameters and real-time yield calculations.'
    },
    {
      icon: Flame,
      title: 'Burn for Offsets',
      description: 'Convert emissions to token burns with certified records and immutable proof.'
    },
    {
      icon: TrendingUp,
      title: 'P2P Trading',
      description: 'Trade carbon credits on a fully functional order book with automated matching.'
    }
  ];

  const benefits = [
    { icon: Leaf, text: 'Carbon Neutral' },
    { icon: Shield, text: 'Transparent & Auditable' },
    { icon: Zap, text: 'Instant Settlement' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-primary" />
            <span className="text-xl font-bold">zeroNet</span>
          </div>
          
          {wallet ? (
            <Link to="/dashboard">
              <Button>Go to Dashboard</Button>
            </Link>
          ) : (
            <Button onClick={createWallet}>Create Wallet</Button>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="container mx-auto px-6 py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-6xl font-bold mb-6 animate-fade-in">
              Trade Carbon Credits,
              <span className="text-primary"> Zero Friction</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 animate-fade-in">
              A simulated blockchain marketplace for carbon credit trading. 
              Mine Dioxide (DO2) tokens, offset emissions, and trade on a P2P exchange.
            </p>
            <div className="flex gap-4 justify-center animate-fade-in">
              {wallet ? (
                <>
                  <Link to="/dashboard">
                    <Button size="lg" className="text-lg px-8">
                      Open Dashboard
                    </Button>
                  </Link>
                  <Link to="/exchange">
                    <Button size="lg" variant="outline" className="text-lg px-8">
                      Open Exchange
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Button size="lg" onClick={createWallet} className="text-lg px-8">
                    Create Wallet
                  </Button>
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    Learn More
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-16">
            How zeroNet Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="p-8 hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Why Choose zeroNet?</h2>
              <p className="text-xl text-muted-foreground">
                A prototype marketplace with production-grade design
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-4 p-6 rounded-2xl bg-card border border-border">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-6 h-6 text-accent" />
                  </div>
                  <span className="font-semibold">{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-primary text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Trading?</h2>
          <p className="text-xl mb-8 opacity-90">
            Create your wallet and receive 100 DO2 tokens to get started
          </p>
          {!wallet && (
            <Button size="lg" variant="secondary" onClick={createWallet} className="text-lg px-8">
              Create Wallet Now
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-6 text-center text-muted-foreground">
          <p>© 2024 zeroNet. A simulated carbon credit marketplace prototype.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
