import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface LocationData {
  street: string;
  city: string;
  province: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface StampSettings {
  fontSize: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  backgroundType: 'solid' | 'fade';
  showShadow: boolean;
  showMap: boolean;
  stampImageType: 'map' | 'custom';
  customImageUrl?: string;
  showQR: boolean;
  dateFormat: string;
  fontFamily: string;
}

export interface PhotoStamp {
  id: string;
  originalUrl: string;
  stampedUrl?: string;
  timestamp: string;
  location: LocationData;
  x: number;
  y: number;
  width: number;
  height: number;
  settings: StampSettings;
}

export interface Template {
  id: string;
  name: string;
  settings: StampSettings;
}
