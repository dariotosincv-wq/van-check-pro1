import { useState } from 'react';
import { PhotoSlot, PHOTO_SLOTS, OPTIONAL_ANGLE_SLOTS } from '@/types/inspection';
import { Camera, ImageIcon, CheckCircle2, ChevronLeft, ChevronRight, Info, Plus, ChevronDown } from 'lucide-react';
import { capturePhoto, pickFromGallery } from '@/lib/imageUtils';

import guide1 from '@/assets/guide-1-front-center.jpg';
import guide3 from '@/assets/guide-3-left-side.jpg';
import guide5 from '@/assets/guide-5-rear-center.jpg';
import guide7 from '@/assets/guide-7-right-side.jpg';
import guide45 from '@/assets/guide-45-angle-example.jpg';

const GUIDE_IMAGES: Record<string, string> = {
  'guide-1-front-center': guide1,
  'guide-3-left-side': guide3,
  'guide-5-rear-center': guide5,
  'guide-7-right-side': guide7,
};

interface Props {
  photos: PhotoSlot[];
  optionalPhotos: PhotoSlot[];
  onChange: (photos: PhotoSlot[]) => void;
  onOptionalChange: (photos: PhotoSlot[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepPhotos({ photos, optionalPhotos, onChange, onOptionalChange, onNext, onBack }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showOptional, setShowOptional] = useState(false);
  const completedCount = photos.filter(p => p.photo).length;
  const allDone = completedCount === PHOTO_SLOTS.length;
  const current = photos[currentIdx];

  const handleCapture = async (fromGallery: boolean) => {
    try {
      const dataUrl = fromGallery ? await pickFromGallery() : await capturePhoto();
      const updated = [...photos];
      updated[currentIdx] = { ...updated[currentIdx], photo: dataUrl };
      onChange(updated);
      if (currentIdx < PHOTO_SLOTS.length - 1) {
        setTimeout(() => setCurrentIdx(currentIdx + 1), 300);
      }
    } catch { /* user cancelled */ }
  };

  const handleOptionalCapture = async (idx: number, fromGallery: boolean) => {
    try {
      const dataUrl = fromGallery ? await pickFromGallery() : await capturePhoto();
      const updated = [...optionalPhotos];
      updated[idx] = { ...updated[idx], photo: dataUrl };
      onOptionalChange(updated);
    } catch { /* user cancelled */ }
  };

  const optionalCount = optionalPhotos.filter(p => p.photo).length;

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-foreground">Foto veicolo</h2>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${allDone ? 'bg-success text-success-foreground' : 'bg-secondary text-secondary-foreground'}`}>
          {completedCount} / {PHOTO_SLOTS.length}
        </span>
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-3">
        {photos.map((p, i) => (
          <button
            key={i}
            onClick={() => setCurrentIdx(i)}
            className={`h-3 w-3 rounded-full transition-all ${
              i === currentIdx
                ? 'scale-125 ring-2 ring-primary ring-offset-2 ring-offset-background'
                : ''
            } ${p.photo ? 'bg-success' : 'bg-secondary'}`}
          />
        ))}
      </div>

      {/* Photo area */}
      <div className="section-card flex flex-col items-center gap-3">
        <p className="text-center text-lg font-bold text-foreground">
          {currentIdx + 1}. {current.label}
        </p>
        <p className="text-center text-sm text-muted-foreground">{current.description}</p>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-border bg-muted">
          {current.photo ? (
            <img src={current.photo} alt={current.label} className="h-full w-full object-cover" />
          ) : (
            <img
              src={GUIDE_IMAGES[current.guideImage]}
              alt={`Guida: ${current.label}`}
              className="h-full w-full object-cover opacity-60"
            />
          )}
          {current.photo && (
            <div className="absolute right-2 top-2 rounded-full bg-success p-1">
              <CheckCircle2 className="h-5 w-5 text-success-foreground" />
            </div>
          )}
        </div>

        <div className="flex w-full gap-3">
          <button onClick={() => handleCapture(false)} className="btn-primary flex-1 py-4">
            <Camera className="h-5 w-5" />
            Scatta
          </button>
          <button onClick={() => handleCapture(true)} className="btn-action flex-1 border-2 border-primary bg-card py-4 text-primary">
            <ImageIcon className="h-5 w-5" />
            Galleria
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={() => currentIdx > 0 ? setCurrentIdx(currentIdx - 1) : onBack()}
          className="btn-action flex-1 border-2 border-border bg-card text-foreground"
        >
          <ChevronLeft className="h-5 w-5" />
          {currentIdx > 0 ? 'Precedente' : 'Indietro'}
        </button>
        {currentIdx < PHOTO_SLOTS.length - 1 ? (
          <button
            onClick={() => setCurrentIdx(currentIdx + 1)}
            className="btn-primary flex-1"
          >
            Successiva
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={onNext}
            disabled={!allDone}
            className={`btn-primary flex-1 ${!allDone ? 'opacity-50' : ''}`}
          >
            Avanti
          </button>
        )}
      </div>

      {/* Optional 45° section */}
      {currentIdx === PHOTO_SLOTS.length - 1 && (
        <div className="section-card flex flex-col gap-3">
          <button
            onClick={() => setShowOptional(!showOptional)}
            className="flex w-full items-center justify-between rounded-xl bg-accent/10 p-4 text-left transition-colors hover:bg-accent/20"
          >
            <div className="flex items-center gap-3">
              <Plus className="h-5 w-5 text-accent" />
              <div>
                <p className="font-bold text-foreground">Aggiungi foto a 45°</p>
                <p className="text-xs text-muted-foreground">
                  {optionalCount > 0 ? `${optionalCount} foto aggiuntive scattate` : '4 angolazioni opzionali'}
                </p>
              </div>
            </div>
            <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${showOptional ? 'rotate-180' : ''}`} />
          </button>

          {showOptional && (
            <div className="flex flex-col gap-4">
              {/* Single guide illustration */}
              <div className="overflow-hidden rounded-xl border border-border">
                <img src={guide45} alt="Esempio angolazione 45°" className="w-full object-cover opacity-80" />
                <p className="bg-muted/50 px-3 py-2 text-center text-xs text-muted-foreground">
                  Scatta da ogni angolo a ~45° come nell'esempio
                </p>
              </div>

              {/* Simple button list */}
              <div className="flex flex-col gap-3">
                {optionalPhotos.map((slot, idx) => (
                  <div key={idx} className="rounded-xl border border-border bg-card p-3 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      {slot.photo && <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />}
                      <span className="truncate font-bold text-sm text-foreground">{slot.label}</span>
                    </div>
                    {slot.photo && (
                      <img src={slot.photo} alt={slot.label} className="w-full rounded-lg object-cover" style={{ maxHeight: 160 }} />
                    )}
                    <div className="flex gap-2">
                      <button onClick={() => handleOptionalCapture(idx, false)} className="btn-primary flex-1 px-4 py-3 text-sm">
                        <Camera className="h-4 w-4" />
                        {slot.photo ? 'Riscatta' : 'Scatta'}
                      </button>
                      <button onClick={() => handleOptionalCapture(idx, true)} className="rounded-xl border-2 border-primary bg-card flex-1 px-4 py-3 text-sm text-primary flex items-center justify-center gap-1">
                        <ImageIcon className="h-4 w-4" />
                        Galleria
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-2 rounded-xl bg-accent/10 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <p className="text-xs text-muted-foreground">
          Dopo le 4 foto obbligatorie, puoi aggiungere foto a 45° e foto extra dei danni nella sezione successiva
        </p>
      </div>
    </div>
  );
}
