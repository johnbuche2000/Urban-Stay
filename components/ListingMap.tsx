import React, { useState, useMemo } from 'react';
import { X, Star, MapPin, ChevronRight } from 'lucide-react';
import { Listing } from '../types';

interface ListingMapProps {
  listings: Listing[];
  onListingClick: (listing: Listing) => void;
  onBook: (listing: Listing) => void;
}

export const ListingMap: React.FC<ListingMapProps> = ({ listings, onListingClick, onBook }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedListing = useMemo(() => 
    listings.find(l => l.id === selectedId), 
  [selectedId, listings]);

  // Calculate bounds to normalize coordinates
  const { minLat, maxLat, minLng, maxLng } = useMemo(() => {
    if (listings.length === 0) return { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 };
    const lats = listings.map(l => l.coordinates.lat);
    const lngs = listings.map(l => l.coordinates.lng);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs)
    };
  }, [listings]);

  // Helper to place pins (returning percentages as numbers)
  const getPosition = (lat: number, lng: number) => {
    const latRange = maxLat - minLat || 0.01;
    const lngRange = maxLng - minLng || 0.01;
    
    // Invert Lat because higher lat is "up" (lower Y%)
    // Mapping to 10% - 90% range to keep padding
    const y = 100 - ((lat - minLat) / latRange) * 80 - 10;
    const x = ((lng - minLng) / lngRange) * 80 + 10;
    
    return { x, y };
  };

  // View State Calculation
  const viewState = useMemo(() => {
    if (!selectedListing) {
      return { scale: 1, x: 0, y: 0 };
    }
    
    const pos = getPosition(selectedListing.coordinates.lat, selectedListing.coordinates.lng);
    const scale = 2.5; // Zoom level
    
    // We want the point (pos.x, pos.y) to be at center (50, 50)
    // Formula with transform-origin 0 0:
    // Translate = Center - (Point * Scale)
    const tx = 50 - (pos.x * scale);
    const ty = 50 - (pos.y * scale);
    
    return { scale, x: tx, y: ty };
  }, [selectedListing, minLat, maxLat, minLng, maxLng]);

  const handleBackgroundClick = () => {
    setSelectedId(null);
  };

  return (
    <div 
      className="relative w-full h-[400px] md:h-[600px] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shadow-inner group cursor-grab active:cursor-grabbing"
      onClick={handleBackgroundClick}
    >
      {/* Map Content Container - Applies Pan/Zoom */}
      <div 
        className="absolute inset-0 w-full h-full transition-transform duration-700 cubic-bezier(0.25, 1, 0.5, 1)"
        style={{
          transformOrigin: '0 0',
          transform: `translate(${viewState.x}%, ${viewState.y}%) scale(${viewState.scale})`
        }}
      >
        {/* Mock Map Background Grid */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none" 
          style={{ 
            backgroundImage: 'radial-gradient(#94a3b8 2px, transparent 2px)', 
            backgroundSize: '30px 30px' 
          }}
        ></div>
        
        {/* Abstract Streets (Decorative) */}
        <svg className="absolute inset-0 w-full h-full text-slate-300 pointer-events-none stroke-current" strokeWidth="2" fill="none">
          <path d="M0,50 Q400,250 800,100 T1600,300" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d="M200,600 Q300,300 600,0" opacity="0.5" vectorEffect="non-scaling-stroke" />
          <path d="M800,600 L600,0" opacity="0.3" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* Markers */}
        {listings.map((listing) => {
          const pos = getPosition(listing.coordinates.lat, listing.coordinates.lng);
          const isSelected = selectedId === listing.id;

          return (
            <div
              key={listing.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 hover:z-20 transition-all duration-300"
              style={{ top: `${pos.y}%`, left: `${pos.x}%` }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(isSelected ? null : listing.id);
              }}
            >
              {/* Marker Content - Inverse Scale to keep size consistent visually */}
              <div style={{ transform: `scale(${1 / viewState.scale})`, transition: 'transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)' }}>
                <button
                  className={`
                    flex items-center gap-1 px-3 py-1.5 rounded-full font-bold text-sm shadow-md transition-all
                    ${isSelected 
                      ? 'bg-slate-900 text-white ring-4 ring-slate-900/20 scale-110' 
                      : 'bg-white text-slate-900 hover:scale-105 hover:bg-slate-50'
                    }
                  `}
                >
                  <span>${listing.pricePerNight}</span>
                </button>
                {/* Pointer triangle */}
                <div 
                  className={`
                    w-2 h-2 mx-auto rotate-45 transform -translate-y-1 shadow-sm
                    ${isSelected ? 'bg-slate-900' : 'bg-white'}
                  `}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Listing Popup Card - Positioned absolutely in viewport (not scaled) */}
      {selectedListing && (
        <div 
          className="absolute bottom-6 left-1/2 -translate-x-1/2 w-11/12 max-w-sm z-30 animate-in slide-in-from-bottom-4 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col sm:flex-row">
            <div className="relative h-32 sm:w-32 sm:h-auto">
               <img 
                 src={selectedListing.image} 
                 alt={selectedListing.title} 
                 className="w-full h-full object-cover"
               />
               <button 
                onClick={() => setSelectedId(null)}
                className="absolute top-2 left-2 p-1 bg-black/50 text-white rounded-full sm:hidden hover:bg-black/70"
               >
                 <X size={14} />
               </button>
            </div>
            
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{selectedListing.title}</h3>
                  <button 
                    onClick={() => setSelectedId(null)}
                    className="text-slate-400 hover:text-slate-600 hidden sm:block"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="flex items-center gap-1 mt-1 text-slate-500 text-xs">
                  <MapPin size={12} />
                  {selectedListing.neighborhood}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={12} className="text-amber-500 fill-amber-500" />
                  <span className="text-xs font-bold text-slate-800">{selectedListing.rating}</span>
                </div>
              </div>

              <div className="mt-3 flex justify-between items-center">
                <div className="flex items-baseline gap-1">
                  <span className="font-bold text-slate-900">${selectedListing.pricePerNight + Math.round(selectedListing.pricePerNight * 0.10)}</span>
                  <span className="text-xs text-slate-500">/ night</span>
                </div>
                <button 
                  onClick={() => onBook(selectedListing)}
                  className="bg-urban-600 hover:bg-urban-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors shadow-sm"
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Empty State / Prompt */}
      {!selectedListing && (
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-2 rounded-lg shadow-sm border border-slate-200 text-xs text-slate-600 flex items-center gap-2 z-20 pointer-events-none">
          <MapPin size={14} className="text-urban-600" />
          Select a price marker to view details
        </div>
      )}
    </div>
  );
};