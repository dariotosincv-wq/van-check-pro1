import { Inspection } from '@/types/inspection';

const STORAGE_KEY = 'checkvan-inspections';

export function loadInspections(): Inspection[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveInspection(inspection: Inspection) {
  const all = loadInspections();
  const idx = all.findIndex(i => i.id === inspection.id);
  if (idx >= 0) all[idx] = inspection;
  else all.unshift(inspection);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch (e) {
    console.warn('localStorage quota exceeded, skipping save', e);
  }
}

export function deleteInspection(id: string) {
  const all = loadInspections().filter(i => i.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function getInspection(id: string): Inspection | undefined {
  return loadInspections().find(i => i.id === id);
}
