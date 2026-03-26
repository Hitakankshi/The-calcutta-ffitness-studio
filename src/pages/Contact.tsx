import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { GYM_INFO } from '../constants';
import { toast } from 'sonner';

export default function Contact() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Message sent! We will get back to you soon.');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-32 pb-20 bg-black min-h-screen"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h1 className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">Get In Touch</h1>
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-8">Contact Us</h2>
          <p className="text-xl text-white/60 max-w-3xl mx-auto">
            Have questions? We're here to help. Reach out to us via phone, email, or visit our studio.
          </p>
        </motion.div>

        {/* Visit Our Studio Section (Matching Image) */}
        <div className="bg-white rounded-[40px] p-8 md:p-16 mb-20 shadow-2xl overflow-hidden">
          <div className="text-center mb-12">
            <span className="text-[#FF3B30] text-xs font-bold uppercase tracking-[0.3em] block mb-4">Find Us</span>
            <h3 className="text-4xl md:text-5xl font-black text-black">Visit Our Studio</h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Map Column */}
            <div className="rounded-3xl overflow-hidden h-[400px] border border-gray-100 shadow-lg">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3685.293674681682!2d88.3491953!3d22.5306636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02771234567890%3A0x1234567890abcdef!2s6%2C%20Ramesh%20Mitra%20Rd%2C%20Bakul%20Bagan%2C%20Kalighat%2C%20Kolkata%2C%20West%20Bengal%20700025!5e0!3m2!1sen!2sin!4v1711350000000!5m2!1sen!2sin" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>

            {/* Info Cards Column */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { 
                  icon: MapPin, 
                  title: 'Address', 
                  content: GYM_INFO.location + ', India' 
                },
                { 
                  icon: Phone, 
                  title: 'Phone', 
                  content: `${GYM_INFO.phone}\n${GYM_INFO.phoneSecondary}` 
                },
                { 
                  icon: Clock, 
                  title: 'Hours', 
                  content: GYM_INFO.openingHours 
                },
                { 
                  icon: Mail, 
                  title: 'Email', 
                  content: GYM_INFO.email 
                }
              ].map((item, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm hover:shadow-md transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF3B30]/10 flex items-center justify-center text-[#FF3B30] mb-6">
                    <item.icon size={24} />
                  </div>
                  <h4 className="text-black font-black text-lg mb-3">{item.title}</h4>
                  <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-line font-medium">
                    {item.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-12"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-gold/10 border border-gold/20 rounded-3xl p-8"
            >
              <h4 className="text-xl font-bold text-white mb-4 flex items-center space-x-3">
                <MessageCircle className="text-gold" />
                <span>Quick Support</span>
              </h4>
              <p className="text-white/70 mb-6 text-sm">Need a quick response? Message us on WhatsApp for instant assistance with memberships or trials.</p>
              <motion.a 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href={`https://wa.me/${GYM_INFO.whatsapp.replace(/\D/g, '')}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-gold !bg-[#25D366] !text-white flex items-center justify-center space-x-2"
              >
                <MessageCircle size={20} />
                <span>Chat on WhatsApp</span>
              </motion.a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="card-premium p-10"
          >
            <h3 className="text-2xl font-bold text-white mb-8">Send a Message</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Full Name</label>
                  <input type="text" required className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all" />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Email Address</label>
                  <input type="email" required className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all" />
                </motion.div>
              </div>
              <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Subject</label>
                <select className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all">
                  <option>Membership Inquiry</option>
                  <option>Free Trial Booking</option>
                  <option>Personal Training</option>
                  <option>Other</option>
                </select>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Message</label>
                <textarea rows={5} required className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all resize-none"></textarea>
              </motion.div>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                className="w-full btn-gold flex items-center justify-center space-x-2"
              >
                <Send size={20} />
                <span>Send Message</span>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
