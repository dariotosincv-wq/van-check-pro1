import { useState } from 'react';
import { DamageEntry } from '@/types/inspection';
import { Camera, ImageIcon, Trash2, RefreshCw, X } from 'lucide-react';
import { capturePhoto, pickFromGallery } from '@/lib/imageUtils';

interface Props {
  damages: DamageEntry[];
  onChange: (damages: DamageEntry[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepDamages({ damages, onChange, onNext, onBack }: Props) {
  const [adding, setAdding] = useState(false);
  const [tempPhoto, setTempPhoto] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState('');
  const [viewingId, setViewingId] = useState<string | null>(null);

  const handleCapture = async (fromGallery: boolean) => {
    try {
      const photo = fromGallery ? await pickFromGallery() : await capturePhoto();
      setTempPhoto(photo);
      setAdding(true);
    } catch { /* cancelled */ }
  };

  const addDamage = () => {
    if (!tempPhoto) return;
    onChange([...damages, { id: Date.now().toString(), photo: tempPhoto, note: tempNote.trim() }]);
    setTempPhoto(null);
    setTempNote('');
    setAdding(false);
  };

  const removeDamage = (id: string) => {
    onChange(damages.filter(d => d.id !== id));
    setViewingId(null);
  };

  const replaceDamagePhoto = async (id: string, fromGallery: boolean) => {
    try {
      const photo = fromGallery ? await pickFromGallery() : await capturePhoto();
      onChange(damages.map(d => d.id === id ? { ...d, photo } : d));
    } catch { /* cancelled */ }
  };

  const viewingDamage = viewingId ? damages.find(d => d.id === viewingId) : null;

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Danni extra</h2>
      <p className="text-sm text-muted-foreground">Documenta eventuali danni preesistenti o nuovi</p>

      {/* Full-screen photo viewer */}
      {viewingDamage && (
        <div className="section-card flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-foreground">{viewingDamage.note || 'Nessuna nota'}</p>
            <button onClick={() => setViewingId(null)} className="rounded-lg p-1 hover:bg-muted">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
          <img src={viewingDamage.photo} alt="Danno" className="w-full rounded-xl object-cover" style={{ maxHeight: 300 }} />
          <div className="flex gap-2">
            <button onClick={() => replaceDamagePhoto(viewingDamage.id, false)} className="btn-action flex-1 border-2 border-primary bg-card text-primary py-3 text-sm">
              <RefreshCw className="h-4 w-4" />
              Riscatta
            </button>
            <button onClick={() => replaceDamagePhoto(viewingDamage.id, true)} className="btn-action flex-1 border-2 border-primary bg-card text-primary py-3 text-sm">
              <ImageIcon className="h-4 w-4" />
              Galleria
            </button>
            <button onClick={() => removeDamage(viewingDamage.id)} className="btn-action flex-1 border-2 border-destructive bg-card text-destructive py-3 text-sm">
              <Trash2 className="h-4 w-4" />
              Rimuovi
            </button>
          </div>
        </div>
      )}

      {/* Existing damages */}
      {damages.map((d) => (
        <button key={d.id} onClick={() => setViewingId(viewingId === d.id ? null : d.id)} className="section-card flex gap-3 text-left w-full">
          <img src={d.photo} alt="Danno" className="h-20 w-20 rounded-lg object-cover" />
          <div className="flex flex-1 flex-col justify-between">
            <p className="text-sm text-foreground">{d.note || 'Nessuna nota'}</p>
            <span className="text-xs text-muted-foreground">Tocca per visualizzare</span>
          </div>
        </button>
      ))}

      {/* Adding new damage */}
      {adding && tempPhoto ? (
        <div className="section-card flex flex-col gap-3">
          <img src={tempPhoto} alt="Nuovo danno" className="w-full rounded-lg object-cover" style={{ maxHeight: 200 }} />
          <textarea
            placeholder="Descrizione del danno (opzionale)"
            value={tempNote}
            onChange={(e) => setTempNote(e.target.value)}
            rows={2}
            className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex gap-3">
            <button onClick={() => { setAdding(false); setTempPhoto(null); }} className="btn-action flex-1 border-2 border-border bg-card text-foreground">
              Annulla
            </button>
            <button onClick={addDamage} className="btn-primary flex-1">
              Aggiungi
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-center text-sm font-semibold text-foreground">Aggiungi danno</p>
          <div className="flex gap-3">
            <button onClick={() => handleCapture(false)} className="btn-action flex-1 border-2 border-destructive bg-card text-destructive py-4">
              <Camera className="h-5 w-5" />
              Scatta
            </button>
            <button onClick={() => handleCapture(true)} className="btn-action flex-1 border-2 border-destructive bg-card text-destructive py-4">
              <ImageIcon className="h-5 w-5" />
              Galleria
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button onClick={onBack} className="btn-action flex-1 border-2 border-border bg-card text-foreground">
          Indietro
        </button>
        <button onClick={onNext} className="btn-primary flex-1">
          Avanti
        </button>
      </div>
    </div>
  );
}
