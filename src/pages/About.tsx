import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Phone, CheckCircle2, Loader2 } from 'lucide-react';
import { collection, getDocs, query, where, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { GYM_INFO } from '../constants';

export default function About() {
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1574673130244-c747e9d80461?q=80&w=2070&auto=format&fit=crop');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'gallery'),
      where('category', '==', 'Interior'),
      limit(1)
    );
    const unsubscribe = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setImageUrl(snap.docs[0].data().url);
      }
      setLoading(false);
    }, (error) => {
      console.error('Error fetching about image:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-gold animate-spin" />
      </div>
    );
  }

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
          <h1 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">About Us</h1>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">The Ultimate Fitness Destination</h2>
          <p className="text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            The Calcutta Fitness Studio Bhowanipore is more than just a gym. It's a premium fitness ecosystem designed to help you achieve your peak physical and mental performance.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-32">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-gold/5 rounded-full blur-3xl" />
            <img 
              src={imageUrl} 
              alt="Gym Interior" 
              className="rounded-3xl border border-white/10 shadow-2xl relative z-10 w-full object-cover aspect-[4/3]"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h3 className="text-3xl font-bold text-white">Why We Are Different</h3>
            <p className="text-white/70 leading-relaxed">
              Our studio features modern and spacious workout areas with high-quality equipment sourced from world-class manufacturers. We believe in providing a friendly workout environment where everyone feels motivated.
            </p>
            <ul className="space-y-4">
              {[
                'Professional & Certified Trainers',
                'State-of-the-art Strength & Cardio Equipment',
                'Personalized Workout & Diet Plans',
                'Spacious & Hygienic Environment',
                'Premium Locker & Shower Facilities'
              ].map((item, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center space-x-3 text-white/80"
                >
                  <CheckCircle2 size={20} className="text-gold" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: MapPin, title: 'Our Location', content: GYM_INFO.location },
            { icon: Clock, title: 'Opening Hours', content: `Every Day\n${GYM_INFO.openingHours}` },
            { icon: Phone, title: 'Contact Info', content: `${GYM_INFO.phone}\n${GYM_INFO.email}` }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
              className="card-premium flex flex-col items-center text-center p-10"
            >
              <item.icon size={40} className="text-gold mb-6" />
              <h4 className="text-xl font-bold text-white mb-4">{item.title}</h4>
              <p className="text-white/60 text-sm leading-relaxed whitespace-pre-line">{item.content}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
