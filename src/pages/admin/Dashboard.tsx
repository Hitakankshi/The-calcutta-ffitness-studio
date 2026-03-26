import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, 
  CreditCard, 
  Calendar, 
  Star, 
  TrendingUp, 
  ArrowUpRight, 
  Activity,
  UserPlus,
  Plus,
  Image as ImageIcon
} from 'lucide-react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { Booking, Review, Trainer } from '../../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface GalleryItem {
  id: string;
  url: string;
  category: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBookings: 0,
    totalReviews: 0,
    totalTrainers: 0,
    totalGallery: 0
  });
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentGallery, setRecentGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersSnap, bookingsSnap, reviewsSnap, trainersSnap, gallerySnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'bookings')),
          getDocs(collection(db, 'reviews')),
          getDocs(collection(db, 'trainers')),
          getDocs(collection(db, 'gallery'))
        ]);

        setStats({
          totalUsers: usersSnap.size,
          totalBookings: bookingsSnap.size,
          totalReviews: reviewsSnap.size,
          totalTrainers: trainersSnap.size,
          totalGallery: gallerySnap.size
        });

        const recentBookingsQuery = query(
          collection(db, 'bookings'),
          orderBy('date', 'desc'),
          limit(5)
        );
        const recentBookingsSnap = await getDocs(recentBookingsQuery);
        setRecentBookings(recentBookingsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Booking)));

        const recentGalleryQuery = query(
          collection(db, 'gallery'),
          orderBy('createdAt', 'desc'),
          limit(4)
        );
        const recentGallerySnap = await getDocs(recentGalleryQuery);
        setRecentGallery(recentGallerySnap.docs.map(d => ({ id: d.id, ...d.data() } as GalleryItem)));
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'dashboard_stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Members', value: stats.totalUsers, icon: Users, color: 'text-blue-500', trend: '+12%' },
    { label: 'Active Bookings', value: stats.totalBookings, icon: Calendar, color: 'text-gold', trend: '+5%' },
    { label: 'Gallery Images', value: stats.totalGallery, icon: ImageIcon, color: 'text-purple-500', trend: '+8%' },
    { label: 'Expert Trainers', value: stats.totalTrainers, icon: Activity, color: 'text-green-500', trend: '0%' },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-10">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-premium relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-gold/10 transition-colors" />
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div className="flex items-center space-x-1 text-green-500 text-xs font-bold">
                <TrendingUp size={14} />
                <span>{stat.trend}</span>
              </div>
            </div>
            <h4 className="text-white/40 text-xs uppercase tracking-widest font-bold mb-1">{stat.label}</h4>
            <div className="text-3xl font-bold text-white">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Bookings */}
        <div className="lg:col-span-2 space-y-8">
          <div className="card-premium">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-white flex items-center space-x-3">
                <Calendar className="text-gold" size={20} />
                <span>Recent Bookings</span>
              </h3>
              <Link to="/admin/bookings" className="text-gold text-xs font-bold hover:underline flex items-center space-x-1">
                <span>View All</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-gold/30 transition-all group">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">
                      {booking.name.charAt(0)}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-white">{booking.name}</h5>
                      <p className="text-[10px] text-white/40 uppercase tracking-widest">{booking.type} • {new Date(booking.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                    booking.status === 'confirmed' ? 'bg-green-500/10 text-green-500' : 'bg-gold/10 text-gold'
                  }`}>
                    {booking.status}
                  </div>
                </div>
              ))}
              {recentBookings.length === 0 && <p className="text-center py-10 text-white/20 italic">No recent bookings</p>}
            </div>
          </div>

          <div className="card-premium">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-white flex items-center space-x-3">
                <ImageIcon className="text-gold" size={20} />
                <span>Recent Gallery Uploads</span>
              </h3>
              <Link to="/admin/gallery" className="text-gold text-xs font-bold hover:underline flex items-center space-x-1">
                <span>Manage Gallery</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentGallery.map((item) => (
                <div key={item.id} className="aspect-square rounded-xl overflow-hidden border border-white/10 group relative">
                  <img src={item.url} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[8px] font-bold text-white uppercase tracking-widest bg-gold/80 px-2 py-1 rounded">{item.category}</span>
                  </div>
                </div>
              ))}
              {recentGallery.length === 0 && (
                <div className="col-span-full py-10 text-center text-white/20 italic">
                  No custom gallery images yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Site Content Summary */}
        <div className="space-y-6">
          <div className="card-premium">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-3">
              <Activity className="text-gold" size={20} />
              <span>Site Content</span>
            </h3>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest">Trainers</p>
                  <p className="text-lg font-bold text-white">{stats.totalTrainers}</p>
                </div>
                <Link to="/admin/trainers" className="p-2 bg-gold/10 text-gold rounded-lg hover:bg-gold hover:text-black transition-all">
                  <Plus size={18} />
                </Link>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest">Gallery</p>
                  <p className="text-lg font-bold text-white">{stats.totalGallery}</p>
                </div>
                <Link to="/admin/gallery" className="p-2 bg-gold/10 text-gold rounded-lg hover:bg-gold hover:text-black transition-all">
                  <Plus size={18} />
                </Link>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest">Reviews</p>
                  <p className="text-lg font-bold text-white">{stats.totalReviews}</p>
                </div>
                <Link to="/admin/reviews" className="p-2 bg-gold/10 text-gold rounded-lg hover:bg-gold hover:text-black transition-all">
                  <Plus size={18} />
                </Link>
              </div>
            </div>
          </div>

          <div className="card-premium">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-white flex items-center space-x-3">
                <Activity className="text-gold" size={20} />
                <span>Expert Trainers</span>
              </h3>
              <Link to="/admin/trainers" className="text-gold text-xs font-bold hover:underline flex items-center space-x-1">
                <span>Manage</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gold/5 border border-gold/10 text-center">
                <p className="text-3xl font-bold text-gold">{stats.totalTrainers}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Active Profiles</p>
              </div>
            </div>
          </div>

          <div className="card-premium">
            <h3 className="text-lg font-bold text-white mb-4">System Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/40">Database</span>
                <span className="text-green-500 font-bold flex items-center space-x-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span>Online</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-white/40">Auth Service</span>
                <span className="text-green-500 font-bold flex items-center space-x-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span>Active</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


