import { Link, useLocation } from 'react-router-dom';
import { Wallet, LayoutDashboard, Pickaxe, Flame, TrendingUp } from 'lucide-react';
import { useWallet } from '@/contexts/WalletContext';
import { Button } from './ui/button';

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { wallet, balance } = useWallet();
  
  const isActive = (path: string) => location.pathname === path;
  
  const navLinks = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/wallet', icon: Wallet, label: 'Wallet' },
    { path: '/mine', icon: Pickaxe, label: 'Mine' },
    { path: '/burn', icon: Flame, label: 'Burn' },
    { path: '/exchange', icon: TrendingUp, label: 'Exchange' },
  ];

  if (!wallet) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-primary" />
            <span className="text-xl font-bold">zeroNet</span>
          </Link>
        </div>

        <nav className="flex-1 p-4">
          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive(link.path)
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-border">
          <div className="p-4 bg-primary/5 rounded-xl">
            <div className="text-xs text-muted-foreground mb-1">Your Balance</div>
            <div className="text-2xl font-bold text-primary">{balance.toFixed(2)} DO2</div>
            <div className="text-xs text-muted-foreground mt-1">≈ ${(balance * 10.5).toFixed(2)} USD</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
