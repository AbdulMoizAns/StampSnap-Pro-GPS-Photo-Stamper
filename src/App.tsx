import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Upload, MapPin, Calendar, Settings, Download, RefreshCw, 
  Trash2, Save, Layers, Image as ImageIcon, ChevronRight, 
  ChevronLeft, X, Check, Plus, Minus, Type, Palette, 
  Square, Layout, Share2, QrCode, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDropzone } from 'react-dropzone';
import EXIF from 'exif-js';
import { format } from 'date-fns';
import { Stage, Layer, Image as KonvaImage, Rect, Text, Group, Transformer } from 'react-konva';
import { QRCodeSVG } from 'qrcode.react';
import { GoogleMap, LoadScript, Marker, Autocomplete } from '@react-google-maps/api';
import { cn, LocationData, StampSettings, PhotoStamp, Template } from './types';
import { DATE_FORMATS, FONTS, DEFAULT_STAMP_SETTINGS } from './constants';

// --- Components ---

const Header = () => (
  <header className="border-b border-zinc-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
          <Layers className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">StampSnap</h1>
      </div>
      <nav className="flex items-center gap-4">
        <button className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Gallery</button>
        <button className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Templates</button>
      </nav>
    </div>
  </header>
);

const LocationEditor = ({ data, onChange, onRefresh, onOpenMap }: { data: LocationData, onChange: (d: LocationData) => void, onRefresh: () => void, onOpenMap: () => void }) => (
  <div className="space-y-4 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
        <MapPin className="w-4 h-4" /> Location Details
      </h3>
      <div className="flex items-center gap-1">
        <button 
          onClick={onOpenMap}
          className="p-1.5 hover:bg-zinc-200 rounded-lg transition-colors text-zinc-600 flex items-center gap-1 text-xs font-medium"
          title="Pick on Map"
        >
          <Square className="w-3.5 h-3.5" /> Pick
        </button>
        <button 
          onClick={onRefresh}
          className="p-1.5 hover:bg-zinc-200 rounded-lg transition-colors text-zinc-600"
          title="Refresh GPS"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block">Street</label>
        <input 
          type="text" 
          value={data.street} 
          onChange={(e) => onChange({ ...data, street: e.target.value })}
          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
        />
      </div>
      <div>
        <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block">City</label>
        <input 
          type="text" 
          value={data.city} 
          onChange={(e) => onChange({ ...data, city: e.target.value })}
          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
        />
      </div>
      <div>
        <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block">Province</label>
        <input 
          type="text" 
          value={data.province} 
          onChange={(e) => onChange({ ...data, province: e.target.value })}
          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
        />
      </div>
      <div className="col-span-2">
        <label className="text-[10px] font-bold uppercase text-zinc-400 mb-1 block">Country</label>
        <input 
          type="text" 
          value={data.country} 
          onChange={(e) => onChange({ ...data, country: e.target.value })}
          className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
        />
      </div>
    </div>
  </div>
);

const StampCustomizer = ({ settings, onChange }: { settings: StampSettings, onChange: (s: StampSettings) => void }) => (
  <div className="space-y-6 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
      <Settings className="w-4 h-4" /> Stamp Style
    </h3>
    
    <div className="space-y-4">
      <div>
        <label className="text-[10px] font-bold uppercase text-zinc-400 mb-2 block">Typography</label>
        <div className="grid grid-cols-1 gap-2">
          <select 
            value={settings.fontFamily}
            onChange={(e) => onChange({ ...settings, fontFamily: e.target.value })}
            className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm outline-none"
          >
            {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <Minus className="w-4 h-4 text-zinc-400 cursor-pointer" onClick={() => onChange({ ...settings, fontSize: Math.max(8, settings.fontSize - 1) })} />
            <input 
              type="range" 
              min="8" max="48" 
              value={settings.fontSize}
              onChange={(e) => onChange({ ...settings, fontSize: parseInt(e.target.value) })}
              className="flex-1 accent-zinc-900"
            />
            <Plus className="w-4 h-4 text-zinc-400 cursor-pointer" onClick={() => onChange({ ...settings, fontSize: Math.min(48, settings.fontSize + 1) })} />
            <span className="text-xs font-mono w-8 text-right">{settings.fontSize}px</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold uppercase text-zinc-400 mb-2 block">Text Color</label>
          <div className="flex items-center gap-2">
            <input 
              type="color" 
              value={settings.color}
              onChange={(e) => onChange({ ...settings, color: e.target.value })}
              className="w-8 h-8 rounded cursor-pointer border-none"
            />
            <span className="text-xs font-mono uppercase">{settings.color}</span>
          </div>
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-zinc-400 mb-2 block">Background</label>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white border border-zinc-200 rounded-lg p-1">
              <button 
                onClick={() => onChange({ ...settings, backgroundType: 'solid' })}
                className={cn("px-2 py-1 text-[10px] font-bold rounded", settings.backgroundType === 'solid' ? "bg-zinc-900 text-white" : "text-zinc-500")}
              >
                SOLID
              </button>
              <button 
                onClick={() => onChange({ ...settings, backgroundType: 'fade' })}
                className={cn("px-2 py-1 text-[10px] font-bold rounded", settings.backgroundType === 'fade' ? "bg-zinc-900 text-white" : "text-zinc-500")}
              >
                FADE
              </button>
            </div>
            <input 
              type="color" 
              value={settings.backgroundColor}
              onChange={(e) => onChange({ ...settings, backgroundColor: e.target.value })}
              className="w-8 h-8 rounded cursor-pointer border-none"
            />
            <input 
              type="range" 
              min="0" max="1" step="0.1"
              value={settings.backgroundOpacity}
              onChange={(e) => onChange({ ...settings, backgroundOpacity: parseFloat(e.target.value) })}
              className="w-16 accent-zinc-900"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            checked={settings.showMap}
            onChange={(e) => onChange({ ...settings, showMap: e.target.checked })}
            className="w-4 h-4 rounded accent-zinc-900"
          />
          <span className="text-xs font-medium">Show Image/Map</span>
        </label>
        {settings.showMap && (
          <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg p-1">
            <button 
              onClick={() => onChange({ ...settings, stampImageType: 'map' })}
              className={cn("px-2 py-1 text-[10px] font-bold rounded", settings.stampImageType === 'map' ? "bg-zinc-900 text-white" : "text-zinc-500")}
            >
              MAP
            </button>
            <button 
              onClick={() => onChange({ ...settings, stampImageType: 'custom' })}
              className={cn("px-2 py-1 text-[10px] font-bold rounded", settings.stampImageType === 'custom' ? "bg-zinc-900 text-white" : "text-zinc-500")}
            >
              CUSTOM
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            checked={settings.showQR}
            onChange={(e) => onChange({ ...settings, showQR: e.target.checked })}
            className="w-4 h-4 rounded accent-zinc-900"
          />
          <span className="text-xs font-medium">Show QR</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            checked={settings.showShadow}
            onChange={(e) => onChange({ ...settings, showShadow: e.target.checked })}
            className="w-4 h-4 rounded accent-zinc-900"
          />
          <span className="text-xs font-medium">Shadow</span>
        </label>
      </div>

      {settings.showMap && settings.stampImageType === 'custom' && (
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase text-zinc-400 block">Custom Stamp Image</label>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) {
                    const url = URL.createObjectURL(file);
                    onChange({ ...settings, customImageUrl: url });
                  }
                };
                input.click();
              }}
              className="flex-1 bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs font-medium hover:bg-zinc-50 transition-colors flex items-center justify-center gap-2"
            >
              <Upload className="w-3 h-3" /> Upload Logo/Image
            </button>
            {settings.customImageUrl && (
              <div className="w-8 h-8 rounded border border-zinc-200 overflow-hidden">
                <img src={settings.customImageUrl} className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);

const LIBRARIES: any = ["places"];

// --- Main App ---

export default function App() {
  const [photos, setPhotos] = useState<PhotoStamp[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [location, setLocation] = useState<LocationData>({
    street: '', city: '', province: '', country: '', latitude: 0, longitude: 0
  });
  const [settings, setSettings] = useState<StampSettings>(DEFAULT_STAMP_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);
  const [gallery, setGallery] = useState<any[]>([]);
  const [showGallery, setShowGallery] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [searchResult, setSearchResult] = useState<google.maps.places.Autocomplete | null>(null);
  const [mapLoadError, setMapLoadError] = useState(false);

  const stageRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const stampRef = useRef<any>(null);
  const contentRef = useRef<any>(null);

  const [stampSize, setStampSize] = useState({ width: 250, height: 120 });

  // Update stamp size based on content
  useEffect(() => {
    const updateSize = () => {
      if (contentRef.current && stampRef.current && photos.length > 0) {
        const box = contentRef.current.getClientRect({ relativeTo: stampRef.current });
        const padding = 20;
        
        // box.x is the offset of the content group (usually 15)
        // box.width is the actual width of the text/map content
        const newWidth = Math.max(200, box.x + box.width + padding);
        const newHeight = Math.max(80, box.y + box.height + padding);
        
        if (Math.abs(newWidth - stampSize.width) > 2 || Math.abs(newHeight - stampSize.height) > 2) {
          setStampSize({ width: newWidth, height: newHeight });
          
          // Update the photo object as well
          const newPhotos = [...photos];
          if (newPhotos[currentIndex]) {
            newPhotos[currentIndex].width = newWidth;
            newPhotos[currentIndex].height = newHeight;
            setPhotos(newPhotos);
          }
        }
      }
    };

    // Small delay to ensure Konva has measured the text
    const timer = setTimeout(updateSize, 60);
    return () => clearTimeout(timer);
  }, [currentIndex, photos[currentIndex]?.timestamp, photos[currentIndex]?.location, settings, photos.length]);

  // Fetch location on mount
  useEffect(() => {
    refreshLocation();
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery');
      const data = await res.json();
      setGallery(data);
    } catch (e) {
      console.error("Failed to fetch gallery", e);
    }
  };

  const refreshLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      
      try {
        let newLoc: LocationData = { ...location, latitude, longitude };
        
        if (apiKey && apiKey !== "" && apiKey !== "YOUR_GOOGLE_MAPS_API_KEY") {
          const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`);
          const data = await res.json();
          
          if (data.status === 'OK' && data.results && data.results[0]) {
            const result = data.results[0];
            newLoc.street = result.formatted_address.split(',')[0];
            result.address_components.forEach((comp: any) => {
              if (comp.types.includes('locality')) newLoc.city = comp.long_name;
              if (comp.types.includes('administrative_area_level_1')) newLoc.province = comp.long_name;
              if (comp.types.includes('country')) newLoc.country = comp.long_name;
            });
          } else if (data.status === 'REQUEST_DENIED' || data.status === 'INVALID_REQUEST') {
            console.error("Geocoding API Error:", data.error_message || data.status);
          }
        }
        
        setLocation(newLoc);
        if (photos.length > 0) {
          const newPhotos = [...photos];
          newPhotos[currentIndex].location = newLoc;
          setPhotos(newPhotos);
        }
      } catch (e) {
        console.error("Geocoding failed", e);
        setLocation(prev => ({ ...prev, latitude, longitude }));
      }
    });
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newPhotos = acceptedFiles.map(file => {
      const url = URL.createObjectURL(file);
      const id = Math.random().toString(36).substring(7);
      
      // Try to extract EXIF
      EXIF.getData(file as any, function(this: any) {
        const date = EXIF.getTag(this, "DateTimeOriginal");
        if (date) {
          // Parse EXIF date format "YYYY:MM:DD HH:MM:SS"
        }
      });

      return {
        id,
        originalUrl: url,
        timestamp: format(new Date(), settings.dateFormat),
        location: { ...location },
        x: 20,
        y: 460, // Bottom left (Stage height 600 - default stamp height 120 - padding 20)
        width: 250,
        height: 120,
        settings: { ...settings }
      };
    });
    setPhotos(prev => [...prev, ...newPhotos]);
  }, [location, settings]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] } 
  });

  const currentPhoto = photos[currentIndex];

  const downloadImage = (dataUrl: string, location: LocationData) => {
    const locationStr = location.city || location.country || 'Location';
    const dateStr = format(new Date(), 'yyyy-MM-dd');
    const timeStr = format(new Date(), 'HH-mm-ss');
    
    const link = document.createElement('a');
    link.download = `stampsnap ${locationStr} - ${dateStr} - ${timeStr}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleDownload = async () => {
    if (!stageRef.current) return;
    setIsProcessing(true);
    
    // Hide transformer before capture
    if (transformerRef.current) transformerRef.current.nodes([]);
    
    const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
    
    downloadImage(dataUrl, currentPhoto.location);

    // Save to gallery
    try {
      await fetch('/api/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentPhoto.id,
          originalUrl: currentPhoto.originalUrl,
          stampedUrl: dataUrl,
          timestamp: new Date().toISOString(),
          location: currentPhoto.location,
          settings: currentPhoto.settings
        })
      });
      fetchGallery();
    } catch (e) {
      console.error("Failed to save to gallery", e);
    }

    setIsProcessing(false);
    
    // Clear photos after download but keep location settings
    setPhotos([]);
    setCurrentIndex(0);
  };

  const onPlaceChanged = () => {
    if (searchResult !== null) {
      const place = searchResult.getPlace();
      if (place.geometry && place.geometry.location) {
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        
        const newLoc: LocationData = {
          ...location,
          latitude: lat,
          longitude: lng,
          street: place.name || '',
          city: '',
          province: '',
          country: ''
        };

        // Parse address components
        place.address_components?.forEach(comp => {
          if (comp.types.includes('locality')) newLoc.city = comp.long_name;
          if (comp.types.includes('administrative_area_level_1')) newLoc.province = comp.long_name;
          if (comp.types.includes('country')) newLoc.country = comp.long_name;
        });

        if (photos.length > 0) {
          const newPhotos = [...photos];
          newPhotos[currentIndex].location = newLoc;
          setPhotos(newPhotos);
        } else {
          setLocation(newLoc);
        }
      }
    }
  };

  // --- Canvas Image Component ---
  const CanvasImage = ({ url }: { url: string }) => {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    useEffect(() => {
      if (!url) return;
      const img = new window.Image();
      img.crossOrigin = "Anonymous";
      img.src = url;
      img.onload = () => setImage(img);
    }, [url]);
    return image ? <KonvaImage image={image} width={800} height={600} /> : null;
  };

  // --- Map Component (Static Image) ---
  const StaticMap = ({ lat, lng, type, customUrl }: { lat: number, lng: number, type: 'map' | 'custom', customUrl?: string }) => {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [error, setError] = useState(false);
    const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;

    useEffect(() => {
      if (type === 'custom' && customUrl) {
        const img = new window.Image();
        img.crossOrigin = "Anonymous";
        img.src = customUrl;
        img.onload = () => setImage(img);
        img.onerror = () => setError(true);
        return;
      }

      if (!lat || !lng || error) return;
      const img = new window.Image();
      img.crossOrigin = "Anonymous";
      
      if (apiKey && apiKey !== "") {
        img.src = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=200x200&markers=color:red%7C${lat},${lng}&key=${apiKey}`;
      } else {
        img.src = `https://picsum.photos/seed/${lat}${lng}/200/200?grayscale`; 
      }
      
      img.onload = () => setImage(img);
      img.onerror = () => {
        setError(true);
        // Fallback to placeholder on error
        const fallback = new window.Image();
        fallback.src = `https://picsum.photos/seed/${lat}${lng}/200/200?grayscale`;
        fallback.onload = () => setImage(fallback);
      };
    }, [lat, lng, apiKey, type, customUrl, error]);
    return image ? <KonvaImage image={image} width={80} height={80} cornerRadius={4} /> : null;
  };

  const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasMapsKey = mapsKey && mapsKey !== "" && mapsKey !== "YOUR_GOOGLE_MAPS_API_KEY";

  return (
    <LoadScript 
      googleMapsApiKey={mapsKey || ""} 
      libraries={LIBRARIES}
      onError={() => setMapLoadError(true)}
    >
      <div className="min-h-screen bg-zinc-100 text-zinc-900 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!hasMapsKey && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-amber-900">Google Maps API Key Missing</h4>
              <p className="text-xs text-amber-700 mt-1">
                To enable location search and mini-maps, please add your Google Maps API Key to the environment variables as <code className="bg-amber-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code>.
                Make sure the <strong>Maps JavaScript API</strong>, <strong>Places API</strong>, and <strong>Maps Static API</strong> are enabled in your Google Cloud Console.
              </p>
            </div>
          </div>
        )}

        {mapLoadError && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-red-900">Google Maps API Error</h4>
              <p className="text-xs text-red-700 mt-1">
                There was an error loading Google Maps. This usually happens if the API key is invalid or the required APIs are not enabled for your project.
                Please check your <code className="bg-red-100 px-1 rounded">VITE_GOOGLE_MAPS_API_KEY</code> and ensure <strong>Maps JavaScript API</strong> is enabled.
              </p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div 
              {...getRootProps()} 
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer",
                isDragActive ? "border-zinc-900 bg-zinc-900/5" : "border-zinc-300 bg-white hover:border-zinc-400"
              )}
            >
              <input {...getInputProps()} />
              <Upload className="w-10 h-10 mx-auto mb-4 text-zinc-400" />
              <p className="text-sm font-medium">Drop photos here or click to upload</p>
              <p className="text-xs text-zinc-400 mt-1">Supports JPG, PNG, WEBP</p>
            </div>

            {currentPhoto && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <LocationEditor 
                  data={currentPhoto.location} 
                  onChange={(loc) => {
                    const newPhotos = [...photos];
                    newPhotos[currentIndex].location = loc;
                    setPhotos(newPhotos);
                    setLocation(loc); // Keep top-level location in sync for next photo
                  }}
                  onRefresh={refreshLocation}
                  onOpenMap={() => setShowMapPicker(true)}
                />

                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Date & Time
                  </h3>
                  <div className="space-y-3">
                    <select 
                      value={settings.dateFormat}
                      onChange={(e) => {
                        const newFormat = e.target.value;
                        setSettings({ ...settings, dateFormat: newFormat });
                        if (currentPhoto) {
                          const newPhotos = [...photos];
                          // Try to preserve the existing date if possible, otherwise use current date
                          // Since we don't store the original Date object, we'll use current date for now
                          // or try to parse the existing timestamp (which might be hard with custom formats)
                          newPhotos[currentIndex].timestamp = format(new Date(), newFormat);
                          setPhotos(newPhotos);
                        }
                      }}
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm outline-none"
                    >
                      {DATE_FORMATS.map(df => <option key={df.value} value={df.value}>{df.label}</option>)}
                    </select>
                    <input 
                      type="datetime-local" 
                      className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm outline-none"
                      onChange={(e) => {
                        const newPhotos = [...photos];
                        newPhotos[currentIndex].timestamp = format(new Date(e.target.value), settings.dateFormat);
                        setPhotos(newPhotos);
                      }}
                    />
                  </div>
                </div>

                <StampCustomizer 
                  settings={settings} 
                  onChange={(s) => {
                    setSettings(s);
                    const newPhotos = [...photos];
                    newPhotos[currentIndex].settings = s;
                    setPhotos(newPhotos);
                  }} 
                />

                <button 
                  onClick={handleDownload}
                  disabled={isProcessing}
                  className="w-full bg-zinc-900 text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all disabled:opacity-50"
                >
                  {isProcessing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                  Apply & Download
                </button>
              </motion.div>
            )}
          </div>

          {/* Right Panel: Canvas / Preview */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-zinc-200 min-h-[600px] flex flex-col">
              <div className="p-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm font-medium text-zinc-600">
                    {photos.length > 0 ? `Photo ${currentIndex + 1} of ${photos.length}` : 'No photo selected'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="p-1.5 hover:bg-zinc-200 rounded-lg disabled:opacity-30"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setCurrentIndex(prev => Math.min(photos.length - 1, prev + 1))}
                    disabled={currentIndex === photos.length - 1}
                    className="p-1.5 hover:bg-zinc-200 rounded-lg disabled:opacity-30"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-zinc-200 flex items-center justify-center p-8 relative overflow-hidden">
                {photos.length > 0 ? (
                  <div className="shadow-2xl rounded-lg overflow-hidden bg-white">
                    <Stage 
                      width={800} 
                      height={600} 
                      ref={stageRef}
                      onMouseDown={(e) => {
                        if (e.target === e.target.getStage()) {
                          transformerRef.current.nodes([]);
                        }
                      }}
                    >
                      <Layer>
                        <CanvasImage url={currentPhoto.originalUrl} />
                        
                        <Group
                          draggable
                          x={currentPhoto.x}
                          y={currentPhoto.y}
                          width={stampSize.width}
                          height={stampSize.height}
                          ref={stampRef}
                          onClick={() => transformerRef.current.nodes([stampRef.current])}
                          onDragEnd={(e) => {
                            const newPhotos = [...photos];
                            newPhotos[currentIndex].x = e.target.x();
                            newPhotos[currentIndex].y = e.target.y();
                            setPhotos(newPhotos);
                          }}
                        >
                          <Rect
                            width={stampSize.width}
                            height={stampSize.height}
                            fill={settings.backgroundType === 'fade' ? undefined : settings.backgroundColor}
                            fillLinearGradientStartPoint={{ x: 0, y: 0 }}
                            fillLinearGradientEndPoint={{ x: stampSize.width, y: 0 }}
                            fillLinearGradientColorStops={
                              settings.backgroundType === 'fade' 
                                ? [0, settings.backgroundColor, 1, 'transparent'] 
                                : undefined
                            }
                            opacity={settings.backgroundOpacity}
                            cornerRadius={settings.borderRadius}
                            stroke={settings.borderColor}
                            strokeWidth={settings.borderWidth}
                            shadowBlur={settings.showShadow ? 10 : 0}
                            shadowColor="black"
                            shadowOpacity={0.3}
                          />
                          
                          <Group x={15} y={15} ref={contentRef}>
                            {settings.showMap && (
                              <StaticMap 
                                lat={currentPhoto.location.latitude} 
                                lng={currentPhoto.location.longitude} 
                                type={settings.stampImageType}
                                customUrl={settings.customImageUrl}
                              />
                            )}
                            
                            <Group x={settings.showMap ? 95 : 0}>
                              <Text
                                text={currentPhoto.timestamp}
                                fontSize={settings.fontSize + 2}
                                fontFamily={settings.fontFamily}
                                fill={settings.color}
                                fontStyle="bold"
                              />
                              <Text
                                y={settings.fontSize + 8}
                                text={`${currentPhoto.location.street}\n${currentPhoto.location.city}, ${currentPhoto.location.province}\n${currentPhoto.location.country}`}
                                fontSize={settings.fontSize}
                                fontFamily={settings.fontFamily}
                                fill={settings.color}
                                opacity={0.8}
                                lineHeight={1.4}
                                width={350}
                                wrap="word"
                              />
                            </Group>

                            {settings.showQR && (
                              <Group x={currentPhoto.width - 100} y={0}>
                                <Rect width={80} height={80} fill="white" cornerRadius={4} />
                                <Text 
                                  text="QR" 
                                  width={80} 
                                  height={80} 
                                  align="center" 
                                  verticalAlign="middle" 
                                  fontSize={10} 
                                  fill="black" 
                                />
                                {/* In a real app, we'd render the QR SVG to an image and draw it here */}
                              </Group>
                            )}
                          </Group>
                        </Group>

                        <Transformer
                          ref={transformerRef}
                          boundBoxFunc={(oldBox, newBox) => {
                            if (newBox.width < 100 || newBox.height < 50) return oldBox;
                            return newBox;
                          }}
                        />
                      </Layer>
                    </Stage>
                  </div>
                ) : (
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-zinc-300 rounded-full flex items-center justify-center mx-auto">
                      <ImageIcon className="w-10 h-10 text-zinc-400" />
                    </div>
                    <p className="text-zinc-500 font-medium">Upload a photo to start stamping</p>
                  </div>
                )}
              </div>
            </div>

            {/* Gallery Preview */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Layout className="w-5 h-5" /> Recent Stamps
                </h2>
                <button 
                  onClick={() => setShowGallery(!showGallery)}
                  className="text-sm font-medium text-zinc-500 hover:text-zinc-900"
                >
                  View All
                </button>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {gallery.slice(0, 4).map((item) => (
                  <div key={item.id} className="aspect-square rounded-xl bg-white border border-zinc-200 overflow-hidden group relative cursor-pointer">
                    {item.stamped_url && (
                      <img 
                        src={item.stamped_url} 
                        alt="Stamped" 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button className="p-2 bg-white rounded-full"><Share2 className="w-4 h-4" /></button>
                      <button 
                        onClick={() => downloadImage(item.stamped_url, item.location)}
                        className="p-2 bg-white rounded-full"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {gallery.length === 0 && (
                  <div className="col-span-4 py-12 text-center border-2 border-dashed border-zinc-200 rounded-2xl text-zinc-400 text-sm">
                    Your stamped photos will appear here
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-zinc-400">© 2026 StampSnap Pro. All rights reserved.</p>
        </div>
      </footer>

      {/* Map Picker Modal */}
      <AnimatePresence>
        {showMapPicker && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[80vh]"
            >
              <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
                <h2 className="font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-zinc-900" /> Select Location
                </h2>
                <button onClick={() => setShowMapPicker(false)} className="p-2 hover:bg-zinc-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!process.env.VITE_GOOGLE_MAPS_API_KEY && (
                <div className="p-4 bg-amber-50 border-b border-amber-100 flex items-center gap-3 text-amber-800 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p>
                    <strong>API Key Missing:</strong> Google Maps features are disabled. Please add <code>VITE_GOOGLE_MAPS_API_KEY</code> to your Secrets in AI Studio and restart the app.
                  </p>
                </div>
              )}
              
              <div className="flex-1 relative">
                <div className="absolute top-4 left-4 right-4 z-10">
                  <Autocomplete
                    onLoad={(autocomplete) => setSearchResult(autocomplete)}
                    onPlaceChanged={onPlaceChanged}
                  >
                    <input
                      type="text"
                      placeholder="Search for a location..."
                      className="w-full bg-white border border-zinc-200 rounded-xl px-4 py-3 shadow-lg outline-none focus:ring-2 focus:ring-zinc-900"
                    />
                  </Autocomplete>
                </div>
                
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={{ lat: currentPhoto?.location.latitude || 0, lng: currentPhoto?.location.longitude || 0 }}
                  zoom={15}
                  onClick={(e) => {
                    if (e.latLng) {
                      const lat = e.latLng.lat();
                      const lng = e.latLng.lng();
                      const newLoc = { ...currentPhoto.location, latitude: lat, longitude: lng };
                      
                      const newPhotos = [...photos];
                      newPhotos[currentIndex].location = newLoc;
                      setPhotos(newPhotos);
                      setLocation(newLoc);
                    }
                  }}
                >
                  <Marker position={{ lat: currentPhoto?.location.latitude || 0, lng: currentPhoto?.location.longitude || 0 }} />
                </GoogleMap>
              </div>
              
              <div className="p-4 bg-zinc-50 border-t border-zinc-100 flex justify-end">
                <button 
                  onClick={() => setShowMapPicker(false)}
                  className="bg-zinc-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-zinc-800 transition-colors"
                >
                  Confirm Location
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </LoadScript>
  );
}
