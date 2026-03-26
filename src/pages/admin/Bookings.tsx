import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trash2,
  Mail,
  Phone,
  User,
  MoreVertical,
  Check,
  X
} from 'lucide-react';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { toast } from 'sonner';
import { Booking } from '../../types';
import ConfirmModal from '../../components/ConfirmModal';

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

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'bookings'), orderBy('date', 'desc')));
      setBookings(snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking)));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status: newStatus });
      toast.success(`Booking status updated to ${newStatus}`);
      fetchBookings();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
      toast.error('Error updating status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'bookings', id));
      toast.success('Booking deleted');
      setConfirmDelete(null);
      fetchBookings();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `bookings/${id}`);
      toast.error('Error deleting booking');
    }
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.phone?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' || b.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  if (loading && bookings.length === 0) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white focus:border-gold outline-none transition-all"
          />
        </div>
        <div className="flex bg-black p-1 rounded-xl border border-white/10">
          {['all', 'pending', 'confirmed', 'cancelled'].map((f) => (
            <button 
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                filter === f ? 'bg-gold text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredBookings.map((booking, i) => (
          <motion.div
            key={booking.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="card-premium relative group"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                booking.type === 'trial' ? 'bg-gold/10 text-gold' : 'bg-white/10 text-white'
              }`}>
                {booking.type}
              </div>
              <div className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                booking.status === 'confirmed' ? 'bg-green-500/10 text-green-500' : 
                booking.status === 'cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-gold/10 text-gold'
              }`}>
                {booking.status}
              </div>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gold font-bold">
                  {booking.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">{booking.name}</h4>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest flex items-center space-x-1">
                    <Calendar size={10} className="text-gold" />
                    <span>{new Date(booking.date).toLocaleDateString()}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-white/5">
                <div className="flex items-center space-x-3 text-xs text-white/60">
                  <Mail size={14} className="text-gold" />
                  <span>{booking.email}</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-white/60">
                  <Phone size={14} className="text-gold" />
                  <span>{booking.phone}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-white/5">
              <div className="flex space-x-2">
                {booking.status === 'pending' && (
                  <>
                    <button 
                      onClick={() => handleStatusChange(booking.id!, 'confirmed')}
                      className="w-8 h-8 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center hover:bg-green-500 hover:text-white transition-all"
                    >
                      <Check size={16} />
                    </button>
                    <button 
                      onClick={() => handleStatusChange(booking.id!, 'cancelled')}
                      className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                    >
                      <X size={16} />
                    </button>
                  </>
                )}
              </div>
              <button 
                onClick={() => setConfirmDelete(booking.id!)}
                className="text-white/20 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </motion.div>
        ))}
        {filteredBookings.length === 0 && (
          <div className="col-span-full py-20 text-center card-premium border-dashed">
            <p className="text-white/20 italic">No bookings found matching your search.</p>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Booking"
        message="Are you sure you want to delete this booking? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
