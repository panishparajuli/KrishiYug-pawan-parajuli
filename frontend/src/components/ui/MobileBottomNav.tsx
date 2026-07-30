import React from 'react';
import { Home, PieChart, CreditCard, Star, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MobileBottomNav: React.FC = () => {
  const items = [
    { to: '/', icon: <Home className="w-5 h-5" />, label: 'Home' },
    { to: '/dashboard', icon: <PieChart className="w-5 h-5" />, label: 'Stats' },
    { to: '/payments', icon: <CreditCard className="w-5 h-5" />, label: 'Pay' },
    { to: '/features', icon: <Star className="w-5 h-5" />, label: 'Features' },
    { to: '/profile', icon: <User className="w-5 h-5" />, label: 'Me' }
  ];

  return (
    <nav className="fixed bottom-4 left-0 right-0 z-50 flex justify-center md:hidden">
      <div className="w-full max-w-lg mx-4 bg-white/6 backdrop-blur-sm rounded-3xl px-3 py-2 flex items-center justify-between shadow-lg border border-white/10">
        {items.map((it) => (
          <Link key={it.label} to={it.to} className="flex-1 text-center">
            <div className="mx-1 p-2 rounded-xl inline-flex items-center justify-center w-11 h-11 bg-white/5 hover:bg-white/10 transition-colors">
              {it.icon}
            </div>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
