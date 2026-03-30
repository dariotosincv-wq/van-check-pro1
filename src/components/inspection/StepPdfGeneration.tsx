import { useState } from 'react';
import { Inspection } from '@/types/inspection';
import { FileDown, Shield, CheckCircle2, Loader2, RotateCcw, Home } from 'lucide-react';
import { generatePdf } from '@/lib/pdfGenerator';

interface Props {
  inspection: Inspection;
  onBack: () => void;
  onDone: () => void;
}

export default function StepPdfGeneration({ inspection, onBack, onDone }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [quality, setQuality] = useState<'compressed' | 'original' | null>(null);

  const handleGenerate = async (q: 'compressed' | 'original') => {
    setQuality(q);
    setConfirming(true);
  };

  const confirmGenerate = async () => {
    if (!quality) return;
    setConfirming(false);
    setGenerating(true);
    try {
      await generatePdf(inspection, quality);
      setGenerated(true);
    } catch (e) {
      console.error('PDF generation failed', e);
    }
    setGenerating(false);
  };

  if (generating) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 animate-fade-in">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg font-bold text-foreground">Generazione PDF in corso...</p>
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="flex flex-col gap-6 animate-fade-in">
        <div className="section-card flex flex-col items-center gap-4 py-8">
          <Shield className="h-12 w-12 text-accent" />
          <p className="text-center text-lg font-bold text-foreground">
            Confermi che le foto rappresentano lo stato reale del mezzo?
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setConfirming(false)} className="btn-action flex-1 border-2 border-border bg-card text-foreground">
            Annulla
          </button>
          <button onClick={confirmGenerate} className="btn-success flex-1">
            <CheckCircle2 className="h-5 w-5" />
            Conferma
          </button>
        </div>
      </div>
    );
  }

  if (generated) {
    return (
      <div className="flex flex-col gap-5 animate-fade-in">
        <div className="section-card flex flex-col items-center gap-4 py-8">
          <CheckCircle2 className="h-14 w-14 text-success" />
          <p className="text-center text-xl font-bold text-foreground">PDF generato con successo!</p>
          <p className="text-center text-sm text-muted-foreground">
            Il file è stato scaricato automaticamente.
          </p>
        </div>

        <button onClick={() => { setGenerated(false); }} className="btn-success flex-col gap-1 py-5">
          <div className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            <span className="text-lg">Genera un altro PDF</span>
          </div>
          <span className="text-sm font-normal opacity-80">Scegli qualità diversa o rigenera</span>
        </button>

        <button onClick={onDone} className="btn-primary flex items-center justify-center gap-2">
          <Home className="h-5 w-5" />
          Torna alla Home
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Genera Report PDF</h2>

      <div className="section-card flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          <strong>Mezzo:</strong> {inspection.vehicleName} • <strong>Targa:</strong> {inspection.plate}
        </p>
        <p className="text-sm text-muted-foreground">
          <strong>Driver:</strong> {inspection.driverName} • <strong>Foto:</strong> {inspection.photos.filter(p => p.photo).length}{inspection.optionalPhotos?.length ? ` + ${inspection.optionalPhotos.length} a 45°` : ''} + {inspection.damages.length} danni
        </p>
      </div>

      <button onClick={() => handleGenerate('compressed')} className="btn-success flex-col gap-1 py-6">
        <div className="flex items-center gap-2">
          <FileDown className="h-6 w-6" />
          <span className="text-xl">PDF Compresso</span>
        </div>
        <span className="text-sm font-normal opacity-80">Ottimizzato per WhatsApp e uso quotidiano</span>
      </button>

      <button onClick={() => handleGenerate('original')} className="btn-primary flex-col gap-1 py-6">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6" />
          <span className="text-xl">PDF Qualità Originale</span>
        </div>
        <span className="text-sm font-normal opacity-80">Per documentazione legale e contestazioni</span>
      </button>

      <button onClick={onBack} className="btn-action border-2 border-border bg-card text-foreground">
        Indietro
      </button>
    </div>
  );
}
