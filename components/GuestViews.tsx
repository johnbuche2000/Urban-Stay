import React, { useState } from 'react';
import { Heart, Calendar, MapPin, Search, ChevronRight, User as UserIcon, Mail, Shield, ArrowLeft, Star, CreditCard, Check, AlertCircle, UserCircle, Bell, Camera, Lock } from 'lucide-react';
import { Listing, Trip, MessageThread, User } from '../types';
import { ListingCard } from './ListingCard';

// --- Wishlists View ---
export const WishlistsView: React.FC<{ 
  listings: Listing[], 
  onRemove: (id: string, e: React.MouseEvent) => void,
  onBook: (l: Listing) => void 
}> = ({ listings, onRemove, onBook }) => {
  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-20 h-20 bg-urban-50 rounded-full flex items-center justify-center mb-6 text-urban-300">
          <Heart size={40} />
        </div>
        <h2 className="text-3xl font-bold text-urban-900 mb-2">No saved stays yet</h2>
        <p className="text-slate-500 mt-2 max-w-md text-lg">As you search, click the heart icon to save your favorite places and neighborhoods to a wishlist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl md:text-4xl font-bold text-urban-900 mb-8">Your Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
        {listings.map(listing => (
          <ListingCard 
            key={listing.id} 
            listing={listing} 
            onClick={() => onBook(listing)} // Clicking a wishlist item goes to details
            onBook={onBook} 
            isSaved={true}
            onToggleSave={onRemove}
          />
        ))}
      </div>
    </div>
  );
};

// --- Trips View ---
export const TripsView: React.FC<{ trips: Trip[] }> = ({ trips }) => {
  if (trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-20 h-20 bg-urban-50 rounded-full flex items-center justify-center mb-6 text-urban-300">
          <Calendar size={40} />
        </div>
        <h2 className="text-3xl font-bold text-urban-900 mb-2">No trips booked... yet!</h2>
        <p className="text-slate-500 mt-2 max-w-md text-lg">Time to dust off your bags and start planning your next adventure.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl md:text-4xl font-bold text-urban-900 mb-8">Trips</h1>
      
      <div className="space-y-6">
        {trips.map(trip => (
          <div key={trip.id} className="bg-white border border-slate-200 rounded-2xl p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 group">
            <div className="w-full md:w-64 h-48 md:h-auto rounded-xl overflow-hidden shrink-0 relative">
              <img src={trip.listing.image} alt={trip.listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            
            <div className="flex-1 flex flex-col justify-between py-2">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="font-bold text-xl md:text-2xl text-urban-900 mb-1">{trip.listing.neighborhood}</h3>
                     <p className="text-slate-500 font-medium">{trip.listing.title}</p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full tracking-wide ${
                    trip.status === 'upcoming' ? 'bg-urban-100 text-urban-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {trip.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 md:gap-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
                   <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Check-in</p>
                      <p className="font-semibold text-slate-900 text-base md:text-lg">{new Date(trip.checkIn).toLocaleDateString()}</p>
                   </div>
                   <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Check-out</p>
                      <p className="font-semibold text-slate-900 text-base md:text-lg">{new Date(trip.checkOut).toLocaleDateString()}</p>
                   </div>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
                 <div className="flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} />
                    {trip.listing.coordinates.lat.toFixed(2)}, {trip.listing.coordinates.lng.toFixed(2)}
                 </div>
                 <button className="text-brand-600 font-bold text-sm hover:underline flex items-center gap-1">
                    Message Host <ChevronRight size={16} />
                 </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Messages View ---
const MOCK_THREADS: MessageThread[] = [
  {
    id: '1',
    otherUser: { name: 'Sarah', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80' },
    lastMessage: "Looking forward to hosting you! The key code is 4829.",
    timestamp: '10:30 AM',
    unread: true,
  },
  {
    id: '2',
    otherUser: { name: 'David', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
    lastMessage: "Let me know if you need early check-in.",
    timestamp: 'Yesterday',
    unread: false,
  }
];

export const MessagesView: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto px-0 md:px-4 py-0 md:py-8 h-[calc(100vh-140px)] md:h-[calc(100vh-80px)]">
      <div className="grid grid-cols-1 md:grid-cols-3 h-full bg-white md:rounded-2xl md:border border-slate-200 shadow-none md:shadow-xl overflow-hidden">
        
        {/* Sidebar */}
        <div className="border-r border-slate-200 flex flex-col h-full">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="font-bold text-xl text-urban-900">Messages</h2>
            <button className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all">
              <Search size={20} className="text-slate-400" />
            </button>
          </div>
          <div className="overflow-y-auto flex-1">
             {MOCK_THREADS.map(thread => (
               <div key={thread.id} className={`p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer flex gap-4 transition-colors ${thread.unread ? 'bg-urban-50/60' : ''}`}>
                 <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-slate-100">
                   <img src={thread.otherUser.avatar} alt="" className="w-full h-full object-cover" />
                 </div>
                 <div className="flex-1 min-w-0 flex flex-col justify-center">
                   <div className="flex justify-between items-baseline mb-1">
                     <h3 className={`text-sm truncate ${thread.unread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                       {thread.otherUser.name}
                     </h3>
                     <span className="text-xs text-slate-400 shrink-0">{thread.timestamp}</span>
                   </div>
                   <p className={`text-sm truncate ${thread.unread ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
                     {thread.lastMessage}
                   </p>
                 </div>
                 {thread.unread && (
                   <div className="w-3 h-3 bg-brand-500 rounded-full self-center shrink-0 shadow-sm shadow-brand-500/50"></div>
                 )}
               </div>
             ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="col-span-2 flex flex-col h-full bg-slate-50/30 hidden md:flex">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-white">
             <div className="flex items-center gap-3">
               <div className="relative">
                 <img src={MOCK_THREADS[0].otherUser.avatar} className="w-10 h-10 rounded-full object-cover" />
                 <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
               </div>
               <div>
                  <div className="font-bold text-slate-900">Sarah</div>
                  <div className="text-xs text-slate-500">Response time: 1 hr</div>
               </div>
             </div>
             <button className="px-4 py-2 text-sm text-slate-600 font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">View Details</button>
          </div>
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
             <div className="flex flex-col items-center">
                <div className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full mb-4">Today</div>
             </div>
             <div className="flex justify-end">
               <div className="bg-brand-600 text-white rounded-2xl rounded-br-none px-5 py-3 max-w-sm text-sm shadow-md shadow-brand-600/10">
                 Hi Sarah! I'm arriving around 2 PM. Is the place ready?
               </div>
             </div>
             <div className="flex justify-start gap-3 group">
               <img src={MOCK_THREADS[0].otherUser.avatar} className="w-8 h-8 rounded-full self-end mb-1 opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className="bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-none px-5 py-3 max-w-sm text-sm shadow-sm">
                 Yes! It's all cleaned and ready for you.
               </div>
             </div>
             <div className="flex justify-start gap-3">
               <img src={MOCK_THREADS[0].otherUser.avatar} className="w-8 h-8 rounded-full self-end mb-1" />
               <div className="bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-bl-none px-5 py-3 max-w-sm text-sm shadow-sm">
                 Looking forward to hosting you! The key code is 4829.
               </div>
             </div>
          </div>
          <div className="p-4 bg-white border-t border-slate-200">
             <div className="flex gap-2">
               <input type="text" placeholder="Type a message..." className="flex-1 border border-slate-300 rounded-full px-5 py-3 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all bg-slate-50" />
               <button className="bg-brand-600 text-white rounded-full p-3 hover:bg-brand-700 shadow-lg shadow-brand-600/20 transition-all active:scale-95">
                 <ChevronRight size={24} />
               </button>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

// --- Account Settings View (Replaces ProfileView) ---
export const AccountSettingsView: React.FC<{ user: User }> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      <h1 className="text-3xl font-bold text-urban-900 mb-8">Account Settings</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
         {/* Settings Sidebar */}
         <div className="w-full md:w-64 shrink-0">
            <nav className="space-y-1">
               <button 
                 onClick={() => setActiveTab('profile')}
                 className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'profile' ? 'bg-white text-brand-600 shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-50'}`}
               >
                  <span className="flex items-center gap-3"><UserCircle size={18}/> Personal Info</span>
                  {activeTab === 'profile' && <ChevronRight size={16}/>}
               </button>
               <button 
                 onClick={() => setActiveTab('security')}
                 className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'security' ? 'bg-white text-brand-600 shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-50'}`}
               >
                  <span className="flex items-center gap-3"><Lock size={18}/> Login & Security</span>
                  {activeTab === 'security' && <ChevronRight size={16}/>}
               </button>
               <button 
                 onClick={() => setActiveTab('notifications')}
                 className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'notifications' ? 'bg-white text-brand-600 shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-50'}`}
               >
                  <span className="flex items-center gap-3"><Bell size={18}/> Notifications</span>
                  {activeTab === 'notifications' && <ChevronRight size={16}/>}
               </button>
            </nav>
         </div>

         {/* Settings Content */}
         <div className="flex-1">
            {activeTab === 'profile' && (
               <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
                 <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-100">
                   <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-slate-100 flex items-center justify-center relative group cursor-pointer shrink-0 border-4 border-slate-50">
                     <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-full" />
                     <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                       <Camera className="text-white" size={24} />
                     </div>
                   </div>
                   <div>
                     <h2 className="text-xl md:text-2xl font-bold text-slate-900">{user.name}</h2>
                     <p className="text-slate-500">Joined {new Date(user.joinedDate).getFullYear()}</p>
                     <button className="text-sm font-bold text-brand-600 mt-2 hover:underline">Change Photo</button>
                   </div>
                 </div>

                 <div className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">First Name</label>
                        <input type="text" defaultValue={user.name.split(' ')[0]} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Last Name</label>
                        <input type="text" defaultValue={user.name.split(' ')[1] || ''} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" />
                      </div>
                   </div>
                   <div>
                     <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                     <input type="email" defaultValue={user.email} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" />
                   </div>
                   <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Phone Number</label>
                      <input type="tel" placeholder="Add a number" className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none" />
                   </div>
                   <div className="pt-4 flex justify-end">
                     <button className="w-full md:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">Save Changes</button>
                   </div>
                 </div>
               </div>
            )}

            {activeTab === 'security' && (
               <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
                  <h3 className="font-bold text-lg mb-6">Login & Security</h3>
                  <div className="space-y-6">
                     <div className="flex justify-between items-center py-4 border-b border-slate-100">
                        <div>
                           <p className="font-bold text-slate-900">Password</p>
                           <p className="text-sm text-slate-500">Last updated 3 months ago</p>
                        </div>
                        <button className="text-brand-600 font-bold text-sm hover:underline">Update</button>
                     </div>
                     <div className="flex justify-between items-center py-4 border-b border-slate-100">
                        <div>
                           <p className="font-bold text-slate-900">Google Account</p>
                           <p className="text-sm text-slate-500">Connected</p>
                        </div>
                        <button className="text-brand-600 font-bold text-sm hover:underline">Disconnect</button>
                     </div>
                     <div className="flex justify-between items-center py-4">
                        <div>
                           <p className="font-bold text-slate-900">Identity Verification</p>
                           <p className="text-sm text-emerald-600 font-bold flex items-center gap-1"><Shield size={14}/> Identity verified</p>
                        </div>
                     </div>
                  </div>
               </div>
            )}

            {activeTab === 'notifications' && (
               <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in">
                  <h3 className="font-bold text-lg mb-6">Notification Preferences</h3>
                  <div className="space-y-4">
                     <div className="flex items-center gap-3">
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
                        <label className="text-slate-700 font-medium">Email me about new bookings</label>
                     </div>
                     <div className="flex items-center gap-3">
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
                        <label className="text-slate-700 font-medium">Email me about messages</label>
                     </div>
                     <div className="flex items-center gap-3">
                        <input type="checkbox" className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
                        <label className="text-slate-700 font-medium">Marketing emails</label>
                     </div>
                     <div className="flex items-center gap-3">
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500" />
                        <label className="text-slate-700 font-medium">Push notifications</label>
                     </div>
                  </div>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};

// --- Listing Detail View ---
export const ListingDetailView: React.FC<{
  listing: Listing;
  onBack: () => void;
  onReserve: () => void;
  checkIn: string;
  checkOut: string;
  guests: number;
  onCheckInChange: (date: string) => void;
  onCheckOutChange: (date: string) => void;
  onGuestsChange: (count: number) => void;
}> = ({ listing, onBack, onReserve, checkIn, checkOut, guests, onCheckInChange, onCheckOutChange, onGuestsChange }) => {
  const nights = checkIn && checkOut 
    ? Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 3600 * 24))) 
    : 3; // Default 3 nights
  
  const subtotal = listing.pricePerNight * nights;
  const fee = Math.round(subtotal * 0.10);
  const total = subtotal + fee;

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="animate-in slide-in-from-right-8 duration-300 bg-white min-h-screen pb-24 md:pb-20">
      {/* Navbar Placeholder within scroll */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button onClick={onBack} className="flex items-center gap-2 text-urban-600 hover:text-urban-800 font-bold mb-6 transition-colors">
          <ArrowLeft size={20} /> Back to search
        </button>

        {/* Hero Image Grid */}
        <div className="h-[300px] md:h-[500px] rounded-2xl md:rounded-3xl overflow-hidden relative mb-8 shadow-sm">
           <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
           <div className="absolute top-4 left-4 flex gap-2">
              <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-sm font-bold text-slate-900 shadow-sm">{listing.type}</span>
              {listing.isVerified && <span className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-sm font-bold shadow-sm flex items-center gap-1"><Shield size={14} /> Verified</span>}
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           {/* Left Column: Details */}
           <div className="lg:col-span-2">
              <div className="flex justify-between items-start mb-6">
                 <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-urban-900 mb-2">{listing.title}</h1>
                    <div className="flex items-center gap-2 text-slate-600 text-sm md:text-base">
                      <span>{listing.neighborhood}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Star size={16} className="fill-brand-500 text-brand-500"/> {listing.rating} ({listing.reviewsCount} reviews)</span>
                    </div>
                 </div>
                 <div className="text-center">
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-urban-50 rounded-full overflow-hidden border border-urban-100 mb-1 mx-auto">
                       <img src={`https://ui-avatars.com/api/?name=${listing.hostName}&background=0ea5e9&color=fff`} alt={listing.hostName} />
                    </div>
                    <p className="text-xs font-bold text-slate-500">Host: {listing.hostName}</p>
                 </div>
              </div>

              <div className="border-t border-slate-100 py-8">
                 <h2 className="text-xl font-bold text-urban-900 mb-4">About this place</h2>
                 <p className="text-slate-600 leading-relaxed text-base md:text-lg">{listing.description}</p>
              </div>

              <div className="border-t border-slate-100 py-8">
                 <h2 className="text-xl font-bold text-urban-900 mb-6">What this place offers</h2>
                 <div className="grid grid-cols-2 gap-4">
                    {listing.amenities.map(am => (
                       <div key={am} className="flex items-center gap-3 text-slate-700">
                          <Check size={18} className="text-urban-500" />
                          <span>{am}</span>
                       </div>
                    ))}
                 </div>
              </div>

              <div className="border-t border-slate-100 py-8">
                 <h2 className="text-xl font-bold text-urban-900 mb-6">House Rules</h2>
                 <ul className="space-y-3">
                   {listing.houseRules.map((rule, i) => (
                     <li key={i} className="flex items-start gap-3 text-slate-600">
                       <span className="w-1.5 h-1.5 bg-urban-300 rounded-full mt-2 shrink-0"></span>
                       {rule}
                     </li>
                   ))}
                 </ul>
              </div>

              <div className="border-t border-slate-100 py-8">
                 <h2 className="text-xl font-bold text-urban-900 mb-2">Cancellation Policy</h2>
                 <p className="text-slate-600">{listing.cancellationPolicy}</p>
              </div>
           </div>

           {/* Right Column: Sticky Booking Widget (Desktop) */}
           <div className="relative hidden lg:block">
              <div className="sticky top-28 bg-white border border-urban-100 rounded-2xl shadow-xl p-6 ring-1 ring-urban-50">
                 <div className="flex justify-between items-baseline mb-6">
                    <div>
                       <span className="text-2xl font-bold text-slate-900">${listing.pricePerNight}</span>
                       <span className="text-slate-500"> / night</span>
                    </div>
                    <div className="text-sm font-bold underline decoration-urban-200 underline-offset-4 text-urban-600">{listing.reviewsCount} reviews</div>
                 </div>

                 <div className="border border-slate-200 rounded-xl mb-6 overflow-hidden">
                    <div className="grid grid-cols-2 border-b border-slate-200">
                       <div className="p-3 border-r border-slate-200 bg-slate-50 hover:bg-white transition-colors">
                          <label className="block text-[10px] font-bold uppercase text-urban-600 mb-1">Check-in</label>
                          <input 
                            type="date" 
                            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none p-0 cursor-pointer"
                            value={checkIn}
                            min={today}
                            onChange={(e) => onCheckInChange(e.target.value)}
                          />
                       </div>
                       <div className="p-3 bg-slate-50 hover:bg-white transition-colors">
                          <label className="block text-[10px] font-bold uppercase text-urban-600 mb-1">Check-out</label>
                          <input 
                            type="date" 
                            className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none p-0 cursor-pointer"
                            value={checkOut}
                            min={checkIn || today}
                            onChange={(e) => onCheckOutChange(e.target.value)}
                          />
                       </div>
                    </div>
                    <div className="p-3 bg-white">
                        <label className="block text-[10px] font-bold uppercase text-urban-600 mb-1">Guests</label>
                        <select 
                          value={guests} 
                          onChange={(e) => onGuestsChange(Number(e.target.value))}
                          className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none p-0 cursor-pointer"
                        >
                           {[1,2,3,4,5,6,7,8,9,10].map(n => (
                             <option key={n} value={n}>{n} guest{n !== 1 ? 's' : ''}</option>
                           ))}
                        </select>
                    </div>
                 </div>

                 <button 
                  onClick={onReserve}
                  className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-lg py-3 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-brand-600/20 mb-4"
                 >
                   Reserve
                 </button>

                 <p className="text-center text-xs text-slate-400 mb-6">You won't be charged yet</p>

                 <div className="space-y-3 text-slate-600">
                    <div className="flex justify-between">
                       <span className="underline decoration-slate-200">${listing.pricePerNight} x {nights} nights</span>
                       <span>${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                       <span className="underline decoration-slate-200">UrbanStay Service Fee (10%)</span>
                       <span>${fee}</span>
                    </div>
                    <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900 text-lg">
                       <span>Total</span>
                       <span>${total}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-50 lg:hidden flex justify-between items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] pb-safe">
        <div>
           <div className="flex items-baseline gap-1">
              <span className="font-bold text-lg text-slate-900">${listing.pricePerNight}</span>
              <span className="text-slate-500 text-sm">/ night</span>
           </div>
           <div className="text-xs text-slate-500 underline decoration-slate-300">
             {checkIn && checkOut ? `${nights} nights · $${total} total` : 'Add dates for total'}
           </div>
        </div>
        <button 
          onClick={() => {
            // If dates aren't selected, onReserve usually prompts or uses default. 
            // In a real app we might open a date picker here if dates are missing.
            onReserve();
          }}
          className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-brand-600/20"
        >
          Reserve
        </button>
      </div>
    </div>
  );
};

// --- Checkout View ---
export const CheckoutView: React.FC<{
  listing: Listing;
  onBack: () => void;
  onConfirm: () => void;
  checkIn: string;
  checkOut: string;
  guests: number;
}> = ({ listing, onBack, onConfirm, checkIn, checkOut, guests }) => {
  const nights = checkIn && checkOut 
    ? Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 3600 * 24))) 
    : 3;
  const subtotal = listing.pricePerNight * nights;
  const fee = Math.round(subtotal * 0.10);
  const total = subtotal + fee;

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onConfirm();
    }, 2000);
  };

  return (
    <div className="animate-in slide-in-from-right-8 duration-300 bg-white min-h-screen pb-20">
       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         <div className="flex items-center gap-4 mb-8">
            <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 transition-colors">
               <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-urban-900">Request to book</h1>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
            {/* Left Column: Form */}
            <div>
               {/* Trip Details */}
               <div className="mb-10">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">Your trip</h2>
                  <div className="flex justify-between items-start mb-4">
                     <div>
                        <p className="font-bold text-slate-900">Dates</p>
                        <p className="text-slate-600">{new Date(checkIn || Date.now()).toLocaleDateString()} – {new Date(checkOut || Date.now()).toLocaleDateString()}</p>
                     </div>
                     <button className="font-bold text-urban-600 underline text-sm">Edit</button>
                  </div>
                  <div className="flex justify-between items-start">
                     <div>
                        <p className="font-bold text-slate-900">Guests</p>
                        <p className="text-slate-600">{guests} guest{guests > 1 ? 's' : ''}</p>
                     </div>
                     <button className="font-bold text-urban-600 underline text-sm">Edit</button>
                  </div>
               </div>

               <hr className="border-slate-200 my-8" />

               {/* Payment */}
               <div className="mb-10">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    Pay with <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded">Secure SSL</span>
                  </h2>
                  
                  {/* Mock Card Selector */}
                  <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                    <div className="border-2 border-urban-900 rounded-lg p-3 flex items-center gap-2 cursor-pointer bg-urban-50 shrink-0">
                       <CreditCard size={20} className="text-urban-900" />
                       <span className="font-bold text-sm text-urban-900">Card</span>
                    </div>
                    <div className="border border-slate-200 rounded-lg p-3 flex items-center gap-2 cursor-pointer hover:bg-slate-50 text-slate-400 shrink-0">
                       <span className="font-bold text-sm">PayPal</span>
                    </div>
                    <div className="border border-slate-200 rounded-lg p-3 flex items-center gap-2 cursor-pointer hover:bg-slate-50 text-slate-400 shrink-0">
                       <span className="font-bold text-sm">Google Pay</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                     <div className="relative">
                        <CreditCard className="absolute top-3.5 left-4 text-slate-400" size={20} />
                        <input 
                          type="text" 
                          placeholder="Card number" 
                          className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-urban-500 outline-none transition-all"
                          value={cardNumber}
                          onChange={e => setCardNumber(e.target.value)}
                        />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <input 
                          type="text" 
                          placeholder="Expiration (MM/YY)" 
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-urban-500 outline-none transition-all"
                          value={expiry}
                          onChange={e => setExpiry(e.target.value)}
                        />
                        <input 
                          type="text" 
                          placeholder="CVV" 
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-urban-500 outline-none transition-all"
                          value={cvv}
                          onChange={e => setCvv(e.target.value)}
                        />
                     </div>
                  </div>
               </div>

               <hr className="border-slate-200 my-8" />

               <div className="mb-8">
                  <h2 className="text-xl font-bold text-slate-900 mb-4">Required for your trip</h2>
                  <div className="flex justify-between items-start mb-4">
                     <div>
                        <p className="font-bold text-slate-900">Message the Host</p>
                        <p className="text-slate-600 text-sm">Let {listing.hostName} know when you're arriving.</p>
                     </div>
                     <button className="px-4 py-2 border border-slate-900 rounded-lg font-bold text-sm hover:bg-slate-50">Add</button>
                  </div>
               </div>

               <button 
                 onClick={handlePay}
                 disabled={isProcessing}
                 className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-xl py-4 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-brand-600/20 flex items-center justify-center gap-3"
               >
                 {isProcessing ? 'Processing...' : 'Confirm and pay'}
               </button>
            </div>

            {/* Right Column: Order Summary */}
            <div className="hidden lg:block">
               <div className="sticky top-32 bg-white border border-urban-100 rounded-2xl p-6 shadow-xl ring-1 ring-urban-50">
                  <div className="flex gap-4 mb-6">
                     <img src={listing.image} alt="" className="w-28 h-24 object-cover rounded-xl" />
                     <div>
                        <p className="text-xs text-slate-500 font-medium mb-1">{listing.type} in {listing.neighborhood}</p>
                        <h3 className="font-bold text-slate-900 line-clamp-2 mb-1">{listing.title}</h3>
                        <div className="flex items-center gap-1 text-xs">
                           <Star size={12} className="fill-brand-500 text-brand-500" />
                           <span className="font-bold">{listing.rating}</span>
                           <span className="text-slate-500">({listing.reviewsCount} reviews)</span>
                        </div>
                     </div>
                  </div>

                  <hr className="border-slate-100 my-6" />

                  <h3 className="font-bold text-xl text-urban-900 mb-4">Price details</h3>
                   <div className="space-y-3 text-slate-600">
                    <div className="flex justify-between">
                       <span className="underline decoration-slate-200">${listing.pricePerNight} x {nights} nights</span>
                       <span>${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                       <span className="underline decoration-slate-200">UrbanStay Service Fee (10%)</span>
                       <span>${fee}</span>
                    </div>
                    <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900 text-lg">
                       <span>Total (USD)</span>
                       <span>${total}</span>
                    </div>
                 </div>
               </div>
            </div>
         </div>
       </div>
    </div>
  );
};