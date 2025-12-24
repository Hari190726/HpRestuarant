import { useState, useEffect } from 'react';
import { ShoppingCart, User, LogOut, UtensilsCrossed, History } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from './AuthModal';

interface NavbarProps {
  cartItemsCount: number;
  onCartClick: () => void;
  onOrdersClick: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function Navbar({ cartItemsCount, onCartClick, onOrdersClick, currentView, onViewChange }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => onViewChange('home')}
              className="flex items-center space-x-2 group"
            >
              <UtensilsCrossed className="text-orange-600" size={28} />
              <span className="text-2xl font-bold text-gray-800 group-hover:text-orange-600 transition-colors">
                HP Restaurant
              </span>
            </button>

            <div className="flex items-center space-x-6">
              {user && (
                <>
                  <button
                    onClick={() => onViewChange('menu')}
                    className={`hidden sm:block font-medium transition-colors ${
                      currentView === 'menu' ? 'text-orange-600' : 'text-gray-600 hover:text-orange-600'
                    }`}
                  >
                    Menu
                  </button>
                  <button
                    onClick={onOrdersClick}
                    className="flex items-center space-x-1 text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    <History size={20} />
                    <span className="hidden sm:inline">Orders</span>
                  </button>
                  <button
                    onClick={onCartClick}
                    className="relative text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    <ShoppingCart size={24} />
                    {cartItemsCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {cartItemsCount}
                      </span>
                    )}
                  </button>
                </>
              )}

              {user ? (
                <button
                  onClick={signOut}
                  className="flex items-center space-x-1 text-gray-600 hover:text-orange-600 transition-colors"
                >
                  <LogOut size={20} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthModalOpen(true);
                  }}
                  className="flex items-center space-x-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <User size={20} />
                  <span>Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
      />
    </>
  );
}
