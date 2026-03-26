import { motion } from 'framer-motion';
import { CheckCircle2, Star, Zap, Crown, Target } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../constants';
import { toast } from 'sonner';

export default function Membership() {
  const handleSelectPlan = (planName: string) => {
    toast.success(`You've selected the ${planName}. Please complete your profile to proceed.`);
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
          <h1 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Pricing</h1>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">Membership Plans</h2>
          <p className="text-xl text-white/60 max-w-3xl mx-auto">
            Choose the perfect plan that fits your fitness goals and lifestyle. No hidden charges, just pure fitness.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
          {MEMBERSHIP_PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
              className={`card-premium relative flex flex-col ${i === 1 ? 'border-gold/50 scale-105 z-10 shadow-lg' : ''}`}
            >
              {i === 0 && <Target className="text-white/10 absolute top-6 right-6" size={40} />}
              {i === 1 && <Zap className="text-gold/20 absolute top-6 right-6" size={40} />}
              {i === 2 && <Crown className="text-gold absolute top-6 right-6" size={40} />}

              {i === 1 && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gold text-white text-[10px] font-bold px-4 py-1 rounded-full uppercase tracking-widest">
                  Most Popular
                </div>
              )}
              
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline space-x-1">
                  <span className="text-4xl font-bold text-gold">{plan.price.split('/')[0]}</span>
                  <span className="text-white/40 text-sm">/ month</span>
                </div>
              </div>

              <ul className="space-y-4 mb-12 flex-grow">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center space-x-3 text-white/70 text-sm">
                    <CheckCircle2 size={18} className="text-gold shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button 
                onClick={() => handleSelectPlan(plan.name)}
                className={`w-full py-4 rounded-full font-bold transition-all ${
                  i === 1 ? 'bg-gold text-white hover:bg-white hover:text-black' : 'border border-white/20 text-white hover:border-gold hover:text-gold'
                }`}
              >
                Get Started
              </button>
            </motion.div>
          ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-dark-gray rounded-3xl p-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-white mb-6">Corporate Membership</h3>
              <p className="text-white/60 mb-8 leading-relaxed">
                Boost your team's productivity and well-being with our custom corporate fitness packages. We offer special rates for groups of 10 or more.
              </p>
              <button className="btn-outline">Enquire Now</button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center"
              >
                <div className="text-3xl font-bold text-gold mb-2">20%</div>
                <div className="text-[10px] text-white/40 uppercase tracking-widest">Group Discount</div>
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center"
              >
                <div className="text-3xl font-bold text-gold mb-2">Free</div>
                <div className="text-[10px] text-white/40 uppercase tracking-widest">Health Checkup</div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
