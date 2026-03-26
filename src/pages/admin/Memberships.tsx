import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MoreVertical,
  Trash2,
  Mail,
  Calendar
} from 'lucide-react';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { toast } from 'sonner';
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

interface MembershipRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  planId: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'cancelled';
}

export default function Memberships() {
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'expired' | 'cancelled'>('all');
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
    fetchMemberships();
  }, []);

  const fetchMemberships = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'memberships'), orderBy('startDate', 'desc')));
      setMemberships(snap.docs.map(d => ({ id: d.id, ...d.data() } as MembershipRecord)));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'memberships');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'memberships', id), { status: newStatus });
      toast.success(`Membership status updated to ${newStatus}`);
      fetchMemberships();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `memberships/${id}`);
      toast.error('Error updating status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'memberships', id));
      toast.success('Membership record deleted');
      setConfirmDelete(null);
      fetchMemberships();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `memberships/${id}`);
      toast.error('Error deleting record');
    }
  };

  const filteredMemberships = memberships.filter(m => {
    const matchesSearch = 
      m.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.planId?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' || m.status === filter;
    
    return matchesSearch && matchesFilter;
  });

  if (loading && memberships.length === 0) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={20} />
          <input 
            type="text" 
            placeholder="Search by member name, email or plan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white focus:border-gold outline-none transition-all"
          />
        </div>
        <div className="flex bg-black p-1 rounded-xl border border-white/10">
          {['all', 'active', 'expired', 'cancelled'].map((f) => (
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

      {/* Memberships Table */}
      <div className="card-premium overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10">
                <th className="p-6 text-xs uppercase tracking-widest text-white/40 font-bold">Member</th>
                <th className="p-6 text-xs uppercase tracking-widest text-white/40 font-bold">Plan</th>
                <th className="p-6 text-xs uppercase tracking-widest text-white/40 font-bold">Duration</th>
                <th className="p-6 text-xs uppercase tracking-widest text-white/40 font-bold">Status</th>
                <th className="p-6 text-xs uppercase tracking-widest text-white/40 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredMemberships.map((m) => (
                <tr key={m.id} className="hover:bg-white/5 transition-colors group">
                  <td className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">
                        {m.userName?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-white">{m.userName || 'Unknown User'}</h5>
                        <div className="flex items-center space-x-2 text-[10px] text-white/40">
                          <Mail size={10} />
                          <span>{m.userEmail}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center space-x-2">
                      <CreditCard size={14} className="text-gold" />
                      <span className="text-sm font-bold text-white uppercase tracking-wider">{m.planId}</span>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-[10px] text-white/60">
                        <Calendar size={10} className="text-gold" />
                        <span>{new Date(m.startDate).toLocaleDateString()} - {new Date(m.endDate).toLocaleDateString()}</span>
                      </div>
                      <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                        <div className="bg-gold h-full" style={{ width: '60%' }} />
                      </div>
                    </div>
                  </td>
                  <td className="p-6">
                    <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      m.status === 'active' ? 'bg-green-500/10 text-green-500' : 
                      m.status === 'expired' ? 'bg-red-500/10 text-red-500' : 'bg-gold/10 text-gold'
                    }`}>
                      {m.status === 'active' ? <CheckCircle2 size={12} /> : 
                       m.status === 'expired' ? <XCircle size={12} /> : <Clock size={12} />}
                      <span>{m.status}</span>
                    </div>
                  </td>
                  <td className="p-6 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <select 
                        onChange={(e) => handleStatusChange(m.id, e.target.value)}
                        value={m.status}
                        className="bg-black border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white/60 outline-none focus:border-gold transition-all"
                      >
                        <option value="active">Active</option>
                        <option value="expired">Expired</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button 
                        onClick={() => setConfirmDelete(m.id)}
                        className="p-2 text-white/20 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredMemberships.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-white/20 italic">
                    No membership records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Membership"
        message="Are you sure you want to remove this membership record? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
