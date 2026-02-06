// ... (imports remain the same)
import React, { useState, useMemo, useEffect } from 'react';
import { Search, Map as MapIcon, Filter, Building, UserCircle, CheckCircle, Grid, Loader2, ShieldCheck, Menu, Mouse, Calendar, Minus, Plus, LogOut, Heart, MessageSquare, Compass, Home, ArrowRightLeft, Settings as SettingsIcon } from 'lucide-react';
import { Listing, ListingType, SortOption, User, Trip } from './types';
import { ListingCard } from './components/ListingCard';
import { ListingMap } from './components/ListingMap';
import { HostDashboard } from './components/HostDashboard';
import { Concierge } from './components/Concierge';
import { AuthModal } from './components/AuthModal';
import { WishlistsView, TripsView, MessagesView, AccountSettingsView, ListingDetailView, CheckoutView } from './components/GuestViews';
import { getListingsForLocation } from './services/geminiService';

// ... (INITIAL_LISTINGS, TOP_CITIES, AUTOFILL_CITIES remain the same)
const INITIAL_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Modern Loft in Arts District',
    neighborhood: 'Downtown Arts',
    pricePerNight: 120,
    rating: 4.9,
    reviewsCount: 128,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    type: ListingType.STUDIO,
    amenities: ['Fast Wi-Fi', 'Work Desk', 'Gym Access', 'Smart Lock'],
    isVerified: true,
    hostName: 'Sarah',
    description: 'Perfect for digital nomads. Walking distance to 5 coworking spaces and best coffee shops. This loft features high ceilings, exposed brick, and a dedicated workspace with ergonomic chair.',
    coordinates: { lat: 34.05, lng: -118.24 },
    houseRules: ['No smoking', 'No parties or events', 'Quiet hours after 10PM', 'No pets'],
    cancellationPolicy: 'Free cancellation until 48 hours before check-in.',
    maxGuests: 2
  },
  {
    id: '2',
    title: 'Cozy Sunny Room near Metro',
    neighborhood: 'Greenwood Heights',
    pricePerNight: 85,
    rating: 4.7,
    reviewsCount: 42,
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
    type: ListingType.PRIVATE_ROOM,
    amenities: ['Private Bath', 'Near Subway', 'Quiet Street'],
    isVerified: true,
    hostName: 'David',
    description: 'A quiet sanctuary in the city. 2 minutes walk to the central line. You will have your own private bathroom and access to the shared kitchen and garden.',
    coordinates: { lat: 34.06, lng: -118.25 },
    houseRules: ['No smoking', 'Shoes off inside', 'Guests strictly limited to booking'],
    cancellationPolicy: 'Moderate: Full refund 5 days prior to arrival.',
    maxGuests: 2
  },
  {
    id: '3',
    title: 'Executive Suite with City View',
    neighborhood: 'Financial District',
    pricePerNight: 190,
    rating: 4.95,
    reviewsCount: 310,
    image: 'https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=800&q=80',
    type: ListingType.ENTIRE_APT,
    amenities: ['Doorman', 'Rooftop Pool', 'Fiber Internet', 'Meeting Room'],
    isVerified: true,
    hostName: 'UrbanLiving Inc.',
    description: 'Luxury stay for business travelers. Dedicated support and daily cleaning available. Enjoy panoramic views of the skyline from your floor-to-ceiling windows.',
    coordinates: { lat: 34.04, lng: -118.26 },
    houseRules: ['No smoking', 'Check-in after 3PM', 'Check-out by 11AM'],
    cancellationPolicy: 'Flexible: Full refund 24 hours prior to arrival.',
    maxGuests: 3
  },
  {
    id: '4',
    title: 'Artist Studio - Industrial Chic',
    neighborhood: 'Warehouse District',
    pricePerNight: 110,
    rating: 4.6,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80',
    type: ListingType.STUDIO,
    amenities: ['High Ceilings', 'Natural Light', 'Projector'],
    isVerified: true,
    hostName: 'Marcus',
    description: 'Inspiring space for creatives. Soundproof walls and great acoustics. Includes a high-end projector for movie nights or presentations.',
    coordinates: { lat: 34.03, lng: -118.23 },
    houseRules: ['No smoking', 'No loud music after 11PM', 'Respect the neighbors'],
    cancellationPolicy: 'Strict: 50% refund up to 7 days prior to arrival.',
    maxGuests: 2
  },
  {
    id: '5',
    title: 'Minimalist Pod for Solo Traveler',
    neighborhood: 'Tech Hub',
    pricePerNight: 65,
    rating: 4.8,
    reviewsCount: 15,
    image: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80',
    type: ListingType.PRIVATE_ROOM,
    amenities: ['Pod Bed', 'Shared Lounge', 'High Security'],
    isVerified: true,
    hostName: 'PodStay',
    description: 'Efficient, clean, and safe. The best value in the most expensive district. Features a smart lock pod, secure locker, and premium shared amenities.',
    coordinates: { lat: 34.07, lng: -118.27 },
    houseRules: ['Quiet zone in sleeping area', 'No food in pods', 'No guests allowed'],
    cancellationPolicy: 'Non-refundable.',
    maxGuests: 1
  },
];

// High Resolution City Images
const TOP_CITIES = [
  { name: 'New York', image: 'https://images.unsplash.com/photo-1496442226666-8d4a0e2907eb?auto=format&fit=crop&w=800&q=80' },
  { name: 'Paris', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80' },
  { name: 'Tokyo', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80' },
  { name: 'London', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80' },
  { name: 'Dubai', image: 'https://images.unsplash.com/photo-1512453979798-5ea90b792d50?auto=format&fit=crop&w=800&q=80' },
  { name: 'Los Angeles', image: 'https://images.unsplash.com/photo-1534190760961-74e8c785c661?auto=format&fit=crop&w=800&q=80' },
  { name: 'Barcelona', image: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80' },
  { name: 'Sydney', image: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80' }
];

const AUTOFILL_CITIES = [
  "New York", "Paris", "Tokyo", "London", "Dubai", "Los Angeles", "Barcelona", "Sydney",
  "San Francisco", "Miami", "Chicago", "Austin", "Seattle", "Boston", "Toronto", "Vancouver",
  "Berlin", "Amsterdam", "Rome", "Singapore", "Hong Kong", "Bangkok", "Seoul"
];

const App: React.FC = () => {
  // Navigation State
  const [view, setView] = useState<'guest' | 'host'>('guest');
  const [guestSubView, setGuestSubView] = useState<'search' | 'trips' | 'wishlists' | 'messages' | 'profile' | 'listing_detail' | 'checkout'>('search');
  
  // Feature State
  const [hasSearched, setHasSearched] = useState(false);
  const [isMapView, setIsMapView] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('recommended');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [isSearching, setIsSearching] = useState(false);

  // User Data State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [trips, setTrips] = useState<Trip[]>([]);

  // Search Form States
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const [activePopup, setActivePopup] = useState<'dates' | 'guests' | null>(null);
  
  const today = new Date().toISOString().split('T')[0];

  // Search/Generate Handler
  const handleSearch = async (location: string) => {
    setSearchQuery(location);
    setHasSearched(true);
    setGuestSubView('search');
    setActivePopup(null);
    
    if (!location.trim()) {
      setListings(INITIAL_LISTINGS);
      return;
    }
    
    setIsSearching(true);
    const newListings = await getListingsForLocation(location);
    if (newListings.length > 0) {
      setListings(newListings);
    }
    setIsSearching(false);
  };

  // Reset to Home
  const handleLogoClick = () => {
    if (view === 'host') {
      setView('guest');
    }
    setGuestSubView('search');
    setHasSearched(false);
    setSearchQuery('');
    setCheckIn('');
    setCheckOut('');
    setGuestCount(1);
    setListings(INITIAL_LISTINGS);
    setSelectedListing(null);
  };

  // Auth Handlers
  const handleLogin = () => {
    // Mock login
    setUser({
      id: '123',
      name: 'Alex Johnson',
      email: 'alex@example.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      isHost: false,
      joinedDate: '2023-01-01'
    });
    setIsAuthModalOpen(false);
    // When logging in, default to search view with listings
    setGuestSubView('search');
    setHasSearched(true);
  };

  const handleLogout = () => {
    setUser(null);
    setView('guest');
    setGuestSubView('search');
    setHasSearched(false);
  };

  // Listing Navigation
  const handleListingClick = (listing: Listing) => {
    setSelectedListing(listing);
    setGuestSubView('listing_detail');
  };

  const handleGoToCheckout = () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setGuestSubView('checkout');
  };

  const handleConfirmBooking = () => {
    if (!selectedListing) return;

    // Simulate Booking
    const nights = checkIn && checkOut 
      ? Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 3600 * 24))) 
      : 3;
    const subtotal = selectedListing.pricePerNight * nights;
    const fee = Math.round(subtotal * 0.10);

    const newTrip: Trip = {
      id: Date.now().toString(),
      listing: selectedListing,
      checkIn: checkIn || new Date().toISOString(),
      checkOut: checkOut || new Date(Date.now() + 86400000 * 3).toISOString(),
      guests: guestCount,
      status: 'upcoming',
      totalPrice: subtotal + fee
    };
    
    setTrips([...trips, newTrip]);
    setGuestSubView('trips');
    setSelectedListing(null);
  };

  const handleToggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setWishlistIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Logic to switch modes
  const handleSwitchMode = () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (view === 'guest') {
       setView('host');
    } else {
       setView('guest');
    }
  };

  // Filter Logic
  const filteredListings = useMemo(() => {
    let result = [...listings];
    switch (sortOption) {
      case 'price_low': result.sort((a, b) => a.pricePerNight - b.pricePerNight); break;
      case 'price_high': result.sort((a, b) => b.pricePerNight - a.pricePerNight); break;
      case 'rating_high': result.sort((a, b) => b.rating - a.rating); break;
      default: break;
    }
    return result;
  }, [listings, sortOption]);

  const wishlistListings = useMemo(() => {
    const allKnown = [...INITIAL_LISTINGS, ...listings];
    const unique = Array.from(new Map(allKnown.map((item) => [item.id, item] as [string, Listing])).values());
    return unique.filter(l => wishlistIds.has(l.id));
  }, [wishlistIds, listings]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    const userTimezoneOffset = d.getTimezoneOffset() * 60000;
    const adjustedDate = new Date(d.getTime() + userTimezoneOffset);
    return adjustedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Logic to determine if we are in "Logged In Guest Mode"
  const isLoggedInGuest = view === 'guest' && user;

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      
      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLogin={handleLogin}
      />

      {/* Click outside to close popups */}
      {activePopup && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => setActivePopup(null)}
        ></div>
      )}

      {/* HEADER */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          hasSearched || view === 'host' || isLoggedInGuest
            ? 'bg-white border-b border-slate-100 shadow-sm' 
            : 'bg-transparent pt-4'
        }`}
      >
        <div className={`mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between ${isLoggedInGuest ? 'max-w-full' : 'max-w-7xl'}`}>
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer shrink-0 z-50 w-auto md:w-48" onClick={handleLogoClick}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg transition-colors ${
              hasSearched || view === 'host' || isLoggedInGuest ? 'bg-brand-500 text-white shadow-brand-500/20' : 'bg-white text-brand-500'
            }`}>
              U
            </div>
            <span className={`font-bold text-xl tracking-tight hidden md:block ${
              hasSearched || view === 'host' || isLoggedInGuest ? 'text-urban-900' : 'text-white'
            }`}>
              UrbanStay
            </span>
          </div>

          {/* COMPACT SEARCH BAR (DESKTOP) */}
          {(hasSearched || (isLoggedInGuest && guestSubView === 'search')) && view === 'guest' && (
            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center bg-white border border-slate-300 rounded-full shadow-sm hover:shadow-md transition-all h-12 divide-x divide-slate-300 animate-in fade-in zoom-in-95 duration-200">
               <div className="px-4 py-2 hover:bg-slate-50 rounded-l-full cursor-pointer group min-w-[140px]">
                 <label className="block text-[10px] font-bold text-urban-600 uppercase tracking-wider">Where</label>
                 <input 
                   type="text" 
                   className="text-sm text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none w-full truncate"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                   list="cities-data-header"
                 />
                 <datalist id="cities-data-header">
                    {AUTOFILL_CITIES.map(c => <option key={c} value={c} />)}
                 </datalist>
               </div>
               <div className="px-4 py-2 hover:bg-slate-50 cursor-pointer min-w-[100px]" onClick={() => setActivePopup('dates')}>
                 <label className="block text-[10px] font-bold text-urban-600 uppercase tracking-wider">When</label>
                 <span className="text-sm text-slate-900 font-medium">
                    {checkIn ? `${formatDate(checkIn)} - ${formatDate(checkOut)}` : 'Any week'}
                 </span>
               </div>
               <div className="pl-4 pr-2 py-2 hover:bg-slate-50 rounded-r-full cursor-pointer flex items-center gap-3" onClick={() => setActivePopup('guests')}>
                 <div>
                    <label className="block text-[10px] font-bold text-urban-600 uppercase tracking-wider">Who</label>
                    <span className="text-sm text-slate-900 font-medium">{guestCount} guest{guestCount > 1 ? 's' : ''}</span>
                 </div>
                 <button 
                  onClick={(e) => { e.stopPropagation(); handleSearch(searchQuery); }}
                  className="bg-brand-500 text-white p-2.5 rounded-full hover:bg-brand-600 transition-colors shadow-sm"
                 >
                   <Search size={16} strokeWidth={3} />
                 </button>
               </div>
               
               {/* Search Popups (Mounted here to be relative to bar) */}
               {activePopup === 'dates' && (
                  <div className="absolute top-full left-0 mt-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 w-72 sm:w-80 animate-in zoom-in-95 duration-200 cursor-default text-left z-50" onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-bold text-slate-500 mb-1 block">CHECK-IN</label>
                          <input 
                            type="date" 
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                            value={checkIn}
                            min={today}
                            onChange={(e) => setCheckIn(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 mb-1 block">CHECK-OUT</label>
                          <input 
                            type="date" 
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                            value={checkOut}
                            min={checkIn || today}
                            onChange={(e) => setCheckOut(e.target.value)}
                          />
                        </div>
                        <div className="flex justify-end">
                          <button 
                            onClick={() => setActivePopup(null)}
                            className="text-xs font-bold text-brand-500 hover:text-brand-600 uppercase tracking-wide px-2 py-1"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                  </div>
                )}
                
                {activePopup === 'guests' && (
                  <div className="absolute top-full right-0 mt-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 w-72 animate-in zoom-in-95 duration-200 cursor-default z-50" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-between items-center py-2">
                      <div>
                        <p className="font-bold text-slate-900">Adults</p>
                        <p className="text-xs text-slate-500">Ages 13 or above</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                          type="button"
                          className={`p-2 rounded-full border ${guestCount <= 1 ? 'border-slate-200 text-slate-300' : 'border-slate-400 text-slate-600 hover:border-slate-900 hover:text-slate-900'}`}
                          disabled={guestCount <= 1}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-4 text-center font-medium">{guestCount}</span>
                        <button 
                          onClick={() => setGuestCount(Math.min(10, guestCount + 1))}
                          type="button"
                          className="p-2 rounded-full border border-slate-400 text-slate-600 hover:border-slate-900 hover:text-slate-900"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* COMPACT SEARCH TRIGGER (MOBILE) */}
          {(hasSearched || (isLoggedInGuest && guestSubView === 'search')) && view === 'guest' && (
             <div className="lg:hidden flex-1 mx-3 max-w-sm">
                <div 
                  className="bg-white border border-slate-200 rounded-full px-4 py-2 flex items-center gap-3 shadow-sm active:scale-95 transition-transform"
                  onClick={() => {
                    if (hasSearched) {
                      setHasSearched(false);
                      setSearchQuery('');
                    }
                  }}
                >
                  <Search size={16} className="text-slate-500" />
                  <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{searchQuery || "Where to?"}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {checkIn ? `${formatDate(checkIn)} - ${formatDate(checkOut)}` : 'Any time'} • {guestCount} guests
                      </div>
                  </div>
                </div>
             </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0 z-50 w-auto md:w-auto justify-end">
            {!user ? (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 hover:shadow-md cursor-pointer transition-all font-semibold text-sm ${
                   hasSearched || view === 'host'
                   ? 'bg-white border border-slate-300 text-urban-900' 
                   : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                }`}
              >
                 Sign in
              </button>
            ) : (
              <>
                {/* Persistent Switch Button (Desktop Text) */}
                <button 
                   onClick={handleSwitchMode} 
                   className="hidden md:flex items-center gap-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-full transition-colors mr-2"
                >
                   <ArrowRightLeft size={16} />
                   {view === 'guest' ? 'Switch to Hosting' : 'Switch to Traveling'}
                </button>
                {/* Persistent Switch Button (Mobile Icon) */}
                <button 
                   onClick={handleSwitchMode} 
                   className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors mr-1"
                   title={view === 'guest' ? 'Switch to Hosting' : 'Switch to Traveling'}
                >
                   <ArrowRightLeft size={20} />
                </button>

                <div className={`flex items-center gap-2 rounded-full p-1 pl-3 hover:shadow-md cursor-pointer transition-all group relative ${
                   hasSearched || view === 'host' || isLoggedInGuest
                   ? 'bg-white border border-slate-300' 
                   : 'bg-white border-transparent'
                }`}>
                   <div className="flex items-center gap-2">
                     <Menu size={18} className="text-slate-600" />
                     <div className="h-8 w-8 rounded-full overflow-hidden border border-slate-200">
                       <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                     </div>
                   </div>
                   
                   {/* User Menu Dropdown */}
                   <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden hidden group-hover:block animate-in fade-in duration-200 py-1">
                      <div className="px-4 py-3 border-b border-slate-50">
                         <p className="font-bold text-sm text-slate-900">{user.name}</p>
                         <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      </div>
                      <button 
                        onClick={handleSwitchMode}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 md:hidden"
                      >
                        {view === 'guest' ? <Home size={14} /> : <Compass size={14} />}
                        {view === 'guest' ? 'Switch to Hosting' : 'Switch to Traveling'}
                      </button>
                      <div className="border-t border-slate-50 my-1 md:hidden"></div>
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <LogOut size={14} />
                        Sign out
                      </button>
                   </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* BODY WRAPPER */}
      <div className="flex flex-1 pt-20">
        
        {/* SIDEBAR FOR LOGGED IN GUEST (DESKTOP) */}
        {isLoggedInGuest && guestSubView !== 'listing_detail' && guestSubView !== 'checkout' && (
          <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed top-20 bottom-0 left-0 z-40">
             <div className="p-6">
               <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Traveler Menu</div>
               <nav className="space-y-1">
                 <button onClick={() => setGuestSubView('search')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${guestSubView === 'search' ? 'bg-urban-50 text-urban-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                   <Compass size={18} /> Explore
                 </button>
                 <button onClick={() => setGuestSubView('trips')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${guestSubView === 'trips' ? 'bg-urban-50 text-urban-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                   <Calendar size={18} /> Trips
                 </button>
                 <button onClick={() => setGuestSubView('wishlists')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${guestSubView === 'wishlists' ? 'bg-urban-50 text-urban-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                   <Heart size={18} /> Wishlists
                 </button>
                 <button onClick={() => setGuestSubView('messages')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${guestSubView === 'messages' ? 'bg-urban-50 text-urban-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                   <MessageSquare size={18} /> Messages
                 </button>
                 <button onClick={() => setGuestSubView('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${guestSubView === 'profile' ? 'bg-urban-50 text-urban-600' : 'text-slate-600 hover:bg-slate-50'}`}>
                   <SettingsIcon size={18} /> Account
                 </button>
               </nav>
             </div>
          </aside>
        )}

        {/* MAIN CONTENT AREA */}
        <main className={`flex-1 relative ${isLoggedInGuest && guestSubView !== 'listing_detail' && guestSubView !== 'checkout' ? 'md:ml-64 pb-20 md:pb-0' : ''}`}>
          {view === 'host' ? (
            <div className="h-full">
              <HostDashboard onSwitchToTraveling={handleSwitchMode} />
            </div>
          ) : (
            <>
              {/* GUEST VIEWS SWITCHER */}
              {isLoggedInGuest && guestSubView === 'trips' && <div className="p-4 md:p-8"><TripsView trips={trips} /></div>}
              {isLoggedInGuest && guestSubView === 'wishlists' && <div className="p-4 md:p-8"><WishlistsView listings={wishlistListings} onRemove={handleToggleWishlist} onBook={handleListingClick} /></div>}
              {isLoggedInGuest && guestSubView === 'messages' && <div className="p-0"><MessagesView /></div>}
              {isLoggedInGuest && guestSubView === 'profile' && user && <div className="p-4 md:p-8"><AccountSettingsView user={user} /></div>}
              
              {/* Full Page Views for Booking Flow */}
              {guestSubView === 'listing_detail' && selectedListing && (
                <ListingDetailView 
                  listing={selectedListing} 
                  onBack={() => setGuestSubView('search')}
                  onReserve={handleGoToCheckout}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  guests={guestCount}
                  onCheckInChange={setCheckIn}
                  onCheckOutChange={setCheckOut}
                  onGuestsChange={setGuestCount}
                />
              )}

              {guestSubView === 'checkout' && selectedListing && (
                <CheckoutView 
                  listing={selectedListing}
                  onBack={() => setGuestSubView('listing_detail')}
                  onConfirm={handleConfirmBooking}
                  checkIn={checkIn}
                  checkOut={checkOut}
                  guests={guestCount}
                />
              )}
              
              {(!isLoggedInGuest || guestSubView === 'search') && (
                <>
                  {/* --- HERO LANDING SECTION (Visible if !hasSearched AND not logged in) --- */}
                  {!hasSearched && !isLoggedInGuest && (
                    <div className="relative min-h-screen w-full flex flex-col justify-center -mt-20">
                      {/* Background Image */}
                      <div 
                        className="absolute inset-0 z-0 bg-cover bg-center"
                        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=2000&q=80')` }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60"></div>
                      </div>

                      {/* Hero Content */}
                      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen w-full text-center px-4 py-24 sm:pt-20">
                        {/* Trust Pill */}
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md text-white text-xs font-semibold uppercase tracking-wider mb-6 md:mb-8 animate-fade-in-up">
                          <ShieldCheck size={14} />
                          Guest Protection Guaranteed
                        </div>

                        {/* Headlines */}
                        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight animate-fade-in-up delay-100 max-w-4xl">
                          City stays that <br />
                          <span className="text-brand-500">actually deliver</span>
                        </h1>
                        
                        <p className="text-base sm:text-xl text-white/90 max-w-2xl mb-8 md:mb-12 animate-fade-in-up delay-200">
                          Transparent pricing. 24/7 real support. Verified quality.
                        </p>

                        {/* Hero Search Bar */}
                        <div className="bg-white p-2 rounded-3xl md:rounded-[32px] shadow-2xl max-w-4xl w-full flex flex-col md:flex-row items-center animate-fade-in-up delay-300 mx-auto relative z-50">
                          {/* Where */}
                          <div className="flex-1 w-full md:w-auto px-4 md:px-6 py-3 border-b md:border-b-0 md:border-r border-slate-100 relative group cursor-pointer rounded-full hover:bg-slate-50 transition-colors text-left">
                            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">Where</label>
                            <input 
                              type="text"
                              placeholder="Search cities..."
                              className="w-full text-sm text-slate-900 placeholder-slate-400 bg-transparent focus:outline-none w-full truncate"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                              list="cities-data-hero"
                            />
                            <datalist id="cities-data-hero">
                              {AUTOFILL_CITIES.map(c => <option key={c} value={c} />)}
                            </datalist>
                          </div>

                          {/* When */}
                          <div 
                            className="flex-1 w-full md:w-auto px-4 md:px-6 py-3 border-b md:border-b-0 md:border-r border-slate-100 cursor-pointer rounded-full hover:bg-slate-50 transition-colors text-left relative"
                            onClick={() => setActivePopup('dates')}
                          >
                            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">When</label>
                            <div className={`text-sm ${checkIn || checkOut ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
                              {checkIn || checkOut ? (
                                <span>{checkIn ? formatDate(checkIn) : '...'} - {checkOut ? formatDate(checkOut) : '...'}</span>
                              ) : 'Add dates'}
                            </div>
                            
                            {/* Date Picker Popover */}
                            {activePopup === 'dates' && (
                              <div className="absolute top-full left-0 mt-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 w-72 sm:w-80 animate-in zoom-in-95 duration-200 cursor-default text-left z-50" onClick={(e) => e.stopPropagation()}>
                                  <div className="space-y-4">
                                    <div>
                                      <label className="text-xs font-bold text-slate-500 mb-1 block">CHECK-IN</label>
                                      <input 
                                        type="date" 
                                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                        value={checkIn}
                                        min={today}
                                        onChange={(e) => setCheckIn(e.target.value)}
                                      />
                                    </div>
                                    <div>
                                      <label className="text-xs font-bold text-slate-500 mb-1 block">CHECK-OUT</label>
                                      <input 
                                        type="date" 
                                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                                        value={checkOut}
                                        min={checkIn || today}
                                        onChange={(e) => setCheckOut(e.target.value)}
                                      />
                                    </div>
                                    <div className="flex justify-end">
                                      <button 
                                        onClick={() => setActivePopup(null)}
                                        className="text-xs font-bold text-brand-500 hover:text-brand-600 uppercase tracking-wide px-2 py-1"
                                      >
                                        Done
                                      </button>
                                    </div>
                                  </div>
                              </div>
                            )}
                          </div>

                          {/* Who */}
                          <div 
                            className="flex-1 w-full md:w-auto px-4 md:px-6 py-3 cursor-pointer rounded-full hover:bg-slate-50 transition-colors text-left relative"
                            onClick={() => setActivePopup('guests')}
                          >
                            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-0.5">Who</label>
                            <div className="text-sm text-slate-400 flex items-center gap-2">
                              <UserCircle size={14} />
                              <span className="text-slate-900 font-medium">{guestCount} guest{guestCount > 1 ? 's' : ''}</span>
                            </div>

                            {/* Guest Picker Popover */}
                            {activePopup === 'guests' && (
                              <div className="absolute top-full right-0 mt-4 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 w-72 animate-in zoom-in-95 duration-200 cursor-default z-50" onClick={(e) => e.stopPropagation()}>
                                <div className="flex justify-between items-center py-2">
                                  <div>
                                    <p className="font-bold text-slate-900">Adults</p>
                                    <p className="text-xs text-slate-500">Ages 13 or above</p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <button 
                                      onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                                      type="button"
                                      className={`p-2 rounded-full border ${guestCount <= 1 ? 'border-slate-200 text-slate-300' : 'border-slate-400 text-slate-600 hover:border-slate-900 hover:text-slate-900'}`}
                                      disabled={guestCount <= 1}
                                    >
                                      <Minus size={16} />
                                    </button>
                                    <span className="w-4 text-center font-medium">{guestCount}</span>
                                    <button 
                                      onClick={() => setGuestCount(Math.min(10, guestCount + 1))}
                                      type="button"
                                      className="p-2 rounded-full border border-slate-400 text-slate-600 hover:border-slate-900 hover:text-slate-900"
                                    >
                                      <Plus size={16} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Search Button */}
                          <div className="p-2 w-full md:w-auto">
                            <button 
                              onClick={() => handleSearch(searchQuery)}
                              className="w-full md:w-auto bg-brand-500 hover:bg-brand-600 text-white font-bold text-lg px-8 py-3 rounded-full shadow-lg shadow-brand-500/30 flex items-center justify-center gap-2 transition-all active:scale-95"
                            >
                              <Search size={20} strokeWidth={3} />
                              <span>Search</span>
                            </button>
                          </div>
                        </div>

                        {/* Scroll Indicator */}
                        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 animate-bounce hidden md:block">
                          <div className="border-2 border-white/30 rounded-full p-1">
                            <Mouse size={24} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- LISTINGS RESULTS SECTION (Visible if hasSearched OR logged in) --- */}
                  {(hasSearched || isLoggedInGuest) && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 animate-in fade-in duration-500 slide-in-from-bottom-4">
                      
                      {/* Control Bar */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        {isSearching ? (
                          <div className="flex items-center gap-2 text-slate-500">
                              <Loader2 size={18} className="animate-spin text-brand-500" />
                              Searching live availability in {searchQuery}...
                          </div>
                        ) : (
                          <div className="text-slate-900 text-lg font-bold">
                            {listings.length} stays {searchQuery ? `in ${searchQuery}` : 'recommended for you'}
                          </div>
                        )}

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-500 hidden sm:inline">Sort:</span>
                            <select 
                              className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg p-2.5 focus:ring-brand-500 focus:border-brand-500 outline-none"
                              value={sortOption}
                              onChange={(e) => setSortOption(e.target.value as SortOption)}
                            >
                              <option value="recommended">Recommended</option>
                              <option value="price_low">Price: Low to High</option>
                              <option value="price_high">Price: High to Low</option>
                              <option value="rating_high">Top Rated</option>
                            </select>
                          </div>
                          
                          {/* View Toggle */}
                          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 ml-2">
                            <button 
                              onClick={() => setIsMapView(false)}
                              className={`p-2 rounded-md transition-all ${!isMapView ? 'bg-white text-urban-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                              title="Grid View"
                            >
                              <Grid size={18} />
                            </button>
                            <button 
                              onClick={() => setIsMapView(true)}
                              className={`p-2 rounded-md transition-all ${isMapView ? 'bg-white text-urban-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                              title="Map View"
                            >
                              <MapIcon size={18} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Listings Grid/Map */}
                      {listings.length > 0 ? (
                        <>
                          {isMapView ? (
                            <ListingMap listings={filteredListings} onListingClick={(l) => handleListingClick(l)} onBook={handleListingClick} />
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                              {filteredListings.map(listing => (
                                <ListingCard 
                                  key={listing.id} 
                                  listing={listing} 
                                  onClick={(l) => handleListingClick(l)} 
                                  onBook={handleListingClick}
                                  isSaved={wishlistIds.has(listing.id)}
                                  onToggleSave={handleToggleWishlist}
                                />
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        !isSearching && (
                          <div className="text-center py-20">
                            <Building size={48} className="mx-auto text-slate-300 mb-4" />
                            <h3 className="text-xl font-bold text-slate-700">No homes found</h3>
                            <p className="text-slate-500">Try adjusting your search filters.</p>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* Top Cities (Visible on Home or below results if desired, hiding for simplicity in logged in view unless searched) */}
                  {!hasSearched && !isLoggedInGuest && (
                    <div className="bg-white py-12 md:py-16 px-4">
                      <div className="max-w-7xl mx-auto">
                        <h2 className="text-2xl font-bold text-urban-900 mb-8">Inspiration for your next trip</h2>
                        <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide snap-x">
                          {TOP_CITIES.map((city) => (
                            <div 
                              key={city.name} 
                              className="group relative shrink-0 cursor-pointer snap-start w-64 h-80 rounded-2xl overflow-hidden"
                              onClick={() => handleSearch(city.name)}
                            >
                              <img 
                                src={city.image} 
                                alt={city.name} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                              <div className="absolute bottom-6 left-6 text-white">
                                <h3 className="text-2xl font-bold">{city.name}</h3>
                                <p className="text-white/80">View stays</p>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Value Props */}
                        <div className="mt-12 bg-slate-50 rounded-2xl p-8 sm:p-12">
                          <h2 className="text-2xl font-bold text-center text-urban-900 mb-10">Why guests prefer UrbanStay</h2>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="flex flex-col items-center text-center">
                              <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                                <span className="text-xl font-bold">$</span>
                              </div>
                              <h3 className="font-bold text-lg text-slate-900 mb-2">Transparent 10% Fee</h3>
                              <p className="text-slate-500 text-sm leading-relaxed">We charge a flat 10% service fee. No hidden cleaning fees, processing markups, or surprises.</p>
                            </div>
                            <div className="flex flex-col items-center text-center">
                              <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 text-urban-600 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle size={24} />
                              </div>
                              <h3 className="font-bold text-lg text-slate-900 mb-2">Verified Urban Quality</h3>
                              <p className="text-slate-500 text-sm leading-relaxed">Every listing is safety-checked. We prioritize reliable Wifi, workspaces, and central locations.</p>
                            </div>
                            <div className="flex flex-col items-center text-center">
                              <div className="w-14 h-14 bg-white shadow-sm border border-slate-100 text-brand-500 rounded-full flex items-center justify-center mb-4">
                                <UserCircle size={24} />
                              </div>
                              <h3 className="font-bold text-lg text-slate-900 mb-2">24/7 Human Support</h3>
                              <p className="text-slate-500 text-sm leading-relaxed">Real help when you need it. Plus, use our AI Concierge for instant local tips and transit advice.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
               )}
            </>
          )}
        </main>
      </div>

      {/* MOBILE BOTTOM NAV FOR LOGGED IN GUESTS */}
      {isLoggedInGuest && view === 'guest' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-1 pb-safe flex justify-around items-center z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button onClick={() => setGuestSubView('search')} className={`flex flex-col items-center p-3 rounded-lg flex-1 ${guestSubView === 'search' || guestSubView === 'listing_detail' ? 'text-brand-600' : 'text-slate-400'}`}>
              <Compass size={24} strokeWidth={(guestSubView === 'search' || guestSubView === 'listing_detail') ? 2.5 : 2} />
              <span className="text-[10px] font-bold mt-1">Explore</span>
            </button>
            <button onClick={() => setGuestSubView('wishlists')} className={`flex flex-col items-center p-3 rounded-lg flex-1 ${guestSubView === 'wishlists' ? 'text-brand-600' : 'text-slate-400'}`}>
              <Heart size={24} strokeWidth={guestSubView === 'wishlists' ? 2.5 : 2} />
              <span className="text-[10px] font-bold mt-1">Saved</span>
            </button>
            <button onClick={() => setGuestSubView('trips')} className={`flex flex-col items-center p-3 rounded-lg flex-1 ${guestSubView === 'trips' ? 'text-brand-600' : 'text-slate-400'}`}>
              <Calendar size={24} strokeWidth={guestSubView === 'trips' ? 2.5 : 2} />
              <span className="text-[10px] font-bold mt-1">Trips</span>
            </button>
            <button onClick={() => setGuestSubView('messages')} className={`flex flex-col items-center p-3 rounded-lg flex-1 ${guestSubView === 'messages' ? 'text-brand-600' : 'text-slate-400'}`}>
              <MessageSquare size={24} strokeWidth={guestSubView === 'messages' ? 2.5 : 2} />
              <span className="text-[10px] font-bold mt-1">Inbox</span>
            </button>
            <button onClick={() => setGuestSubView('profile')} className={`flex flex-col items-center p-3 rounded-lg flex-1 ${guestSubView === 'profile' ? 'text-brand-600' : 'text-slate-400'}`}>
              <SettingsIcon size={24} strokeWidth={guestSubView === 'profile' ? 2.5 : 2} />
              <span className="text-[10px] font-bold mt-1">Account</span>
            </button>
        </div>
      )}

      {/* FOOTER */}
      {view === 'guest' && !isLoggedInGuest && !hasSearched && (
        <footer className="bg-slate-50 border-t border-slate-200 py-10 mb-20 md:mb-0">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-slate-900 font-bold mb-2">UrbanStay</p>
            <div className="text-slate-500 text-sm">
              &copy; {new Date().getFullYear()} UrbanStay Inc. • Privacy • Terms • Sitemap
            </div>
          </div>
        </footer>
      )}

      {/* CONCIERGE CHAT */}
      <Concierge activeListing={selectedListing || undefined} />
    </div>
  );
};

export default App;