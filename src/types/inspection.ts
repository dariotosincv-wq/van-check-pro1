export type InspectionType = 'pickup' | 'return';

export interface DamageEntry {
  id: string;
  photo: string; // base64
  note: string;
}

export interface PhotoSlot {
  label: string;
  description: string;
  guideImage: string;
  photo: string | null; // base64
}

export const PHOTO_SLOTS: { label: string; description: string; guideImage: string }[] = [
  { label: "Anteriore", description: "Fronte del veicolo, centrato", guideImage: "guide-1-front-center" },
  { label: "Lato sinistro", description: "Fiancata sinistra completa", guideImage: "guide-3-left-side" },
  { label: "Posteriore", description: "Retro del veicolo, centrato", guideImage: "guide-5-rear-center" },
  { label: "Lato destro", description: "Fiancata destra completa", guideImage: "guide-7-right-side" },
];

export const OPTIONAL_ANGLE_SLOTS: { label: string; description: string; guideImage: string }[] = [
  { label: "Anteriore sinistra 45°", description: "Angolo ~45°, fronte + lato sinistro", guideImage: "guide-2-front-left-angle" },
  { label: "Anteriore destra 45°", description: "Angolo ~45°, fronte + lato destro", guideImage: "guide-8-front-right-angle" },
  { label: "Posteriore destra 45°", description: "Angolo ~45°, retro + lato destro", guideImage: "guide-6-rear-right-angle" },
  { label: "Posteriore sinistra 45°", description: "Angolo ~45°, retro + lato sinistro", guideImage: "guide-4-rear-left-angle" },
];

export interface Inspection {
  id: string;
  type: InspectionType;
  vehicleName: string;
  plate: string;
  driverName: string;
  initialNotes: string;
  photos: PhotoSlot[];
  optionalPhotos: PhotoSlot[];
  damages: DamageEntry[];
  signature: string | null; // base64
  createdAt: string; // ISO date
  gpsCoords: { lat: number; lng: number } | null;
}
