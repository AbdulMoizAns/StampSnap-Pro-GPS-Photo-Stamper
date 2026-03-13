export const DATE_FORMATS = [
  { label: 'Standard (MM/DD/YYYY HH:mm) GMT+5', value: "MM/dd/yyyy HH:mm 'GMT+5'" },
  { label: 'European (DD/MM/YYYY HH:mm) GMT+5', value: "dd/MM/yyyy HH:mm 'GMT+5'" },
  { label: 'ISO (YYYY-MM-DD HH:mm) GMT+5', value: "yyyy-MM-dd HH:mm 'GMT+5'" },
  { label: 'Full Date GMT+5', value: "PPPPpppp 'GMT+5'" },
  { label: 'Short GMT+5', value: "MMM d, yyyy h:mm a 'GMT+5'" },
];

export const FONTS = [
  { label: 'Sans Serif', value: 'Inter, sans-serif' },
  { label: 'Serif', value: 'Georgia, serif' },
  { label: 'Monospace', value: 'JetBrains Mono, monospace' },
  { label: 'Modern', value: 'system-ui, sans-serif' },
];

export const DEFAULT_STAMP_SETTINGS = {
  fontSize: 14,
  color: '#ffffff',
  backgroundColor: '#000000',
  backgroundOpacity: 0.6,
  borderRadius: 8,
  borderWidth: 0,
  borderColor: '#ffffff',
  backgroundType: 'solid' as const,
  showShadow: true,
  showMap: true,
  stampImageType: 'map' as const,
  showQR: false,
  dateFormat: "MMM d, yyyy h:mm a 'GMT+5'",
  fontFamily: 'Inter, sans-serif',
};
