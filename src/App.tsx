import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Instagram, Facebook, Phone, MapPin, Clock, User, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from './types';
import { GYM_INFO } from './constants';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Trainers from './pages/Trainers';
import Membership from './pages/Membership';
import Reviews from './pages/Reviews';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Auth from './pages/Auth';

// Admin Pages
import AdminLayout from './components/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import AdminTrainers from './pages/admin/Trainers';
import AdminMemberships from './pages/admin/Memberships';
import AdminBookings from './pages/admin/Bookings';
import AdminReviews from './pages/admin/Reviews';
import AdminGallery from './pages/admin/Gallery';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const isAdminEmail = ['wonderlightadventurefeedback@gmail.com', 'admintcf@gmail.com'].some(
          email => email.toLowerCase() === firebaseUser.email?.toLowerCase()
        );

        if (userDoc.exists()) {
          const userData = userDoc.data() as UserProfile;
          if (isAdminEmail) {
            userData.role = 'admin';
          }
          setUser(userData);
        } else if (isAdminEmail) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Super Admin',
            role: 'admin',
            createdAt: new Date().toISOString()
          });
        }
      } else {
        setUser(null);
      }
    });
    return unsubscribe;
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Trainers', path: '/trainers' },
    { name: 'Membership', path: '/membership' },
    { name: 'Reviews', path: '/reviews' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <nav className="fixed w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex flex-col">
            <span className="text-gold font-bold text-xl leading-tight">THE CALCUTTA</span>
            <span className="text-white text-sm tracking-widest">FITNESS STUDIO</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-gold ${
                  location.pathname === link.path ? 'text-gold' : 'text-white/70'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center space-x-4">
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-xs bg-gold/20 text-gold px-2 py-1 rounded border border-gold/30">Admin</Link>
                )}
                <button onClick={() => signOut(auth)} className="text-white/70 hover:text-gold">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn-gold !px-6 !py-2 !text-sm">Join Now</Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white">
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-4 text-base font-medium text-white hover:text-gold border-b border-white/5"
                >
                  {link.name}
                </Link>
              ))}
              {!user && (
                <Link
                  to="/auth"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center btn-gold mt-4"
                >
                  Join Now
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-black pt-20 pb-10 border-t border-white/10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
      <div className="col-span-1 md:col-span-2">
        <Link to="/" className="flex flex-col mb-6">
          <span className="text-gold font-bold text-2xl leading-tight">THE CALCUTTA</span>
          <span className="text-white text-base tracking-widest">FITNESS STUDIO</span>
        </Link>
        <p className="text-white/60 max-w-md mb-8">
          The ultimate fitness destination in Bhowanipore. Experience luxury, professional guidance, and state-of-the-art equipment.
        </p>
        <div className="flex space-x-4">
          <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-gold hover:text-white transition-all">
            <Instagram size={20} />
          </a>
          <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-gold hover:text-white transition-all">
            <Facebook size={20} />
          </a>
        </div>
      </div>
      
      <div>
        <h4 className="text-gold font-bold mb-6 uppercase tracking-wider text-sm">Quick Links</h4>
        <ul className="space-y-4 text-white/60 text-sm">
          <li><Link to="/about" className="hover:text-gold">About Us</Link></li>
          <li><Link to="/membership" className="hover:text-gold">Membership Plans</Link></li>
          <li><Link to="/trainers" className="hover:text-gold">Our Trainers</Link></li>
          <li><Link to="/gallery" className="hover:text-gold">Gym Gallery</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="text-gold font-bold mb-6 uppercase tracking-wider text-sm">Contact Us</h4>
        <ul className="space-y-4 text-white/60 text-sm">
          <li className="flex items-start space-x-3">
            <MapPin size={18} className="text-gold shrink-0" />
            <span>{GYM_INFO.location}</span>
          </li>
          <li className="flex items-center space-x-3">
            <Phone size={18} className="text-gold shrink-0" />
            <span>{GYM_INFO.phone}</span>
          </li>
          <li className="flex items-center space-x-3">
            <Clock size={18} className="text-gold shrink-0" />
            <span>{GYM_INFO.openingHours}</span>
          </li>
        </ul>
      </div>
    </div>
    
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
      <h4 className="text-gold font-bold mb-6 uppercase tracking-wider text-sm text-center">Find Us</h4>
      <div className="rounded-2xl overflow-hidden h-[300px] border border-white/10 shadow-2xl">
        <iframe 
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3685.293674681682!2d88.3491953!3d22.5306636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02771234567890%3A0x1234567890abcdef!2s6%2C%20Ramesh%20Mitra%20Rd%2C%20Bakul%20Bagan%2C%20Kalighat%2C%20Kolkata%2C%20West%20Bengal%20700025!5e0!3m2!1sen!2sin!4v1711350000000!5m2!1sen!2sin" 
          width="100%" 
          height="100%" 
          style={{ border: 0 }} 
          allowFullScreen 
          loading="lazy" 
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 pt-8 border-t border-white/5 text-center text-white/40 text-xs">
      <p>&copy; {new Date().getFullYear()} The Calcutta Fitness Studio Bhowanipore. All rights reserved.</p>
    </div>
  </footer>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/trainers" element={<Trainers />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="trainers" element={<AdminTrainers />} />
              <Route path="memberships" element={<AdminMemberships />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="gallery" element={<AdminGallery />} />
            </Route>
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </div>
    </Router>
  );
}
