'use client';

import { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingCart, Send, User, LogOut, Menu as Hamburger, X, Star } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';




export default function Home() {
  const [cart, setCart] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


  // Reviews State
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    type: 'Delivery' as 'Delivery' | 'Pickup',
    address: 'Katugastota',
  });

  // ==================== MENU DATA WITH FULL NAMES ====================
  const menu = [
    {
      category: 'Fried Rice',
      items: [
        { name: 'Vegetable Fried Rice', price: 450 },
        { name: 'Egg Fried Rice', price: 550 },
        { name: 'Chicken Fried Rice', price: 650 },
        { name: 'Fish Fried Rice', price: 650 },
        { name: 'Sausage Fried Rice', price: 650 },
        { name: 'Sea Food Fried Rice', price: 990 },
        { name: 'Meat Balls Fried Rice', price: 650 },
        { name: 'Mix Fried Rice', price: 1350 },
      ],
    },
    {
      category: 'Devilled Items',
      items: [
        { name: 'Mixed Devilled', price: 2200 },
        { name: 'Chicken Devilled', price: 1600 },
        { name: 'Beef Devilled', price: 1990 },
        { name: 'Sausage Devilled', price: 1600 },
        { name: 'Sea Food Devilled', price: 1990 },
        { name: 'Cuttle Fish Devilled', price: 1990 },
        { name: 'Prawns Devilled', price: 1750 },
        { name: 'Chicken Nuggets Devilled', price: 1350 },
        { name: 'Meat Balls Devilled', price: 1600 },
      ],
    },
    {
      category: 'Kottu',
      items: [
        { name: 'Vegetable Kottu', price: 500 },
        { name: 'Egg Kottu', price: 600 },
        { name: 'Chicken Kottu', price: 750 },
        { name: 'Fish Kottu', price: 750 },
        { name: 'Sausage Kottu', price: 750 },
        { name: 'Sea Food Kottu', price: 1090 },
        { name: 'Meat Balls Kottu', price: 750 },
        { name: 'Mix Kottu', price: 1550 },
      ],
    },
    {
      category: 'Soups',
      items: [
        { name: 'Chicken Soup', price: 750 },
        { name: 'Beef Soup', price: 990 },
        { name: 'Vegetable Soup', price: 600 },
      ],
    },
  ];

  // ==================== AUTH & PROFILE ====================
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await loadProfile(currentUser.uid);   // ← This was sometimes not waiting
      } else {
        setUser(null);
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    const docRef = doc(db, 'profiles', userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      setProfile(data);
      setCustomer({
        name: data.name || '',
        phone: data.phone || '',
        type: 'Delivery',
        address: data.address || 'Katugastota',
      });
    } else {
      // Create default profile if it doesn't exist
      await setDoc(docRef, {
        name: '',
        phone: '',
        address: 'Katugastota',
      });
      setProfile({ name: '', phone: '', address: 'Katugastota' });
      setCustomer({
        name: '',
        phone: '',
        type: 'Delivery',
        address: 'Katugastota',
      });
    }
  };




  // Auto-save profile whenever customer details change
  useEffect(() => {
    if (!user) return;

    const timeout = setTimeout(async () => {
      const docRef = doc(db, 'profiles', user.uid);
      await setDoc(docRef, {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
      }, { merge: true });
    }, 800);

    return () => clearTimeout(timeout);
  }, [customer, user]);

  const handleAuth = async () => {
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        alert('✅ Account created successfully!');
      }
      setShowAuthModal(false);
    } catch (error: any) {
      alert(error.message);
    }
    setLoading(false);
  };

  const logout = async () => {
    await signOut(auth);
  };

    // ==================== REVIEWS FUNCTIONS ====================
  const loadReviews = async () => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const reviewsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setReviews(reviewsData);
  };

  const submitReview = async () => {
    if (!user) {
      alert("Please login to leave a review");
      return;
    }
    if (!newReviewText.trim()) {
      alert("Please write a review");
      return;
    }

    await addDoc(collection(db, 'reviews'), {
      userId: user.uid,
      userName: profile?.name || user.email?.split('@')[0] || 'Anonymous',
      rating: newReviewRating,
      comment: newReviewText,
      createdAt: new Date()
    });

    setNewReviewText('');
    setNewReviewRating(5);
    loadReviews();
    alert("Thank you for your review! ❤️");
  };

  // Load reviews when page loads
  useEffect(() => {
    loadReviews();
  }, []);

  // ==================== CART FUNCTIONS ====================
  const addToCart = (item: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.name === item.name);
      if (existing) return prev.map((i) => i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQuantity = (name: string, qty: number) => {
    if (qty < 1) return removeFromCart(name);
    setCart((prev) => prev.map((i) => i.name === name ? { ...i, quantity: qty } : i));
  };

  const removeFromCart = (name: string) => {
    setCart((prev) => prev.filter((i) => i.name !== name));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const sendWhatsAppOrder = () => {
    if (!customer.name || !customer.phone) {
      alert('Please fill your name and phone number');
      return;
    }
    const orderText = cart.map((item) => `• ${item.name} × ${item.quantity} = Rs. ${item.price * item.quantity}`).join('\n');
    const message = encodeURIComponent(`🍽️ New Order - KĀMA & Co

Name: ${customer.name}
Phone: ${customer.phone}
${customer.type}: ${customer.address}

Order:
${orderText}

Total: Rs. ${total}

Thank you! 🙏`);
    window.open(`https://wa.me/94778847123?text=${message}`, '_blank');
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      {/* HEADER WITH HAMBURGER */}
      <header className="border-b border-gray-800 py-4 sticky top-0 bg-black z-50">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white text-black flex items-center justify-center text-3xl font-bold rounded-xl">K</div>
            <div>
              <h1 className="text-2xl font-bold tracking-widest">KĀMA &amp; Co</h1>
              <p className="text-xs text-gray-400 -mt-1">EAT • DRINK • ENJOY</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex gap-8 text-sm">
            <a href="#menu" className="hover:text-orange-400">Menu</a>
            <a href="#gallery" className="hover:text-orange-400">Gallery</a>
            <a href="#reservations" className="hover:text-orange-400">Reservations</a>
            <a href="#contact" className="hover:text-orange-400">Contact</a>
          </nav>

          {/* Desktop User */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-orange-400 text-sm">Hi, {profile?.name || user.email?.split('@')[0]}</span>
                <button onClick={logout} className="text-sm hover:text-red-400">Logout</button>
              </div>
            ) : (
              <button onClick={() => setShowAuthModal(true)} className="bg-orange-500 hover:bg-orange-600 px-5 py-2 rounded-2xl text-sm font-medium">Login</button>
            )}
          </div>

          {/* Hamburger */}
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden">
            {isMobileMenuOpen ? <X size={28} /> : <Hamburger size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-zinc-900 border-t border-gray-800 py-6 px-4">
            <div className="flex flex-col gap-6 text-lg">
              <a href="#menu" className="hover:text-orange-400" onClick={() => setIsMobileMenuOpen(false)}>Menu</a>
              <a href="#gallery" className="hover:text-orange-400" onClick={() => setIsMobileMenuOpen(false)}>Gallery</a>
              <a href="#reservations" className="hover:text-orange-400" onClick={() => setIsMobileMenuOpen(false)}>Reservations</a>
              <a href="#contact" className="hover:text-orange-400" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
              {user ? (
                <button onClick={() => { logout(); setIsMobileMenuOpen(false); }} className="text-red-400 text-left">Logout</button>
              ) : (
                <button onClick={() => { setShowAuthModal(true); setIsMobileMenuOpen(false); }} className="bg-orange-500 py-3 rounded-2xl text-center">Login</button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <div className="bg-gradient-to-br from-black to-zinc-900 py-12 text-center px-4">
        <h1 className="text-5xl font-bold mb-3">KĀMA &amp; Co</h1>
        <p className="text-2xl text-orange-400 mb-8">Free Delivery within Katugastota Area</p>
        <div className="inline-flex items-center gap-3 bg-white text-black px-8 py-4 rounded-3xl text-xl font-semibold mx-auto">
          📞 077 8847 123
        </div>
      </div>

      {/* ORANGE BANNER */}
      <div className="bg-orange-600 py-4 text-center text-white font-bold text-lg px-4">
        🚀 FREE DELIVERY in Katugastota • Order Now!
      </div>

      {/* MENU */}
      <div id="menu" className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-4xl font-bold text-center mb-10">Our Menu</h2>
        {menu.map((section) => (
          <div key={section.category} className="mb-16">
            <h3 className="text-3xl font-semibold mb-6 border-b border-gray-700 pb-3">{section.category}</h3>
            <div className="grid md:grid-cols-2 gap-6">
              {section.items.map((item) => (
                <div key={item.name} className="flex justify-between items-center bg-zinc-900 p-6 rounded-3xl hover:bg-zinc-800 transition">
                  <p className="text-xl">{item.name}</p>
                  <div className="flex items-center gap-6">
                    <span className="text-2xl font-semibold text-orange-400">Rs. {item.price}</span>
                    <button onClick={() => addToCart(item)} className="bg-orange-500 hover:bg-orange-600 w-10 h-10 rounded-2xl flex items-center justify-center">
                      <Plus size={24} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* GALLERY */}
      <div id="gallery" className="bg-zinc-950 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-10">Gallery</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4,5,6,7,8].map((i) => (
              <img key={i} src={`https://picsum.photos/id/${20+i}/600/600`} alt="food" className="rounded-3xl aspect-square object-cover" />
            ))}
          </div>
        </div>
      </div>

            {/* ==================== REVIEWS SECTION ==================== */}
      <div id="reviews" className="max-w-6xl mx-auto px-4 py-12 bg-black">
        <h2 className="text-4xl font-bold text-center mb-4">Customer Reviews</h2>
        
        {/* Average Rating */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 text-6xl font-bold">
            {reviews.length > 0 
              ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
              : '0.0'}
            <Star className="text-orange-400 fill-orange-400" size={48} />
          </div>
          <p className="text-gray-400 mt-1">{reviews.length} reviews</p>
        </div>

        {/* Submit Review Box */}
        {user && (
          <div className="bg-zinc-900 rounded-3xl p-6 max-w-2xl mx-auto mb-12">
            <h3 className="text-xl font-semibold mb-4">Write a Review</h3>
            
            {/* Star Rating */}
            <div className="flex gap-1 mb-6 justify-center">
              {[1,2,3,4,5].map((star) => (
                <button key={star} onClick={() => setNewReviewRating(star)}>
                  <Star 
                    size={36} 
                    className={star <= newReviewRating ? "text-orange-400 fill-orange-400" : "text-gray-600"} 
                  />
                </button>
              ))}
            </div>

            <textarea 
              placeholder="Tell us about your experience..." 
              value={newReviewText}
              onChange={(e) => setNewReviewText(e.target.value)}
              className="w-full bg-zinc-800 rounded-2xl p-5 h-32 mb-4 text-white"
            />
            
            <button 
              onClick={submitReview} 
              className="w-full bg-orange-500 hover:bg-orange-600 py-4 rounded-2xl font-bold text-lg"
            >
              Submit Review
            </button>
          </div>
        )}

        {/* All Reviews */}
        <div className="space-y-6 max-w-2xl mx-auto">
          {reviews.length === 0 ? (
            <p className="text-center text-gray-400">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-zinc-900 rounded-3xl p-6">
                <div className="flex justify-between mb-3">
                  <div className="font-medium">{review.userName}</div>
                  <div className="flex">
                    {[1,2,3,4,5].map((i) => (
                      <Star 
                        key={i} 
                        size={18} 
                        className={i <= review.rating ? "text-orange-400 fill-orange-400" : "text-gray-600"} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-300">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CART */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-24 md:right-8 bg-zinc-900 border-t md:border border-orange-500 rounded-t-3xl md:rounded-3xl shadow-2xl w-full md:w-96 p-6 z-50 max-h-[85vh] overflow-auto">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2 font-bold text-xl">
              <ShoppingCart size={26} /> Your Order
            </div>
            <button onClick={() => setCart([])} className="text-sm text-gray-400 hover:text-white md:hidden">Clear</button>
          </div>

          {cart.map((item) => (
            <div key={item.name} className="flex justify-between py-4 border-b border-gray-700">
              <div className="flex-1">
                <p className="font-medium">{item.name}</p>
                <div className="flex items-center gap-4 mt-2">
                  <button onClick={() => updateQuantity(item.name, item.quantity - 1)}><Minus size={18} /></button>
                  <span className="font-mono text-lg">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.name, item.quantity + 1)}><Plus size={18} /></button>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">Rs. {item.price * item.quantity}</p>
                <button onClick={() => removeFromCart(item.name)} className="text-red-400 text-xs mt-1">remove</button>
              </div>
            </div>
          ))}

          <div className="mt-8 space-y-4">
            <input type="text" placeholder="Your Name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} className="w-full bg-zinc-800 rounded-2xl px-5 py-4" />
            <input type="tel" placeholder="Phone Number" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} className="w-full bg-zinc-800 rounded-2xl px-5 py-4" />
            <div className="flex gap-3">
              <button onClick={() => setCustomer({ ...customer, type: 'Delivery' })} className={`flex-1 py-4 rounded-2xl font-medium ${customer.type === 'Delivery' ? 'bg-orange-500 text-black' : 'bg-zinc-800'}`}>Delivery</button>
              <button onClick={() => setCustomer({ ...customer, type: 'Pickup' })} className={`flex-1 py-4 rounded-2xl font-medium ${customer.type === 'Pickup' ? 'bg-orange-500 text-black' : 'bg-zinc-800'}`}>Pickup</button>
            </div>
            <input type="text" placeholder="Delivery Address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} className="w-full bg-zinc-800 rounded-2xl px-5 py-4" />
          </div>

          <div className="mt-8 pt-6 border-t border-gray-700">
            <div className="flex justify-between text-2xl font-bold">
              <span>Total</span>
              <span>Rs. {total}</span>
            </div>
            <button onClick={sendWhatsAppOrder} className="mt-6 w-full bg-green-600 hover:bg-green-700 py-5 rounded-3xl font-bold flex items-center justify-center gap-3 text-xl">
              <Send size={28} /> SEND VIA WHATSAPP
            </button>
          </div>
        </div>
      )}

      {/* FLOATING CART BUTTON (MOBILE) */}
      {cart.length > 0 && (
        <button className="fixed bottom-6 right-6 md:hidden bg-orange-500 text-black w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl z-50">
          <ShoppingCart size={28} />
          <span className="absolute -top-1 -right-1 bg-white text-black text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">{cart.length}</span>
        </button>
      )}

      {/* RESERVATIONS
      <div id="reservations" className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-4xl font-bold text-center mb-10">Make a Reservation</h2>
        <div className="max-w-lg mx-auto bg-zinc-900 rounded-3xl p-8">
          <input type="date" className="w-full bg-zinc-800 rounded-2xl px-5 py-4 mb-4" />
          <input type="time" className="w-full bg-zinc-800 rounded-2xl px-5 py-4 mb-4" />
          <input type="number" placeholder="Number of people" className="w-full bg-zinc-800 rounded-2xl px-5 py-4 mb-4" />
          <textarea placeholder="Special requests" className="w-full bg-zinc-800 rounded-3xl px-5 py-4 h-32" />
          <button className="w-full mt-6 bg-white text-black py-5 rounded-3xl font-bold">Reserve Table</button>
        </div>
      </div> */}

      {/* CONTACT */}
      <div id="contact" className="bg-zinc-950 py-12">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-4xl font-bold mb-8">Get in Touch</h2>
            <p className="text-2xl mb-6">077 8847 123</p>
            <p className="text-gray-400">Katugastota, Kandy</p>
          </div>
          <div>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.4338110657845!2d80.61624067448524!3d7.305062313588945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae36908dc393413%3A0x6d671dcddb3defcd!2sKama%20%26%20Co!5e0!3m2!1sen!2slk!4v1775640351749!5m2!1sen!2slk"
              width="100%"
              height="350"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              className="rounded-3xl"
            />
          </div>
        </div>
      </div>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]">
          <div className="bg-zinc-900 rounded-3xl p-8 w-full max-w-md">
            <h2 className="text-3xl font-bold text-center mb-6">{isLogin ? 'Login' : 'Create Account'}</h2>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-800 rounded-2xl px-5 py-4 mb-4" />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-800 rounded-2xl px-5 py-4 mb-6" />
            <button onClick={handleAuth} disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 py-5 rounded-3xl font-bold">
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Sign Up'}
            </button>
            <button onClick={() => setIsLogin(!isLogin)} className="text-orange-400 text-sm mt-6 w-full">
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </button>
            <button onClick={() => setShowAuthModal(false)} className="mt-6 text-gray-400 text-sm w-full">Cancel</button>
          </div>
        </div>
      )}

      <footer className="text-center py-10 text-gray-500 text-sm">© KĀMA &amp; Co • Katugastota • Free Delivery Area</footer>
    </div>
  );
}