export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: string;
  features: string[];
}

export interface Trainer {
  id?: string;
  name: string;
  specialization: string;
  experience: string;
  certifications: string[];
  photoUrl: string;
}

export interface Review {
  id?: string;
  userId?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface GalleryItem {
  id?: string;
  url: string;
  caption: string;
  category: string;
  createdAt: string;
}

export interface Booking {
  id?: string;
  userId?: string;
  type: 'trial' | 'session';
  date: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  name: string;
  email: string;
  phone: string;
}
