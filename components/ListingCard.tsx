import React from 'react';
import { Star, ShieldCheck, Wifi, MapPin, Heart } from 'lucide-react';
import { Listing } from '../types';

interface ListingCardProps {
  listing: Listing;
  onClick: (listing: Listing) => void;
  onBook: (listing: Listing) => void;
  isSaved?: boolean;
  onToggleSave?: (id: string, e: React.MouseEvent) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({ 
  listing, 
  onClick, 
  onBook, 
  isSaved = false,
  onToggleSave 
}) => {
  const ourFee = Math.round(listing.pricePerNight * 0.10);
  const totalPrice = listing.pricePerNight + ourFee;

  return (
    <div 
      onClick={() => onClick(listing)}
      className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full relative"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={listing.image} 
          alt={listing.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-slate-700 flex items-center gap-1 shadow-sm">
          <ShieldCheck size={14} className="text-emerald-500" />
          Verified
        </div>
        <div className="absolute top-3 right-3 flex gap-2">
           <div className="bg-slate-900/70 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs font-medium">
            {listing.type}
           </div>
        </div>
        
        {/* Wishlist Button */}
        <button
          onClick={(e) => onToggleSave && onToggleSave(listing.id, e)}
          className="absolute bottom-3 right-3 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all active:scale-95 group/heart"
        >
          <Heart 
            size={20} 
            className={`transition-colors ${isSaved ? 'fill-brand-500 text-brand-500' : 'text-white fill-black/20'}`} 
          />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 pr-2">
            <h3 className="font-bold text-slate-900 line-clamp-1 text-lg group-hover:text-urban-600 transition-colors">
              {listing.title}
            </h3>
            <div className="flex items-center text-slate-500 text-sm mt-1">
              <MapPin size={14} className="mr-1 shrink-0" />
              <span className="truncate">{listing.neighborhood}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-lg shrink-0">
            <Star size={14} className="text-brand-500 fill-brand-500" />
            <span className="font-bold text-slate-800 text-sm">{listing.rating}</span>
          </div>
        </div>

        {/* Amenities Highlights */}
        <div className="flex flex-wrap gap-2 mb-4">
          {listing.amenities.slice(0, 3).map((am, idx) => (
            <span key={idx} className="text-xs bg-slate-50 text-slate-600 px-2 py-1 rounded-md border border-slate-100 whitespace-nowrap">
              {am}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100">
          <div className="flex justify-between items-end flex-wrap gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-slate-400 font-bold mb-0.5">Total per night</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-slate-900">${totalPrice}</span>
                <span className="text-xs text-slate-500">incl. 10% fee</span>
              </div>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onBook(listing);
              }}
              className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-brand-700 transition-colors w-full sm:w-auto shadow-sm shadow-brand-200"
            >
              Book
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};