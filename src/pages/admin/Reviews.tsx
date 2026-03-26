import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Search, 
  Filter, 
  Trash2, 
  Quote, 
  ThumbsUp, 
  User,
  Calendar,
  MessageSquare,
  CheckCircle2,
  Plus,
  X,
  Loader2
} from 'lucide-react';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc, getDocFromServer, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { toast } from 'sonner';
import { Review } from '../../types';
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

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  
  // Add Review State
  const [isAdding, setIsAdding] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc')));
      setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() } as Review)));
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newComment) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        userName: newUserName,
        rating: newRating,
        comment: newComment,
        createdAt: new Date().toISOString()
      });
      toast.success('Review added successfully');
      setNewUserName('');
      setNewComment('');
      setNewRating(5);
      setIsAdding(false);
      fetchReviews();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
      toast.error('Failed to add review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      toast.success('Review deleted');
      setConfirmDelete(null);
      fetchReviews();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
      toast.error('Error deleting review');
    }
  };

  const filteredReviews = reviews.filter(r => {
    const matchesSearch = 
      r.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.comment?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRating = ratingFilter === 'all' || r.rating === ratingFilter;
    
    return matchesSearch && matchesRating;
  });

  if (loading && reviews.length === 0) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Header Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row gap-4 flex-grow max-w-2xl">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={20} />
            <input 
              type="text" 
              placeholder="Search reviews..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white focus:border-gold outline-none transition-all"
            />
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="btn-gold flex items-center justify-center space-x-2 whitespace-nowrap"
          >
            <Plus size={20} />
            <span>Add Review</span>
          </button>
        </div>
        
        <div className="flex bg-black p-1 rounded-xl border border-white/10 overflow-x-auto">
          <button 
            onClick={() => setRatingFilter('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
              ratingFilter === 'all' ? 'bg-gold text-white' : 'text-white/40 hover:text-white'
            }`}
          >
            All
          </button>
          {[5, 4, 3, 2, 1].map((r) => (
            <button 
              key={r}
              onClick={() => setRatingFilter(r)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all flex items-center space-x-1 whitespace-nowrap ${
                ratingFilter === r ? 'bg-gold text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              <span>{r}</span>
              <Star size={10} fill="currentColor" />
            </button>
          ))}
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg card-premium p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-white">Add New Review</h3>
                <button onClick={() => setIsAdding(false)} className="text-white/40 hover:text-white">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Member Name</label>
                  <input
                    type="text"
                    required
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all"
                    placeholder="Enter member name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Rating</label>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className={`p-2 rounded-lg transition-all ${
                          newRating >= star ? 'text-gold' : 'text-white/10'
                        }`}
                      >
                        <Star size={24} fill={newRating >= star ? "currentColor" : "none"} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Comment</label>
                  <textarea
                    required
                    rows={4}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all resize-none"
                    placeholder="Share the member's experience..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold flex items-center justify-center space-x-2"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Add Review</span>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReviews.map((review, i) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="card-premium relative group flex flex-col"
          >
            <Quote className="absolute top-6 right-6 text-gold/5 group-hover:text-gold/10 transition-colors" size={60} />
            
            <div className="flex items-center justify-between mb-6">
              <div className="flex text-gold">
                {[...Array(5)].map((_, j) => (
                  <Star 
                    key={j} 
                    size={14} 
                    fill={j < review.rating ? "currentColor" : "none"} 
                    className={j < review.rating ? "" : "text-white/10"}
                  />
                ))}
              </div>
              <button 
                onClick={() => setConfirmDelete(review.id!)}
                className="text-white/20 hover:text-red-500 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <p className="text-white/70 text-sm mb-8 italic leading-relaxed flex-grow">"{review.comment}"</p>
            
            <div className="pt-6 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold">
                  {review.userName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">{review.userName}</h4>
                  <p className="text-[10px] text-white/40 uppercase tracking-widest flex items-center space-x-1">
                    <Calendar size={10} className="text-gold" />
                    <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1 text-gold/60">
                <CheckCircle2 size={14} />
                <span className="text-[10px] uppercase tracking-widest">Verified</span>
              </div>
            </div>
          </motion.div>
        ))}
        {filteredReviews.length === 0 && (
          <div className="col-span-full py-20 text-center card-premium border-dashed">
            <p className="text-white/20 italic">No reviews found matching your search.</p>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />
    </div>
  );
}
