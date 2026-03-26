import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Star, ShieldCheck, Loader2 } from 'lucide-react';
import { collection, getDocs, doc, getDocFromServer, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Trainer } from '../types';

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

const defaultTrainers = [
  {
    name: 'Rahul Sharma',
    specialization: 'Bodybuilding & Strength',
    experience: '8+ Years',
    certifications: ['ACE Certified', 'Nutrition Specialist'],
    photoUrl: 'https://images.unsplash.com/photo-1567013127542-490d757e51fe?q=80&w=1974&auto=format&fit=crop'
  },
  {
    name: 'Priya Das',
    specialization: 'Yoga & Flexibility',
    experience: '6+ Years',
    certifications: ['Yoga Alliance RYT 500', 'Pilates Certified'],
    photoUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Amit Kumar',
    specialization: 'CrossFit & HIIT',
    experience: '5+ Years',
    certifications: ['CrossFit Level 2', 'Kettlebell Specialist'],
    photoUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop'
  },
  {
    name: 'Sneha Roy',
    specialization: 'Weight Loss & Cardio',
    experience: '7+ Years',
    certifications: ['NASM CPT', 'Group Fitness Instructor'],
    photoUrl: 'https://images.unsplash.com/photo-1548690312-e3b507d17a4d?q=80&w=1974&auto=format&fit=crop'
  }
];

export default function Trainers() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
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

    const unsubscribe = onSnapshot(collection(db, 'trainers'), (snap) => {
      const fetchedTrainers = snap.docs.map(d => ({ id: d.id, ...d.data() } as Trainer));
      
      if (fetchedTrainers.length === 0) {
        setTrainers(defaultTrainers as Trainer[]);
      } else {
        setTrainers(fetchedTrainers);
      }
      setLoading(false);
    }, (error) => {
      console.error('Error fetching trainers:', error);
      handleFirestoreError(error, OperationType.GET, 'trainers');
      setTrainers(defaultTrainers as Trainer[]);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
          <h1 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Our Team</h1>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">Expert Trainers</h2>
          <p className="text-xl text-white/60 max-w-3xl mx-auto">
            Our certified professionals are dedicated to helping you reach your fitness goals with personalized guidance and motivation.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-gold animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {trainers.map((trainer, i) => (
              <motion.div
                key={trainer.id || i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
                className="card-premium group overflow-hidden"
              >
                <div className="h-72 -mx-6 -mt-6 mb-6 overflow-hidden relative">
                  <img 
                    src={trainer.photoUrl || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop'} 
                    alt={trainer.name} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <div className="flex space-x-2">
                      <Award size={20} className="text-gold" />
                      <Star size={20} className="text-gold" />
                      <ShieldCheck size={20} className="text-gold" />
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{trainer.name}</h3>
                <p className="text-gold text-xs uppercase tracking-widest mb-4">{trainer.specialization}</p>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">Experience</span>
                    <span className="text-white/80">{trainer.experience}</span>
                  </div>
                  <div className="border-t border-white/5 pt-3">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mb-2">Certifications</p>
                    <div className="flex flex-wrap gap-2">
                      {trainer.certifications.map((cert, j) => (
                        <span key={j} className="text-[10px] bg-white/5 text-white/70 px-2 py-1 rounded border border-white/10">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
