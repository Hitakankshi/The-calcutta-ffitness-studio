import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider, 
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { Lock, LogIn, Chrome, UserPlus, Eye, EyeOff } from 'lucide-react';

export default function AdminLogin() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let user;
      if (isLogin) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        user = result.user;
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        user = result.user;
      }

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const isAdminEmail = ['wonderlightadventurefeedback@gmail.com', 'admintcf@gmail.com', 'hitakankshib@gmail.com'].some(
        e => e.toLowerCase() === user.email?.toLowerCase()
      );
      
      const isExistingAdmin = userDoc.exists() && userDoc.data()?.role === 'admin';

      if (isExistingAdmin || isAdminEmail) {
        if (isAdminEmail && !isExistingAdmin) {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Super Admin',
            role: 'admin',
            createdAt: new Date().toISOString()
          }, { merge: true });
        }
        toast.success(isLogin ? 'Admin login successful' : 'Admin account created');
        navigate('/admin/dashboard');
      } else {
        await auth.signOut();
        toast.error('Access denied. This account is not authorized as an admin.');
      }
    } catch (error: any) {
      console.error('Admin Auth Error:', error);
      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        toast.error('Invalid admin email or password. Please check your credentials or reset your password.');
      } else if (error.code === 'auth/email-already-in-use') {
        toast.error('Email already exists. Please sign in.');
        setIsLogin(true);
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Email/Password login is not enabled in Firebase Console. Please enable it in Authentication > Sign-in method.');
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error('Domain not authorized. Please check Firebase Console.');
      } else {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast.error('Please enter your admin email first.');
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Reset email sent to your admin inbox.');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setResetLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    setLoading(true);
    try {
      const { user } = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      const isAdminEmail = ['wonderlightadventurefeedback@gmail.com', 'admintcf@gmail.com', 'hitakankshib@gmail.com'].some(
        e => e.toLowerCase() === user.email?.toLowerCase()
      );
      
      const isExistingAdmin = userDoc.exists() && userDoc.data()?.role === 'admin';

      if (isExistingAdmin || isAdminEmail) {
        if (isAdminEmail && !isExistingAdmin) {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Super Admin',
            role: 'admin',
            createdAt: new Date().toISOString()
          }, { merge: true });
        }
        toast.success('Admin login successful');
        navigate('/admin/dashboard');
      } else {
        await auth.signOut();
        toast.error('Access denied. Admin account required.');
      }
    } catch (error: any) {
      console.error('Google Login Error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        toast.error('Login cancelled.');
      } else if (error.code === 'auth/operation-not-allowed') {
        toast.error('Google login is not enabled in Firebase Console. Please enable it in Authentication > Sign-in method.');
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error('Domain not authorized. Please check Firebase Console.');
      } else {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md card-premium"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={isLogin ? 'login' : 'signup'}
            initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="text-gold" size={32} />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                {isLogin ? 'Admin Portal' : 'Admin Registration'}
              </h2>
              <p className="text-white/40">
                {isLogin ? 'Secure access for studio management' : 'Create a new administrative account'}
              </p>
              {isLogin && (
                <p className="text-[10px] text-gold/50 mt-2 uppercase tracking-widest">
                  Default Admin: admintcf@gmail.com
                </p>
              )}
            </div>

            <form onSubmit={handleAuth} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all"
                  placeholder="admintcf@gmail.com"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-white/70">Password</label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      disabled={resetLoading}
                      className="text-xs text-gold hover:underline disabled:opacity-50"
                    >
                      {resetLoading ? 'Sending...' : 'Forgot Password?'}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-gold transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                    <span>{isLogin ? 'Enter Dashboard' : 'Register Admin'}</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8">
          <div className="relative flex items-center justify-center mb-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <span className="relative bg-black px-4 text-xs text-white/40 uppercase tracking-widest">Or continue with</span>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white hover:bg-white/10 transition-all flex items-center justify-center space-x-3"
          >
            <Chrome size={20} className="text-gold" />
            <span>Google Account</span>
          </button>
        </div>

        <p className="mt-10 text-center text-sm text-white/60">
          {isLogin ? "Need an admin account?" : "Already have an account?"}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-gold font-bold hover:underline"
          >
            {isLogin ? 'Register' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
