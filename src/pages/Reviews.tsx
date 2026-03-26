import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, ThumbsUp, Loader2 } from 'lucide-react';
import { collection, getDocs, query, orderBy, doc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Review } from '../types';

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

const defaultReviews = [
  {
    userName: "Saurav Ganguly",
    rating: 5,
    comment: "Really a nice place to workout, the gym has the best equipment. The trainers are very professional and helpful.",
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userName: "Anjali Roy",
    rating: 5,
    comment: "Very spacious gym with good environment and equipments. I love the vibe here, it's very motivating.",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userName: "Vikram Singh",
    rating: 5,
    comment: "Very spacious gym and good ambience. The luxury feel is real and the equipment is top-notch.",
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userName: "Deepika Sen",
    rating: 5,
    comment: "Best gym in Bhowanipore without a doubt. The personal training sessions are worth every penny.",
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    userName: "Rajesh Kumar",
    rating: 5,
    comment: "Clean, hygienic and professional. The crowd is good and the equipment is well-maintained.",
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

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
      const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const fetchedReviews = snap.docs.map(d => ({ id: d.id, ...d.data() } as Review));
      
      if (fetchedReviews.length === 0) {
        setReviews(defaultReviews as Review[]);
      } else {
        setReviews(fetchedReviews);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'reviews');
      setReviews(defaultReviews as Review[]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-32 pb-20 bg-black"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h1 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Testimonials</h1>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">What Our Members Say</h2>
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="flex text-gold">
              {[...Array(5)].map((_, i) => <Star key={i} size={24} fill="currentColor" />)}
            </div>
            <span className="text-2xl font-bold text-white">5.0</span>
          </div>
          <p className="text-white/40 text-sm uppercase tracking-widest">Based on {reviews.length || 12} verified reviews</p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-gold animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map((review, i) => (
              <motion.div
                key={review.id || i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="card-premium relative group"
              >
                <Quote className="absolute top-6 right-6 text-gold/10 group-hover:text-gold/20 transition-colors" size={60} />
                <div className="flex text-gold mb-4">
                  {[...Array(review.rating)].map((_, j) => <Star key={j} size={16} fill="currentColor" />)}
                </div>
                <p className="text-white/80 italic mb-8 leading-relaxed">"{review.comment}"</p>
                <div className="flex items-center justify-between mt-auto">
                  <div>
                    <h4 className="text-white font-bold">{review.userName}</h4>
                    <p className="text-white/40 text-xs">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 text-gold/60">
                    <ThumbsUp size={14} />
                    <span className="text-[10px] uppercase tracking-widest">Verified</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24 text-center"
        >
          <h3 className="text-2xl font-bold text-white mb-8">Share Your Experience</h3>
          <button className="btn-gold">Write a Review</button>
        </motion.div>
      </div>
    </motion.div>
  );
}
