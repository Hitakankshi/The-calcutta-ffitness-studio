import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Calendar, 
  Star, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight,
  UserCheck,
  Image as ImageIcon
} from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { UserProfile } from '../types';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const isAdminEmail = firebaseUser.email?.toLowerCase() === 'wonderlightadventurefeedback@gmail.com' || firebaseUser.email?.toLowerCase() === 'admintcf@gmail.com';
        
        if ((userDoc.exists() && userDoc.data()?.role === 'admin') || isAdminEmail) {
          setUser((userDoc.data() || {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || 'Super Admin',
            role: 'admin'
          }) as UserProfile);
        } else {
          toast.error('Admin access required');
          navigate('/admin/login');
        }
      } else {
        navigate('/admin/login');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [navigate]);

  const menuItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Trainers', path: '/admin/trainers', icon: UserCheck },
    { name: 'Memberships', path: '/admin/memberships', icon: CreditCard },
    { name: 'Bookings', path: '/admin/bookings', icon: Calendar },
    { name: 'Reviews', path: '/admin/reviews', icon: Star },
    { name: 'Gallery', path: '/admin/gallery', icon: ImageIcon },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    toast.success('Logged out from admin panel');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="fixed left-0 top-0 h-full bg-black border-r border-white/10 z-50 hidden md:flex flex-col"
      >
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div
                key="logo-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col"
              >
                <span className="text-gold font-bold text-sm leading-tight">THE CALCUTTA</span>
                <span className="text-white text-[10px] tracking-widest">ADMIN PANEL</span>
              </motion.div>
            ) : (
              <motion.div
                key="logo-short"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-gold font-bold text-xl"
              >
                C
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-white/40 hover:text-gold transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-grow py-8 px-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center space-x-4 px-4 py-3 rounded-xl transition-all group ${
                  isActive 
                    ? 'bg-gold text-white shadow-lg' 
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon size={22} className={isActive ? 'text-white' : 'text-gold group-hover:scale-110 transition-transform'} />
                {isSidebarOpen && (
                  <span className="font-medium text-sm">{item.name}</span>
                )}
                {isActive && isSidebarOpen && (
                  <ChevronRight size={16} className="ml-auto" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-4 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={22} />
            {isSidebarOpen && <span className="font-medium text-sm">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={`flex-grow transition-all duration-300 ${isSidebarOpen ? 'md:ml-[280px]' : 'md:ml-[80px]'}`}>
        <header className="h-20 bg-black/50 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-8 sticky top-0 z-40">
          <h2 className="text-xl font-bold text-white">
            {menuItems.find(item => item.path === location.pathname)?.name || 'Admin'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-white">{user?.displayName}</p>
              <p className="text-[10px] text-gold uppercase tracking-widest">Super Admin</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center text-gold font-bold">
              {user?.displayName?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
