import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Search, 
  Filter, 
  Award, 
  Star, 
  ShieldCheck,
  X,
  Save,
  Image as ImageIcon
} from 'lucide-react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { Trainer } from '../../types';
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

export default function Trainers() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Trainer>({
    name: '',
    specialization: '',
    experience: '',
    certifications: [],
    photoUrl: ''
  });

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
    fetchTrainers();
  }, []);

  const fetchTrainers = async () => {
    try {
      const snap = await getDocs(collection(db, 'trainers'));
      setTrainers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Trainer)));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'trainers');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingTrainer?.id) {
        await updateDoc(doc(db, 'trainers', editingTrainer.id), { ...formData });
        toast.success('Trainer updated successfully');
      } else {
        await addDoc(collection(db, 'trainers'), { ...formData });
        toast.success('Trainer added successfully');
      }
      setIsModalOpen(false);
      setEditingTrainer(null);
      setFormData({ name: '', specialization: '', experience: '', certifications: [], photoUrl: '' });
      fetchTrainers();
    } catch (error: any) {
      handleFirestoreError(error, editingTrainer?.id ? OperationType.UPDATE : OperationType.CREATE, editingTrainer?.id ? `trainers/${editingTrainer.id}` : 'trainers');
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'trainers', id));
      toast.success('Trainer removed');
      setConfirmDelete(null);
      fetchTrainers();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `trainers/${id}`);
      toast.error('Error deleting trainer');
    }
  };

  const openEditModal = (trainer: Trainer) => {
    setEditingTrainer(trainer);
    setFormData({ ...trainer });
    setIsModalOpen(true);
  };

  const filteredTrainers = trainers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && trainers.length === 0) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={20} />
          <input 
            type="text" 
            placeholder="Search trainers by name or specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white focus:border-gold outline-none transition-all"
          />
        </div>
        <button 
          onClick={() => {
            setEditingTrainer(null);
            setFormData({ name: '', specialization: '', experience: '', certifications: [], photoUrl: '' });
            setIsModalOpen(true);
          }}
          className="btn-gold flex items-center justify-center space-x-2"
        >
          <Plus size={20} />
          <span>Add New Trainer</span>
        </button>
      </div>

      {/* Trainers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTrainers.map((trainer, i) => (
          <motion.div
            key={trainer.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="card-premium group"
          >
            <div className="relative h-48 -mx-6 -mt-6 mb-6 overflow-hidden">
              <img 
                src={trainer.photoUrl || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop'} 
                alt={trainer.name} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => openEditModal(trainer)}
                  className="w-8 h-8 bg-black/80 backdrop-blur-md rounded-lg flex items-center justify-center text-white hover:text-gold transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => setConfirmDelete(trainer.id!)}
                  className="w-8 h-8 bg-black/80 backdrop-blur-md rounded-lg flex items-center justify-center text-white hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{trainer.name}</h3>
            <p className="text-gold text-[10px] uppercase tracking-widest mb-4">{trainer.specialization}</p>
            <div className="flex items-center space-x-4 text-xs text-white/40 mb-4">
              <div className="flex items-center space-x-1">
                <Award size={14} className="text-gold" />
                <span>{trainer.experience}</span>
              </div>
              <div className="flex items-center space-x-1">
                <ShieldCheck size={14} className="text-gold" />
                <span>{trainer.certifications.length} Certs</span>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredTrainers.length === 0 && (
          <div className="col-span-full py-20 text-center card-premium border-dashed">
            <p className="text-white/20 italic">No trainers found matching your search.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-black rounded-3xl border border-white/10 p-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-white">
                  {editingTrainer ? 'Edit Trainer Profile' : 'Add New Trainer'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-white/40 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Full Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Specialization</label>
                    <input 
                      type="text" 
                      required
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Experience (e.g. 5+ Years)</label>
                    <input 
                      type="text" 
                      required
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Photo URL</label>
                    <div className="relative">
                      <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                      <input 
                        type="url" 
                        value={formData.photoUrl}
                        onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:border-gold outline-none transition-all" 
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Certifications (Comma separated)</label>
                  <textarea 
                    rows={3}
                    value={formData.certifications.join(', ')}
                    onChange={(e) => setFormData({ ...formData, certifications: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '') })}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all resize-none"
                    placeholder="ACE Certified, Nutrition Specialist, etc."
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-8 py-3 rounded-xl text-white/60 hover:text-white transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="btn-gold flex items-center space-x-2"
                  >
                    <Save size={20} />
                    <span>{editingTrainer ? 'Update Profile' : 'Save Trainer'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Remove Trainer"
        message="Are you sure you want to remove this trainer profile? This action cannot be undone."
        confirmText="Remove"
        isDestructive
      />
    </div>
  );
}
