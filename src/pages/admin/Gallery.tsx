import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Trash2, 
  Image as ImageIcon, 
  X, 
  Loader2,
  Tag,
  Link as LinkIcon,
  Edit2,
  Download,
  CheckCircle2,
  ExternalLink,
  AlertTriangle
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  updateDoc,
  writeBatch,
  getDocFromServer,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { toast } from 'sonner';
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

interface GalleryItem {
  id: string;
  url: string;
  category: string;
  caption?: string;
  createdAt?: any;
  isDefault?: boolean;
  source?: 'gallery' | 'trainers' | 'default';
}

const defaultPhotos = [
  { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop', category: 'Hero/Equipment', caption: 'Home Hero Background' },
  { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=2070&auto=format&fit=crop', category: 'Workout', caption: 'Home Features Section' },
  { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?q=80&w=2069&auto=format&fit=crop', category: 'Ambience', caption: 'Home Facility Grid 1' },
  { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1975&auto=format&fit=crop', category: 'Facility', caption: 'Home Facility Grid 2' },
  { url: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=2069&auto=format&fit=crop', category: 'Facility', caption: 'Home Facility Grid 3' },
  { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=2070&auto=format&fit=crop', category: 'Community', caption: 'Home Facility Grid 4' },
  { url: 'https://images.unsplash.com/photo-1590239068512-632767248671?q=80&w=2067&auto=format&fit=crop', category: 'Facility', caption: 'Home Facility Grid 5' },
  { url: 'https://images.unsplash.com/photo-1570829460005-c840387bb1ca?q=80&w=1932&auto=format&fit=crop', category: 'Facility', caption: 'Home Facility Grid 6' },
  { url: 'https://images.unsplash.com/photo-1574673130244-c747e9d80461?q=80&w=2070&auto=format&fit=crop', category: 'Interior', caption: 'About Page Feature' },
  { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=2070&auto=format&fit=crop', category: 'Yoga', caption: 'Gallery Default - Yoga' },
  { url: 'https://images.unsplash.com/photo-1567013127542-490d757e51fe?q=80&w=1974&auto=format&fit=crop', category: 'Strength', caption: 'Gallery Default - Strength' },
  { url: 'https://images.unsplash.com/photo-1548690312-e3b507d17a4d?q=80&w=1974&auto=format&fit=crop', category: 'Cardio', caption: 'Gallery Default - Cardio' }
];

export default function AdminGallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState('All');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('Workout');
  const [newCaption, setNewCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmImport, setConfirmImport] = useState(false);

  const categories = ['Hero/Equipment', 'Workout', 'Facility', 'Ambience', 'Interior', 'Community', 'Yoga', 'Strength', 'Cardio', 'Training', 'Trainers', 'Site Assets'];
  const allCategories = ['All', ...categories];

  const getUsageBadge = (category: string) => {
    switch (category) {
      case 'Hero/Equipment': return 'Home Hero';
      case 'Workout': return 'Home Features';
      case 'Facility': return 'Home Gallery';
      case 'Ambience': return 'Home CTA';
      case 'Interior': return 'About Page';
      default: return null;
    }
  };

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
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      // Fetch Gallery Items
      const gQuery = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'));
      const gSnap = await getDocs(gQuery);
      const galleryItems = gSnap.docs.map(d => ({ 
        id: d.id, 
        ...d.data(),
        source: 'gallery'
      } as GalleryItem));

      // Fetch Trainer Images
      const tSnap = await getDocs(collection(db, 'trainers'));
      const trainerItems = tSnap.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          url: data.photoUrl,
          category: 'Trainers',
          caption: `Trainer: ${data.name}`,
          isDefault: false,
          source: 'trainers'
        } as GalleryItem;
      }).filter(item => item.url);

      // Default Site Assets
      const defaultAsAssets = defaultPhotos.map((p, i) => ({ 
        ...p, 
        id: `site-asset-${i}`, 
        isDefault: true, 
        source: 'default'
      } as GalleryItem));

      setItems([...galleryItems, ...trainerItems, ...defaultAsAssets]);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'gallery_and_trainers');
      toast.error('Failed to load gallery');
      setItems(defaultPhotos.map((p, i) => ({ 
        ...p, 
        id: `default-${i}`, 
        isDefault: true, 
        source: 'default'
      } as GalleryItem)));
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'gallery'), {
        url: newUrl,
        category: newCategory,
        caption: newCaption,
        createdAt: serverTimestamp()
      });
      toast.success('Image added to gallery');
      setNewUrl('');
      setNewCaption('');
      setIsAdding(false);
      fetchGallery();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'gallery');
      toast.error('Failed to add image');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !newUrl) return;

    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'gallery', editingItem.id), {
        url: newUrl,
        category: newCategory,
        caption: newCaption
      });
      toast.success('Image updated');
      setEditingItem(null);
      fetchGallery();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `gallery/${editingItem.id}`);
      toast.error('Failed to update image');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'gallery', id));
      toast.success('Image deleted');
      setItems(items.filter(item => item.id !== id));
      setConfirmDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `gallery/${id}`);
      toast.error('Failed to delete image');
    }
  };

  const handleImportDefaults = async () => {
    setImporting(true);
    try {
      const batch = writeBatch(db);
      defaultPhotos.forEach(photo => {
        const newDocRef = doc(collection(db, 'gallery'));
        batch.set(newDocRef, {
          url: photo.url,
          category: photo.category,
          caption: photo.caption,
          createdAt: serverTimestamp()
        });
      });
      await batch.commit();
      toast.success('Default photos imported successfully');
      setConfirmImport(false);
      fetchGallery();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'gallery_batch');
      toast.error('Failed to import defaults');
    } finally {
      setImporting(false);
    }
  };

  const startEditing = (item: GalleryItem) => {
    setEditingItem(item);
    setNewUrl(item.url);
    setNewCategory(item.category);
    setNewCaption(item.caption || '');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-10 h-10 text-gold animate-spin" />
      </div>
    );
  }

  const hasCustomImages = items.some(item => !item.isDefault);
  const filteredItems = filter === 'All' ? items : items.filter(item => item.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Gallery Management</h2>
          <p className="text-white/40 text-sm">Manage the images displayed on the website gallery</p>
        </div>
        <div className="flex items-center space-x-4">
          {!hasCustomImages && (
            <button
              onClick={() => setConfirmImport(true)}
              disabled={importing}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 active:scale-95 text-white rounded-xl border border-white/10 transition-all flex items-center space-x-2 text-sm font-medium"
            >
              {importing ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
              <span>Import Defaults</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setNewUrl('');
              setNewCaption('');
              setIsAdding(true);
            }}
            className="btn-gold flex items-center space-x-2 active:scale-95 transition-transform"
          >
            <Plus size={20} />
            <span>Add Image</span>
          </button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex bg-black p-1 rounded-xl border border-white/10 overflow-x-auto no-scrollbar">
        {allCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap active:scale-95 ${
              filter === cat ? 'bg-gold text-white shadow-lg shadow-gold/20' : 'text-white/40 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {(isAdding || editingItem) && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg card-premium p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-white">
                  {editingItem ? 'Edit Image' : 'Add New Image'}
                </h3>
                <button 
                  onClick={() => {
                    setIsAdding(false);
                    setEditingItem(null);
                  }} 
                  className="text-white/40 hover:text-white active:scale-90 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={editingItem ? handleUpdate : handleAdd} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2 flex items-center space-x-2">
                    <LinkIcon size={16} className="text-gold" />
                    <span>Image URL</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2 flex items-center space-x-2">
                    <Tag size={16} className="text-gold" />
                    <span>Category</span>
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">Caption (Optional)</label>
                  <input
                    type="text"
                    value={newCaption}
                    onChange={(e) => setNewCaption(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition-all"
                    placeholder="Studio interior view"
                  />
                </div>

                {newUrl && (
                  <div className="aspect-video rounded-xl overflow-hidden border border-white/10">
                    <img 
                      src={newUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                      onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x225?text=Invalid+Image+URL')}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-gold flex items-center justify-center space-x-2 active:scale-[0.98] transition-all"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {editingItem ? <CheckCircle2 size={20} /> : <Plus size={20} />}
                      <span>{editingItem ? 'Update Image' : 'Add to Gallery'}</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Add Image Card */}
        {filter === 'All' && !isAdding && !editingItem && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setNewUrl('');
              setNewCaption('');
              setIsAdding(true);
            }}
            className="group relative aspect-square rounded-2xl border-2 border-dashed border-white/10 hover:border-gold/50 hover:bg-gold/5 transition-all flex flex-col items-center justify-center space-y-4"
          >
            <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
              <Plus size={32} />
            </div>
            <div className="text-center">
              <p className="text-white font-bold">Add New Image</p>
              <p className="text-white/40 text-xs">Upload to gallery</p>
            </div>
          </button>
        )}

        {filteredItems.map((item) => (
          <motion.div
            key={item.id}
            layout
            className="group relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-white/5"
          >
            <img 
              src={item.url} 
              alt={item.caption} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-widest border ${
                  item.source === 'gallery' ? 'bg-gold/20 text-gold border-gold/30' : 
                  item.source === 'trainers' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 
                  'bg-white/10 text-white/60 border-white/20'
                }`}>
                  {item.source === 'gallery' ? 'Gallery' : item.source === 'trainers' ? 'Trainer' : 'Site Asset'}
                </span>
                {getUsageBadge(item.category) && (
                  <span className="text-[8px] font-bold px-2 py-1 rounded-full uppercase tracking-widest bg-white text-black border border-white">
                    Used in: {getUsageBadge(item.category)}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex-grow mr-4">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[10px] font-bold text-gold uppercase tracking-widest">
                      {item.category}
                    </span>
                  </div>
                  {item.caption && <p className="text-white text-sm font-medium line-clamp-2">{item.caption}</p>}
                </div>
                <div className="flex items-center space-x-2">
                  {item.source === 'gallery' && (
                    <>
                      <button
                        onClick={() => startEditing(item)}
                        className="p-2 bg-white/10 text-white rounded-lg hover:bg-gold hover:text-black active:scale-90 transition-all"
                        title="Edit Image"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(item.id)}
                        className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500 hover:text-white active:scale-90 transition-all"
                        title="Delete Image"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                  {item.source === 'trainers' && (
                    <Link
                      to="/admin/trainers"
                      className="p-2 bg-white/10 text-white rounded-lg hover:bg-gold hover:text-black active:scale-90 transition-all"
                      title="Manage Trainer"
                    >
                      <ExternalLink size={16} />
                    </Link>
                  )}
                  {item.source === 'default' && (
                    <button
                      onClick={() => {
                        setNewCategory(item.category);
                        setNewUrl('');
                        setNewCaption(`Replacement for ${item.caption}`);
                        setIsAdding(true);
                      }}
                      className="p-2 bg-white/10 text-white rounded-lg hover:bg-gold hover:text-black active:scale-90 transition-all"
                      title="Replace Site Asset"
                    >
                      <Plus size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
            {item.isDefault && (
              <div className="absolute top-4 left-4">
                <span className="bg-black/60 backdrop-blur-md text-white/60 text-[8px] font-bold px-2 py-1 rounded uppercase tracking-widest border border-white/10">
                  Default
                </span>
              </div>
            )}
          </motion.div>
        ))}
        {items.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <ImageIcon className="text-white/10 mb-4" size={48} />
            <p className="text-white/40">No images in gallery yet</p>
          </div>
        )}
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        title="Delete Image"
        message="Are you sure you want to delete this image? This action cannot be undone."
        confirmText="Delete"
        isDestructive
      />

      <ConfirmModal
        isOpen={confirmImport}
        onClose={() => setConfirmImport(false)}
        onConfirm={handleImportDefaults}
        loading={importing}
        title="Import Default Photos"
        message="This will import all default photos into your database so you can manage them. Continue?"
        confirmText="Import"
      />
    </div>
  );
}
