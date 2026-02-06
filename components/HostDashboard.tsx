import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingUp, Users, Calendar, Plus, Home, Settings, MessageSquare, Edit2, Trash2, Camera, UserCircle, Compass, ArrowRightLeft, Wallet, Shield, Bell, CreditCard, ChevronRight, X, Image as ImageIcon, Save, CheckSquare, Upload, Lock, Eye, EyeOff, ShieldCheck, ChevronLeft, ChevronDown } from 'lucide-react';
import { Listing, ListingType } from '../types';
import { MessagesView } from './GuestViews';

const earningsData = [
  { name: 'Jan', value: 2400 },
  { name: 'Feb', value: 1398 },
  { name: 'Mar', value: 9800 },
  { name: 'Apr', value: 3908 },
  { name: 'May', value: 4800 },
  { name: 'Jun', value: 3800 },
];

const transactions = [
  { id: 1, guest: "Sarah M.", amount: 360, date: "Oct 24, 2023", status: "Completed" },
  { id: 2, guest: "David K.", amount: 850, date: "Oct 22, 2023", status: "Completed" },
  { id: 3, guest: "James R.", amount: 120, date: "Oct 20, 2023", status: "Pending" },
  { id: 4, guest: "Emily W.", amount: 450, date: "Oct 18, 2023", status: "Completed" },
];

interface HostDashboardProps {
  onSwitchToTraveling: () => void;
}

// Initial form state
const EMPTY_LISTING = {
  id: '',
  title: '',
  neighborhood: '',
  pricePerNight: '',
  type: ListingType.ENTIRE_APT,
  description: '',
  image: '',
  amenities: '',
  houseRules: '',
  maxGuests: 2,
};

type CalendarStatus = 'available' | 'booked' | 'blocked';

interface DayData {
  price: number;
  status: CalendarStatus;
}

export const HostDashboard: React.FC<HostDashboardProps> = ({ onSwitchToTraveling }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'earnings' | 'listings' | 'inbox' | 'settings'>('overview');
  const [settingsTab, setSettingsTab] = useState<'personal' | 'security' | 'notifications'>('personal');
  
  const [listings, setListings] = useState<Listing[]>([
    {
      id: '1',
      title: 'Modern Loft in Arts District',
      neighborhood: 'Downtown Arts',
      pricePerNight: 120,
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      type: ListingType.STUDIO,
      isVerified: true,
      rating: 4.9,
      reviewsCount: 128,
      amenities: ['Wifi', 'AC', 'Kitchen'],
      hostName: 'Alex',
      description: 'A beautiful loft in the heart of the arts district.',
      coordinates: { lat: 34.05, lng: -118.24 },
      houseRules: ['No smoking', 'No pets'],
      cancellationPolicy: 'Flexible',
      maxGuests: 2
    }
  ]);

  // Calendar State
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedListingId, setSelectedListingId] = useState<string>('');
  const [calendarData, setCalendarData] = useState<Record<string, Record<string, DayData>>>({});
  const [editingDate, setEditingDate] = useState<{date: string, data: DayData} | null>(null);

  // Initialize selected listing
  useEffect(() => {
    if (listings.length > 0 && !selectedListingId) {
      setSelectedListingId(listings[0].id);
    }
  }, [listings]);

  // Generate mock calendar data if missing
  useEffect(() => {
    if (selectedListingId) {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const key = `${selectedListingId}-${year}-${month}`;
      
      // Check if we have data for this month/listing
      // In a real app, this would check against the full date string keys
      // For this demo, we'll just ensure the state object exists
      if (!calendarData[selectedListingId]) {
         // Generate random data
         const newListingData: Record<string, DayData> = {};
         const daysInMonth = new Date(year, month + 1, 0).getDate();
         
         const basePrice = listings.find(l => l.id === selectedListingId)?.pricePerNight || 100;

         for (let i = 1; i <= daysInMonth; i++) {
           const dateStr = new Date(year, month, i).toISOString().split('T')[0];
           const random = Math.random();
           let status: CalendarStatus = 'available';
           if (random > 0.8) status = 'booked';
           else if (random > 0.7) status = 'blocked';
           
           newListingData[dateStr] = {
             price: basePrice,
             status
           };
         }
         
         setCalendarData(prev => ({
           ...prev,
           [selectedListingId]: {
             ...(prev[selectedListingId] || {}),
             ...newListingData
           }
         }));
      }
    }
  }, [currentMonth, selectedListingId, listings]);

  const handleMonthChange = (increment: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + increment);
    setCurrentMonth(newDate);
  };

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay(); // 0 = Sunday
    
    const days = [];
    // Padding
    for (let i = 0; i < startingDay; i++) days.push(null);
    // Days
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    
    return days;
  };

  const handleDateClick = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const data = calendarData[selectedListingId]?.[dateStr] || { 
      price: listings.find(l => l.id === selectedListingId)?.pricePerNight || 0, 
      status: 'available' 
    };
    setEditingDate({ date: dateStr, data });
  };

  const handleSaveDate = () => {
    if (!editingDate || !selectedListingId) return;
    
    setCalendarData(prev => ({
      ...prev,
      [selectedListingId]: {
        ...(prev[selectedListingId] || {}),
        [editingDate.date]: editingDate.data
      }
    }));
    setEditingDate(null);
  };

  // Listing Editor State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [listingForm, setListingForm] = useState(EMPTY_LISTING);

  const handleEditClick = (listing: Listing) => {
    setListingForm({
      ...listing,
      pricePerNight: listing.pricePerNight.toString(),
      amenities: listing.amenities.join(', '),
      houseRules: listing.houseRules.join(', '),
    });
    setIsEditorOpen(true);
  };

  const handleCreateClick = () => {
    setListingForm(EMPTY_LISTING);
    setIsEditorOpen(true);
  };

  const handleSaveListing = () => {
    if (!listingForm.title) return;

    const existingListing = listings.find(l => l.id === listingForm.id);

    const formattedListing: Listing = {
      id: listingForm.id || Date.now().toString(),
      title: listingForm.title,
      neighborhood: listingForm.neighborhood || 'City Center',
      pricePerNight: Number(listingForm.pricePerNight) || 100,
      image: listingForm.image || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      type: listingForm.type as ListingType,
      description: listingForm.description || 'No description provided.',
      amenities: typeof listingForm.amenities === 'string' ? listingForm.amenities.split(',').map(s => s.trim()).filter(Boolean) : listingForm.amenities,
      houseRules: typeof listingForm.houseRules === 'string' ? listingForm.houseRules.split(',').map(s => s.trim()).filter(Boolean) : listingForm.houseRules,
      maxGuests: Number(listingForm.maxGuests) || 2,
      isVerified: existingListing ? existingListing.isVerified : false,
      rating: existingListing ? existingListing.rating : 0,
      reviewsCount: existingListing ? existingListing.reviewsCount : 0,
      hostName: existingListing ? existingListing.hostName : 'You',
      coordinates: existingListing ? existingListing.coordinates : { lat: 34.05, lng: -118.24 },
      cancellationPolicy: existingListing ? existingListing.cancellationPolicy : 'Flexible',
    };

    if (listingForm.id) {
      setListings(listings.map(l => l.id === listingForm.id ? formattedListing : l));
    } else {
      setListings([...listings, formattedListing]);
    }
    setIsEditorOpen(false);
  };

  const handleDeleteListing = (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      setListings(listings.filter(l => l.id !== id));
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-80px)] bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col md:h-full z-20">
        <div className="p-4 md:p-6">
           <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 md:mb-4 hidden md:block">Host Menu</div>
           <nav className="space-x-1 md:space-x-0 md:space-y-1 flex md:block overflow-x-auto md:overflow-visible no-scrollbar">
             <button onClick={() => setActiveTab('overview')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <TrendingUp size={18} /> <span className="hidden md:inline">Overview</span><span className="md:hidden">Overview</span>
             </button>
             <button onClick={() => setActiveTab('calendar')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'calendar' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <Calendar size={18} /> <span className="hidden md:inline">Calendar</span><span className="md:hidden">Calendar</span>
             </button>
             <button onClick={() => setActiveTab('listings')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'listings' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <Home size={18} /> <span className="hidden md:inline">Listings</span><span className="md:hidden">Listings</span>
             </button>
             <button onClick={() => setActiveTab('earnings')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'earnings' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <Wallet size={18} /> <span className="hidden md:inline">Earnings</span><span className="md:hidden">Earnings</span>
             </button>
             <button onClick={() => setActiveTab('inbox')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'inbox' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <MessageSquare size={18} /> <span className="hidden md:inline">Inbox</span><span className="md:hidden">Inbox</span>
             </button>
             <button onClick={() => setActiveTab('settings')} className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-brand-50 text-brand-600' : 'text-slate-600 hover:bg-slate-50'}`}>
               <Settings size={18} /> <span className="hidden md:inline">Settings</span><span className="md:hidden">Settings</span>
             </button>
           </nav>
        </div>

        <div className="p-6 mt-auto border-t border-slate-100 hidden md:block">
           <button onClick={onSwitchToTraveling} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors border border-slate-200">
              <Compass size={18} /> Switch to Traveling
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-full p-4 md:p-8 pb-20 md:pb-8">
        
        {/* Header Mobile Only */}
        <div className="md:hidden mb-6 flex justify-between items-center">
           <h1 className="text-2xl font-bold text-slate-900 capitalize">{activeTab}</h1>
           <button onClick={onSwitchToTraveling} className="text-sm font-bold text-brand-600 flex items-center gap-1">
             <Compass size={16} /> Travel
           </button>
        </div>

        {activeTab === 'overview' && (
           <div className="space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                       <div className="p-3 bg-green-100 text-green-600 rounded-xl"><DollarSign size={24} /></div>
                       <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
                    </div>
                    <p className="text-slate-500 text-sm font-medium">Total Earnings</p>
                    <h3 className="text-2xl font-bold text-slate-900">$24,500</h3>
                 </div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                       <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Users size={24} /></div>
                       <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">+4%</span>
                    </div>
                    <p className="text-slate-500 text-sm font-medium">Total Guests</p>
                    <h3 className="text-2xl font-bold text-slate-900">142</h3>
                 </div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                       <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Calendar size={24} /></div>
                       <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">98%</span>
                    </div>
                    <p className="text-slate-500 text-sm font-medium">Occupancy Rate</p>
                    <h3 className="text-2xl font-bold text-slate-900">24 Days</h3>
                 </div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                       <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><Home size={24} /></div>
                       <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">4.9</span>
                    </div>
                    <p className="text-slate-500 text-sm font-medium">Average Rating</p>
                    <h3 className="text-2xl font-bold text-slate-900">Superhost</h3>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {/* Chart */}
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-6">Earnings Overview</h3>
                    <div className="h-64">
                       <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={earningsData}>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                             <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                             <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                             <Tooltip 
                                cursor={{fill: '#f8fafc'}}
                                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                             />
                             <Bar dataKey="value" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={40} />
                          </BarChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 {/* Recent Transactions */}
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                       <h3 className="font-bold text-slate-900">Recent Transactions</h3>
                       <button onClick={() => setActiveTab('earnings')} className="text-sm font-bold text-brand-600 hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                       {transactions.slice(0, 3).map(t => (
                          <div key={t.id} className="flex justify-between items-center p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100 cursor-pointer">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                                   {t.guest.charAt(0)}
                                </div>
                                <div>
                                   <p className="font-bold text-slate-900">{t.guest}</p>
                                   <p className="text-xs text-slate-500">{t.date}</p>
                                </div>
                             </div>
                             <div className="text-right">
                                <p className="font-bold text-slate-900">+${t.amount}</p>
                                <p className={`text-xs font-bold ${t.status === 'Completed' ? 'text-emerald-500' : 'text-amber-500'}`}>{t.status}</p>
                             </div>
                          </div>
                       ))}
                    </div>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'calendar' && (
           <div className="flex flex-col h-full space-y-4 animate-in fade-in">
             {/* Calendar Header */}
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm shrink-0">
               <div>
                  <h2 className="text-2xl font-bold text-slate-900">Calendar</h2>
                  <p className="text-sm text-slate-500">Manage availability and pricing</p>
               </div>
               
               <div className="flex items-center gap-4 w-full sm:w-auto">
                 {/* Listing Selector */}
                 <div className="relative flex-1 sm:w-64">
                    <select 
                      value={selectedListingId}
                      onChange={(e) => setSelectedListingId(e.target.value)}
                      className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500 truncate"
                    >
                      {listings.map(l => (
                        <option key={l.id} value={l.id}>{l.title}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                 </div>

                 {/* Month Nav */}
                 <div className="flex items-center bg-slate-50 rounded-xl border border-slate-200 p-1">
                    <button onClick={() => handleMonthChange(-1)} className="p-1.5 hover:bg-white rounded-lg transition-colors"><ChevronLeft size={20} /></button>
                    <span className="px-4 font-bold text-slate-900 min-w-[140px] text-center">
                      {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => handleMonthChange(1)} className="p-1.5 hover:bg-white rounded-lg transition-colors"><ChevronRight size={20} /></button>
                 </div>
               </div>
             </div>

             {/* Calendar Grid */}
             <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                {/* Weekday Headers */}
                <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
                   {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                     <div key={day} className="py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                       {day}
                     </div>
                   ))}
                </div>
                
                {/* Days */}
                <div className="flex-1 grid grid-cols-7 auto-rows-fr">
                  {getCalendarDays().map((date, idx) => {
                    if (!date) return <div key={`empty-${idx}`} className="bg-slate-50/50 border-b border-r border-slate-100 min-h-[100px]" />;
                    
                    const dateStr = date.toISOString().split('T')[0];
                    const data = calendarData[selectedListingId]?.[dateStr] || { 
                      price: listings.find(l => l.id === selectedListingId)?.pricePerNight || 0, 
                      status: 'available' 
                    };
                    const isToday = dateStr === new Date().toISOString().split('T')[0];

                    return (
                      <div 
                        key={dateStr}
                        onClick={() => handleDateClick(date)}
                        className={`
                          border-b border-r border-slate-100 min-h-[100px] p-2 relative cursor-pointer group transition-colors
                          ${data.status === 'blocked' ? 'bg-slate-50' : 'bg-white hover:bg-urban-50'}
                          ${data.status === 'booked' ? 'bg-orange-50 hover:bg-orange-100' : ''}
                        `}
                      >
                         <div className="flex justify-between items-start">
                            <span className={`text-sm font-bold ${isToday ? 'bg-brand-600 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-slate-700'}`}>
                              {date.getDate()}
                            </span>
                            {data.status === 'booked' && (
                               <span className="text-[10px] font-bold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded uppercase">Booked</span>
                            )}
                         </div>
                         
                         <div className="mt-4 text-center">
                            <span className={`text-sm font-semibold ${data.status === 'blocked' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                              ${data.price}
                            </span>
                         </div>
                      </div>
                    );
                  })}
                </div>
             </div>
           </div>
        )}

        {activeTab === 'earnings' && (
           <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-bold text-slate-900">Earnings & Payouts</h2>
                 <button className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold text-sm shadow-md hover:bg-slate-800 transition-colors">
                    Withdraw Funds
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><DollarSign size={20} /></div>
                       <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">Available</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">$24,500.00</h3>
                    <p className="text-xs text-slate-500 mt-1">Ready to payout</p>
                 </div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><Calendar size={20} /></div>
                       <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">Pending</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">$1,280.00</h3>
                    <p className="text-xs text-slate-500 mt-1">Clears in 3-5 days</p>
                 </div>
                 <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Wallet size={20} /></div>
                       <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">Total Earned</span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">$142,390</h3>
                    <p className="text-xs text-slate-500 mt-1">Since Jan 2023</p>
                 </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <h3 className="font-bold text-slate-900 mb-6">Performance History</h3>
                 <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={earningsData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                          <Tooltip 
                             cursor={{fill: '#f8fafc'}}
                             contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                          />
                          <Bar dataKey="value" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={40} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <h3 className="font-bold text-slate-900 mb-6">Transaction History</h3>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
                             <th className="pb-3 pl-4">Guest</th>
                             <th className="pb-3">Date</th>
                             <th className="pb-3">Type</th>
                             <th className="pb-3">Status</th>
                             <th className="pb-3 text-right pr-4">Amount</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                          {transactions.map((t) => (
                             <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 pl-4 font-bold text-slate-700">{t.guest}</td>
                                <td className="py-4 text-slate-500 text-sm">{t.date}</td>
                                <td className="py-4 text-slate-500 text-sm">Booking</td>
                                <td className="py-4">
                                   <span className={`px-2 py-1 rounded-full text-xs font-bold ${t.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                      {t.status}
                                   </span>
                                </td>
                                <td className="py-4 text-right pr-4 font-bold text-slate-900">+${t.amount}</td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'listings' && (
           <div className="space-y-6 animate-in fade-in">
              <div className="flex justify-between items-center">
                 <h2 className="text-2xl font-bold text-slate-900">Your Listings</h2>
                 <button 
                  onClick={handleCreateClick}
                  className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-colors"
                 >
                    <Plus size={20} /> Add Listing
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                 {listings.map(listing => (
                    <div key={listing.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm group">
                       <div className="relative h-48">
                          <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
                          <div className="absolute top-3 right-3 flex gap-2">
                             <button onClick={() => handleEditClick(listing)} className="p-2 bg-white/90 backdrop-blur rounded-lg text-slate-700 hover:text-brand-600 transition-colors shadow-sm">
                                <Edit2 size={16} />
                             </button>
                             <button onClick={() => handleDeleteListing(listing.id)} className="p-2 bg-white/90 backdrop-blur rounded-lg text-slate-700 hover:text-red-600 transition-colors shadow-sm">
                                <Trash2 size={16} />
                             </button>
                          </div>
                       </div>
                       <div className="p-4">
                          <h3 className="font-bold text-slate-900 mb-1">{listing.title}</h3>
                          <p className="text-sm text-slate-500 mb-4">{listing.neighborhood} • {listing.type}</p>
                          <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                             <span className="font-bold text-slate-900">${listing.pricePerNight}<span className="text-slate-400 font-normal text-sm">/night</span></span>
                             <div className="flex items-center gap-1 text-sm font-bold text-slate-700">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active
                             </div>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {activeTab === 'inbox' && (
           <div className="h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <MessagesView />
           </div>
        )}

        {activeTab === 'settings' && (
           <div className="flex flex-col md:flex-row gap-6 animate-in fade-in h-full">
              {/* Settings Nav */}
              <div className="w-full md:w-64 shrink-0 space-y-2">
                 <button onClick={() => setSettingsTab('personal')} className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-between group ${settingsTab === 'personal' ? 'bg-white shadow-sm text-brand-600 border border-slate-200' : 'text-slate-500 hover:bg-slate-100'}`}>
                    <span>Personal Info</span>
                    <ChevronRight size={16} className={`transition-opacity ${settingsTab === 'personal' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                 </button>
                 <button onClick={() => setSettingsTab('security')} className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-between group ${settingsTab === 'security' ? 'bg-white shadow-sm text-brand-600 border border-slate-200' : 'text-slate-500 hover:bg-slate-100'}`}>
                    <span>Login & Security</span>
                    <ChevronRight size={16} className={`transition-opacity ${settingsTab === 'security' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                 </button>
                 <button onClick={() => setSettingsTab('notifications')} className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-between group ${settingsTab === 'notifications' ? 'bg-white shadow-sm text-brand-600 border border-slate-200' : 'text-slate-500 hover:bg-slate-100'}`}>
                    <span>Notifications</span>
                    <ChevronRight size={16} className={`transition-opacity ${settingsTab === 'notifications' ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                 </button>
              </div>
              
              {/* Settings Content */}
              <div className="flex-1 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm overflow-y-auto">
                 {settingsTab === 'personal' && (
                    <div className="max-w-xl space-y-8 animate-in fade-in">
                       <h3 className="text-2xl font-bold text-slate-900">Personal Info</h3>
                       <div className="flex items-center gap-6">
                          <div className="relative group cursor-pointer">
                             <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border-4 border-slate-50 shadow-sm">
                                <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80" className="w-full h-full object-cover" />
                             </div>
                             <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Camera className="text-white" size={24} />
                             </div>
                          </div>
                          <div>
                             <h4 className="font-bold text-slate-900 text-lg">Alex Johnson</h4>
                             <p className="text-slate-500 text-sm">Host since 2023</p>
                          </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-6">
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">First Name</label>
                             <input type="text" defaultValue="Alex" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Last Name</label>
                             <input type="text" defaultValue="Johnson" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                          </div>
                       </div>
                       
                       <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                          <div className="flex gap-2">
                             <input type="email" defaultValue="alex@urbanstay.com" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all" />
                             <span className="p-3 text-emerald-600 font-bold text-sm flex items-center gap-1 bg-emerald-50 rounded-xl border border-emerald-100"><ShieldCheck size={16}/> Verified</span>
                          </div>
                       </div>

                       <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Bio</label>
                          <textarea rows={4} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none transition-all" defaultValue="Hi, I'm Alex! I love designing spaces and hosting people from all over the world. Ask me about the best coffee spots in town."></textarea>
                       </div>

                       <div className="pt-4 flex justify-end">
                          <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition-colors">Save Changes</button>
                       </div>
                    </div>
                 )}

                 {settingsTab === 'security' && (
                    <div className="max-w-xl space-y-8 animate-in fade-in">
                       <h3 className="text-2xl font-bold text-slate-900">Login & Security</h3>
                       
                       <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                          <div>
                             <p className="font-bold text-slate-900">Login</p>
                             <p className="text-sm text-slate-500">Last login: Today at 9:42 AM</p>
                          </div>
                          <button className="text-brand-600 font-bold text-sm">View History</button>
                       </div>

                       <div>
                          <h4 className="font-bold text-slate-900 mb-4">Social Accounts</h4>
                          <div className="space-y-3">
                             <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                                <div className="flex items-center gap-3">
                                   <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">G</div>
                                   <span className="font-bold text-slate-700">Google</span>
                                </div>
                                <span className="text-sm font-bold text-emerald-600">Connected</span>
                             </div>
                             <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                                <div className="flex items-center gap-3">
                                   <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">f</div>
                                   <span className="font-bold text-slate-700">Facebook</span>
                                </div>
                                <button className="text-sm font-bold text-slate-400 hover:text-slate-600">Connect</button>
                             </div>
                          </div>
                       </div>

                       <div>
                          <h4 className="font-bold text-slate-900 mb-4">Password</h4>
                          <div className="space-y-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Current Password</label>
                                <div className="relative">
                                   <input type="password" value="password123" readOnly className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500" />
                                </div>
                             </div>
                             <button className="text-brand-600 font-bold text-sm hover:underline">Change Password</button>
                          </div>
                       </div>
                    </div>
                 )}

                 {settingsTab === 'notifications' && (
                    <div className="max-w-xl space-y-8 animate-in fade-in">
                       <h3 className="text-2xl font-bold text-slate-900">Notification Preferences</h3>
                       
                       <div className="space-y-6">
                          <div className="flex items-start justify-between">
                             <div>
                                <h4 className="font-bold text-slate-900">Booking Requests</h4>
                                <p className="text-sm text-slate-500">Receive emails when someone requests to book.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-brand-600 cursor-pointer">
                                <span className="absolute left-6 top-1 bg-white w-4 h-4 rounded-full transition-transform"></span>
                             </div>
                          </div>
                          
                          <div className="flex items-start justify-between">
                             <div>
                                <h4 className="font-bold text-slate-900">Messages</h4>
                                <p className="text-sm text-slate-500">Receive notifications for new guest messages.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-brand-600 cursor-pointer">
                                <span className="absolute left-6 top-1 bg-white w-4 h-4 rounded-full transition-transform"></span>
                             </div>
                          </div>

                          <div className="flex items-start justify-between">
                             <div>
                                <h4 className="font-bold text-slate-900">Account Support</h4>
                                <p className="text-sm text-slate-500">Receive alerts about your account security.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-brand-600 cursor-pointer">
                                <span className="absolute left-6 top-1 bg-white w-4 h-4 rounded-full transition-transform"></span>
                             </div>
                          </div>

                          <div className="flex items-start justify-between">
                             <div>
                                <h4 className="font-bold text-slate-900">Marketing & Tips</h4>
                                <p className="text-sm text-slate-500">Receive hosting tips and platform updates.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-slate-200 cursor-pointer">
                                <span className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform"></span>
                             </div>
                          </div>
                       </div>
                    </div>
                 )}
              </div>
           </div>
        )}
      </main>

      {/* Date Editor Modal */}
      {editingDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingDate(null)}></div>
           <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden">
             <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-bold text-lg">Edit Availability</h3>
                   <button onClick={() => setEditingDate(null)} className="p-2 hover:bg-slate-50 rounded-full"><X size={20}/></button>
                </div>
                
                <p className="text-slate-500 text-sm mb-4">
                  Settings for <strong>{new Date(editingDate.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
                </p>

                <div className="space-y-4">
                   <div>
                     <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Price per night</label>
                     <div className="relative">
                       <DollarSign size={16} className="absolute left-3 top-3.5 text-slate-400" />
                       <input 
                         type="number" 
                         className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-brand-500 outline-none" 
                         value={editingDate.data.price}
                         onChange={(e) => setEditingDate({
                           ...editingDate,
                           data: { ...editingDate.data, price: Number(e.target.value) }
                         })}
                       />
                     </div>
                   </div>

                   <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</label>
                      <div className="flex gap-2">
                         <button 
                           onClick={() => setEditingDate({ ...editingDate, data: { ...editingDate.data, status: 'available' } })}
                           className={`flex-1 py-3 rounded-xl font-bold text-sm border ${editingDate.data.status === 'available' ? 'bg-brand-600 border-brand-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                         >
                           Available
                         </button>
                         <button 
                           onClick={() => setEditingDate({ ...editingDate, data: { ...editingDate.data, status: 'blocked' } })}
                           className={`flex-1 py-3 rounded-xl font-bold text-sm border ${editingDate.data.status === 'blocked' ? 'bg-slate-800 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                         >
                           Blocked
                         </button>
                      </div>
                   </div>
                </div>
                
                <button 
                  onClick={handleSaveDate}
                  className="w-full mt-8 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Save Changes
                </button>
             </div>
           </div>
        </div>
      )}

      {/* Listing Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsEditorOpen(false)}></div>
           <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200 flex flex-col md:flex-row overflow-hidden">
              
              {/* Form Content */}
              <div className="flex-1 overflow-y-auto">
                 <div className="sticky top-0 bg-white border-b border-slate-100 p-4 flex justify-between items-center z-10">
                    <h2 className="text-xl font-bold text-slate-900">{listingForm.id ? 'Edit Listing' : 'New Listing'}</h2>
                    <button onClick={() => setIsEditorOpen(false)} className="p-2 hover:bg-slate-50 rounded-full md:hidden"><X size={20} /></button>
                 </div>
                 
                 <div className="p-6 md:p-8 space-y-8">
                    {/* Basic Info */}
                    <section>
                       <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Home size={18} /> Basic Details</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="col-span-2">
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Listing Title</label>
                             <input 
                               type="text" 
                               value={listingForm.title}
                               onChange={(e) => setListingForm({...listingForm, title: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                               placeholder="e.g. Sunny Loft in Downtown"
                             />
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Property Type</label>
                             <select 
                               value={listingForm.type}
                               onChange={(e) => setListingForm({...listingForm, type: e.target.value as ListingType})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                             >
                                <option value={ListingType.ENTIRE_APT}>Entire Apartment</option>
                                <option value={ListingType.PRIVATE_ROOM}>Private Room</option>
                                <option value={ListingType.STUDIO}>Studio</option>
                             </select>
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Max Guests</label>
                             <input 
                               type="number" 
                               value={listingForm.maxGuests}
                               onChange={(e) => setListingForm({...listingForm, maxGuests: Number(e.target.value)})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                             />
                          </div>
                       </div>
                    </section>
                    
                    <hr className="border-slate-100"/>

                    {/* Location & Pricing */}
                    <section>
                       <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><Compass size={18} /> Location & Pricing</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Neighborhood</label>
                             <input 
                               type="text" 
                               value={listingForm.neighborhood}
                               onChange={(e) => setListingForm({...listingForm, neighborhood: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                               placeholder="e.g. Arts District"
                             />
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Price per night ($)</label>
                             <input 
                               type="number" 
                               value={listingForm.pricePerNight}
                               onChange={(e) => setListingForm({...listingForm, pricePerNight: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                               placeholder="100"
                             />
                          </div>
                       </div>
                    </section>

                    <hr className="border-slate-100"/>

                    {/* Photos */}
                    <section>
                       <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><ImageIcon size={18} /> Photos</h3>
                       
                       <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-brand-500 hover:text-brand-600 transition-all cursor-pointer group">
                          <Upload size={32} className="mb-3 group-hover:scale-110 transition-transform" />
                          <p className="font-bold">Drag and drop photos here</p>
                          <p className="text-xs mt-1">or click to upload</p>
                       </div>

                       {/* URL Fallback for demo */}
                       <div className="mt-4">
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Or add via URL</label>
                          <input 
                            type="text" 
                            value={listingForm.image}
                            onChange={(e) => setListingForm({...listingForm, image: e.target.value})}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none text-sm"
                            placeholder="https://..."
                          />
                       </div>

                       {listingForm.image && (
                          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                             <div className="aspect-square rounded-xl overflow-hidden relative group border border-slate-200">
                                <img src={listingForm.image} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                   <button onClick={() => setListingForm({...listingForm, image: ''})} className="p-2 bg-white rounded-full text-red-600 hover:bg-red-50">
                                      <Trash2 size={16} />
                                   </button>
                                </div>
                                <div className="absolute top-2 left-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-1 rounded">Cover</div>
                             </div>
                          </div>
                       )}
                    </section>

                    <hr className="border-slate-100"/>

                    {/* Details */}
                    <section>
                       <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><CheckSquare size={18} /> Details</h3>
                       <div className="space-y-4">
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                             <textarea 
                               value={listingForm.description}
                               onChange={(e) => setListingForm({...listingForm, description: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none min-h-[120px]"
                               placeholder="Tell guests about your place..."
                             />
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Amenities (comma separated)</label>
                             <input 
                               type="text" 
                               value={listingForm.amenities}
                               onChange={(e) => setListingForm({...listingForm, amenities: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                               placeholder="Wifi, Kitchen, AC..."
                             />
                          </div>
                          <div>
                             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">House Rules (comma separated)</label>
                             <input 
                               type="text" 
                               value={listingForm.houseRules}
                               onChange={(e) => setListingForm({...listingForm, houseRules: e.target.value})}
                               className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none"
                               placeholder="No smoking, No pets..."
                             />
                          </div>
                       </div>
                    </section>
                 </div>
              </div>

              {/* Action Bar */}
              <div className="p-6 border-t md:border-t-0 md:border-l border-slate-100 bg-slate-50 md:w-64 shrink-0 flex flex-col justify-between">
                 <div>
                    <h4 className="font-bold text-slate-900 mb-2">Publishing</h4>
                    <p className="text-xs text-slate-500 mb-6">Your listing will be reviewed before going live.</p>
                    
                    <div className="space-y-3">
                       <div className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckSquare size={16} className={listingForm.title ? 'text-emerald-500' : 'text-slate-300'} />
                          <span>Title & Description</span>
                       </div>
                       <div className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckSquare size={16} className={listingForm.pricePerNight ? 'text-emerald-500' : 'text-slate-300'} />
                          <span>Price set</span>
                       </div>
                       <div className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckSquare size={16} className={listingForm.image ? 'text-emerald-500' : 'text-slate-300'} />
                          <span>Photos added</span>
                       </div>
                    </div>
                 </div>

                 <div className="space-y-3 mt-6">
                    <button onClick={handleSaveListing} className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                       <Save size={18} /> Save Listing
                    </button>
                    <button onClick={() => setIsEditorOpen(false)} className="w-full py-3 text-slate-500 font-bold hover:bg-slate-200 rounded-xl transition-colors">
                       Cancel
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};