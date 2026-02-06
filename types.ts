export enum ListingType {
  ENTIRE_APT = "Entire Apartment",
  PRIVATE_ROOM = "Private Room",
  STUDIO = "Studio"
}

export interface Listing {
  id: string;
  title: string;
  neighborhood: string;
  pricePerNight: number;
  rating: number;
  reviewsCount: number;
  image: string;
  type: ListingType;
  amenities: string[];
  isVerified: boolean;
  hostName: string;
  description: string;
  coordinates: { lat: number, lng: number };
  houseRules: string[];
  cancellationPolicy: string;
  maxGuests: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export type SortOption = 'price_low' | 'price_high' | 'rating_high' | 'recommended';

export interface FilterState {
  minPrice: number;
  maxPrice: number;
  guests: number;
  sortBy: SortOption;
  neighborhood?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  isHost: boolean;
  joinedDate: string;
}

export interface Trip {
  id: string;
  listing: Listing;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: 'upcoming' | 'past' | 'cancelled';
  totalPrice: number;
}

export interface MessageThread {
  id: string;
  otherUser: {
    name: string;
    avatar: string;
  };
  lastMessage: string;
  timestamp: string;
  unread: boolean;
}
