import { MembershipPlan } from './types';

export const GYM_INFO = {
  name: "The Calcutta Fitness Studio Plus Bhowanipore",
  tagline: "Best Gym in Bhowanipore",
  location: "6, Ramesh Mitra Rd, Bakul Bagan, Kalighat, Kolkata, West Bengal 700025",
  openingHours: "Mon-Sat: 5:30 AM – 10:00 PM, Sunday: 7:00 AM – 1:00 PM",
  phone: "+91 98765 43210",
  phoneSecondary: "+91 33 2456 7890",
  whatsapp: "+91 98765 43210",
  email: "info@calcuttafitness.com",
};

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'basic',
    name: 'Basic Plan',
    price: '₹1500/mo',
    features: ['Gym Access', 'Standard Equipment', 'Locker Room']
  },
  {
    id: 'standard',
    name: 'Standard Plan',
    price: '₹2500/mo',
    features: ['Gym Access', 'Personal Trainer (2 sessions/mo)', 'Diet Guidance', 'Locker Room']
  },
  {
    id: 'premium',
    name: 'Premium Plan',
    price: '₹4000/mo',
    features: ['Full Gym Access', 'Dedicated Personal Trainer', 'Customized Diet Plan', 'Premium Locker Room', 'Spa Access']
  }
];
