import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { ArrowRight, CheckCircle2, Star, Users, Award, Dumbbell, Wrench, Clock, Heart, TrendingUp, TrendingDown, User, Quote, Loader2 } from 'lucide-react';
import { GYM_INFO, MEMBERSHIP_PLANS } from '../constants';
import SplitText from '../components/SplitText';
import CountUp from '../components/CountUp';

const DEFAULT_IMAGES = {
  hero: 'https://img.sanishtech.com/u/30e682e0d1eb26e837c10339b87841d4.jpeg',
  features: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
  facility: [
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?q=80&w=2069&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1975&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=2069&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop',
    'https://media.base44.com/images/public/69c2b324eb171eeccb36dec8/0aa6a882d_IMG_20260324_224217.jpg',
    'https://images.unsplash.com/photo-1570829460005-c840387bb1ca?q=80&w=1932&auto=format&fit=crop'
  ],
  cta: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop'
};

const Hero = ({ image }: { image: string }) => (
  <section className="relative h-screen flex items-center justify-center overflow-hidden">
    {/* Video Background Placeholder */}
    <div className="absolute inset-0 z-0">
      <div className="absolute inset-0 bg-black/80 z-10" />
      <img 
        src={image} 
        alt="Gym Background" 
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
    </div>

    <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <SplitText
          tag="h1"
          className="text-5xl md:text-8xl font-bold text-white mb-6 tracking-tight"
          textAlign="center"
          delay={40}
        >
          THE <span className="text-gold">CALCUTTA</span> <br />
          FITNESS STUDIO
        </SplitText>
        <p className="text-xl md:text-2xl text-white/80 mb-10 font-light tracking-widest uppercase">
          {GYM_INFO.tagline}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
            <Link to="/auth" className="btn-gold block w-full">
              Join Now
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="w-full sm:w-auto">
            <Link to="/contact" className="btn-outline block w-full">
              Book Free Trial
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>

    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 1 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/30 animate-bounce"
    >
      <ArrowRight size={32} className="rotate-90" />
    </motion.div>
  </section>
);

const Stats = () => (
  <section className="py-20 bg-dark-gray border-y border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
        {[
          { label: 'Happy Members', value: 500, suffix: '+', icon: Users },
          { label: 'Expert Trainers', value: 15, suffix: '+', icon: Award },
          { label: 'Modern Equipments', value: 100, suffix: '+', icon: Dumbbell },
          { label: 'Reviews', value: 5.0, suffix: ' ⭐', icon: Star },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
          >
            <stat.icon className="mx-auto text-gold mb-4" size={32} />
            <div className="text-3xl font-bold text-white mb-1">
              <CountUp to={stat.value} duration={2} />
              {stat.suffix}
            </div>
            <div className="text-sm text-white/50 uppercase tracking-widest">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Features = ({ image }: { image: string }) => (
  <section className="py-24 bg-black overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left Column: Image with Badge */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10">
            <img 
              src={image} 
              alt="Gym Interior" 
              className="w-full h-[500px] object-cover transition-transform duration-700 hover:scale-105"
              referrerPolicy="no-referrer"
            />
            {/* Red Badge */}
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
              viewport={{ once: true }}
              className="absolute bottom-6 right-6 bg-gold p-6 rounded-2xl shadow-2xl border border-white/20 text-center min-w-[140px]"
            >
              <div className="text-4xl font-bold text-white mb-1">6+</div>
              <div className="text-xs text-white/80 font-medium uppercase tracking-wider leading-tight">
                Years of <br /> Excellence
              </div>
            </motion.div>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-gold/10 rounded-full blur-3xl -z-10" />
          <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-gold/5 rounded-full blur-3xl -z-10" />
        </motion.div>

        {/* Right Column: Content */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Why Choose Us</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-white mb-10 leading-tight">
            More Than Just a Gym— <br />
            <span className="text-gold">Your Fitness Partner</span>
          </h3>

          <div className="space-y-8">
            {[
              {
                title: 'Certified Trainers',
                desc: 'All our trainers hold professional certifications and have 5+ years of hands-on coaching experience.',
                icon: Award
              },
              {
                title: 'Modern Equipment',
                desc: 'Fully loaded with premium machines, free weights, functional training rigs, and cardio equipment.',
                icon: Wrench
              },
              {
                title: 'Flexible Membership',
                desc: 'Choose from monthly, quarterly, or annual plans. No lock-in contracts—join on your own terms.',
                icon: Clock
              },
              {
                title: 'Friendly Environment',
                desc: 'A welcoming community for all fitness levels. No judgement—just support, discipline, and results.',
                icon: Heart
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="flex items-start space-x-6 group"
              >
                <div className="w-14 h-14 bg-dark-gray rounded-xl flex items-center justify-center shrink-0 border border-white/5 transition-all group-hover:border-gold/50 group-hover:bg-gold/10">
                  <item.icon className="text-gold" size={28} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white mb-2 group-hover:text-gold transition-colors">{item.title}</h4>
                  <p className="text-white/60 text-sm leading-relaxed max-w-md">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

const FacilityGallery = ({ images }: { images: string[] }) => (
  <section className="py-24 bg-black">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Inside the Studio</h2>
        <h3 className="text-4xl md:text-5xl font-bold text-white mb-4">Our World-Class Facility</h3>
        <p className="text-white/50 text-sm tracking-widest uppercase">Designed for performance. Built for results.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[200px]">
        {/* Large Tall Image */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="md:col-span-2 md:row-span-2 rounded-2xl overflow-hidden border border-white/10"
        >
          <img 
            src={images[0] || DEFAULT_IMAGES.facility[0]} 
            alt="Facility 1" 
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Small Images Row 1 & 2 */}
        {images.slice(1, 5).map((src, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className="rounded-2xl overflow-hidden border border-white/10"
          >
            <img 
              src={src} 
              alt={`Facility ${i + 2}`} 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        ))}

        {/* Wide Image */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="md:col-span-2 md:row-span-2 rounded-2xl overflow-hidden border border-white/10"
        >
          <img 
            src={images[5] || DEFAULT_IMAGES.facility[5]} 
            alt="Facility 6" 
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* More Small Images */}
        {images.slice(6, 8).map((src, i) => (
          <motion.div 
            key={i + 4}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: (i + 4) * 0.1 }}
            viewport={{ once: true }}
            className="rounded-2xl overflow-hidden border border-white/10"
          >
            <img 
              src={src} 
              alt={`Facility ${i + 7}`} 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

const Programs = () => (
  <section className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Our Programs</h2>
        <h3 className="text-4xl md:text-5xl font-bold text-black mb-6">Programs Built for Results</h3>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Whether you want to lose weight, gain muscle, or just feel stronger—we have a plan for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
        {[
          {
            title: 'Strength Training',
            desc: 'Build raw power with our fully equipped strength zone. Free weights, squat racks, and plate-loaded machines for every level.',
            icon: Dumbbell
          },
          {
            title: 'Personal Training',
            desc: 'One-on-one coaching with certified trainers who design custom programs tailored to your body, goals, and lifestyle.',
            icon: User
          },
          {
            title: 'Weight Loss Programs',
            desc: 'Science-backed fat loss programs combining cardio, resistance training, and nutrition guidance for lasting results.',
            icon: TrendingDown
          },
          {
            title: 'Muscle Gain Plans',
            desc: 'Structured hypertrophy programs with progressive overload, diet planning, and expert form correction for maximum gains.',
            icon: TrendingUp
          }
        ].map((program, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center text-gold mb-6">
              <program.icon size={28} />
            </div>
            <h4 className="text-xl font-bold text-black mb-4">{program.title}</h4>
            <p className="text-gray-500 text-sm leading-relaxed">
              {program.desc}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-3xl overflow-hidden h-[400px]"
        >
          <img 
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
            alt="Program 1" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: true }}
          className="rounded-3xl overflow-hidden h-[400px]"
        >
          <img 
            src="https://media.base44.com/images/public/69c2b324eb171eeccb36dec8/0aa6a882d_IMG_20260324_224217.jpg" 
            alt="Program 2" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </div>
  </section>
);

const Testimonials = () => (
  <section className="py-24 bg-light-gray">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Trusted by 300+ Members in Kolkata</h2>
        <h3 className="text-4xl md:text-5xl font-bold text-black mb-4">What Our Members Say</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          {
            name: 'Aarav Mukherjee',
            achievement: 'Lost 18 kg in 6 months',
            text: '"The trainers at Calcutta Fitness Studio changed my life. I walked in overweight and walked out a completely different person. The discipline and support here is unmatched."',
            initial: 'A'
          },
          {
            name: 'Priya Chatterjee',
            achievement: 'Working Professional',
            text: '"As someone with a hectic 9-to-6 schedule, the flexible timings are a blessing. The trainers are incredibly supportive and the environment motivates you every single day."',
            initial: 'P'
          },
          {
            name: 'Rohan Das',
            achievement: 'Gained 12 kg muscle',
            text: '"Best gym in Bhowanipore, hands down. The equipment is top-notch and the personal training program helped me gain lean muscle mass effectively. Highly recommended!"',
            initial: 'R'
          }
        ].map((testimonial, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col h-full"
          >
            <div className="flex mb-4 gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className="text-yellow-400 fill-yellow-400" />
              ))}
            </div>
            <Quote className="text-gold/20 mb-4" size={40} />
            <p className="text-gray-600 text-sm leading-relaxed mb-8 flex-grow italic">
              {testimonial.text}
            </p>
            <div className="flex items-center space-x-4 pt-6 border-t border-gray-50">
              <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center text-gold font-bold text-lg">
                {testimonial.initial}
              </div>
              <div>
                <h4 className="text-sm font-bold text-black">{testimonial.name}</h4>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{testimonial.achievement}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white px-6 py-3 rounded-full shadow-md border border-gray-100 flex items-center space-x-4"
        >
          <div className="flex items-center space-x-2">
            <span className="font-bold text-black">4.6</span>
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} className={i < 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
              ))}
            </div>
          </div>
          <div className="h-4 w-[1px] bg-gray-200" />
          <span className="text-xs text-gray-400">Based on 300+ Google Reviews</span>
        </motion.div>
      </div>
    </div>
  </section>
);

const TransformationStories = () => (
  <section className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Real Results, Real People</h2>
        <h3 className="text-4xl md:text-5xl font-bold text-black mb-4">Stories That Inspire</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          {
            name: 'Ankit S., 28',
            achievement: 'Lost 22 kg in 8 months',
            text: '"Ankit came to us at 98 kg, frustrated with yo-yo diets. With our structured weight loss program and nutrition guidance, he dropped to 76 kg and built visible muscle definition. Today, he runs 5K every weekend."',
            initial: 'A',
            stats: [
              { value: '22 kg', label: 'Weight Lost' },
              { value: '8 months', label: 'Duration' },
              { value: '-14%', label: 'Body Fat' }
            ]
          },
          {
            name: 'Sneha M., 24',
            achievement: 'Gained confidence & strength',
            text: '"Sneha was a complete beginner who had never stepped into a gym. Our trainers built her confidence day by day. In 6 months, she went from struggling with bodyweight squats to deadlifting 60 kg."',
            initial: 'S',
            stats: [
              { value: '60 kg', label: 'Deadlift' },
              { value: '6 months', label: 'Duration' },
              { value: '+200%', label: 'Strength' }
            ]
          },
          {
            name: 'Rajat D., 32',
            achievement: 'Gained 14 kg lean muscle',
            text: '"Rajat was skinny and underconfident. With our muscle gain program and personalized diet plan, he packed on 14 kg of lean muscle mass. His transformation inspired his entire friend group to join."',
            initial: 'R',
            stats: [
              { value: '14 kg', label: 'Muscle Gained' },
              { value: '10 months', label: 'Duration' },
              { value: '100%', label: 'Confidence' }
            ]
          }
        ].map((story, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className="bg-white rounded-[2rem] overflow-hidden shadow-xl border border-gray-100 flex flex-col"
          >
            {/* Top Header */}
            <div className="bg-black p-8 flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-gold font-bold text-lg border border-white/5">
                {story.initial}
              </div>
              <div>
                <h4 className="text-white font-bold">{story.name}</h4>
                <p className="text-gold text-xs font-medium">{story.achievement}</p>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 flex-grow">
              <p className="text-gray-500 text-sm leading-relaxed mb-8 italic">
                {story.text}
              </p>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                {story.stats.map((stat, j) => (
                  <div key={j} className="bg-gray-50 rounded-2xl p-3 text-center">
                    <div className="text-gold font-bold text-sm mb-1">{stat.value}</div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-wider leading-tight">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-center">
        <p className="text-gray-500 mb-8">Ready to write your own transformation story?</p>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to="/contact" className="btn-gold inline-flex items-center space-x-2 px-10 py-4">
            <span>Start Your Journey</span>
            <ArrowRight size={20} />
          </Link>
        </motion.div>
      </div>
    </div>
  </section>
);

const MembershipPreview = () => (
  <section className="py-24 bg-dark-gray">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-20">
        <h2 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Pricing</h2>
        <h3 className="text-4xl md:text-5xl font-bold text-white">Membership Plans</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {MEMBERSHIP_PLANS.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            viewport={{ once: true }}
            className={`card-premium relative ${i === 1 ? 'border-gold/50 scale-105 z-10' : ''}`}
          >
            {i === 1 && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gold text-white text-[10px] font-bold px-4 py-1 rounded-full uppercase tracking-widest">
                Most Popular
              </div>
            )}
            <h4 className="text-2xl font-bold text-white mb-2">{plan.name}</h4>
            <div className="text-4xl font-bold text-gold mb-8">{plan.price}</div>
            <ul className="space-y-4 mb-10">
              {plan.features.map((feature, j) => (
                <li key={j} className="flex items-center space-x-3 text-white/70 text-sm">
                  <CheckCircle2 size={18} className="text-gold" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link to="/membership" className={`block w-full text-center py-3 rounded-full font-bold transition-all ${
              i === 1 ? 'bg-gold text-white hover:bg-black' : 'border border-white/20 text-white hover:border-gold hover:text-gold'
            }`}>
              Select Plan
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default function Home() {
  const [images, setImages] = useState({
    hero: DEFAULT_IMAGES.hero,
    features: DEFAULT_IMAGES.features,
    facility: DEFAULT_IMAGES.facility,
    cta: DEFAULT_IMAGES.cta
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'gallery'));
    const unsubscribe = onSnapshot(q, (snap) => {
      const galleryItems = snap.docs.map(d => d.data());

      const heroImg = galleryItems.find(item => item.category === 'Hero/Equipment')?.url || DEFAULT_IMAGES.hero;
      const featuresImg = galleryItems.find(item => item.category === 'Workout')?.url || DEFAULT_IMAGES.features;
      const facilityImgs = galleryItems.filter(item => item.category === 'Facility').map(item => item.url);
      const ctaImg = galleryItems.find(item => item.category === 'Ambience')?.url || DEFAULT_IMAGES.cta;

      setImages({
        hero: heroImg,
        features: featuresImg,
        facility: facilityImgs.length >= 8 ? facilityImgs : DEFAULT_IMAGES.facility,
        cta: ctaImg
      });
      setLoading(false);
    }, (error) => {
      console.error('Error fetching home images:', error);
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
    <div className="bg-black">
      <Hero image={images.hero} />
      <Stats />
      <Features image={images.features} />
      <FacilityGallery images={images.facility} />
      <Programs />
      <Testimonials />
      <TransformationStories />
      <MembershipPreview />
      
      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={images.cta} 
            alt="CTA Background" 
            className="w-full h-full object-cover opacity-10"
            referrerPolicy="no-referrer"
          />
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-4xl mx-auto px-4 text-center"
        >
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">Ready to Transform Your Life?</h2>
          <p className="text-xl text-white/70 mb-12">Join the best fitness community in Bhowanipore today and start your journey towards a healthier you.</p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link to="/auth" className="btn-gold text-lg px-12 py-4">
              Get Started Now
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
