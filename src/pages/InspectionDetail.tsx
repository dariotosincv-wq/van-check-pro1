import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getInspection, deleteInspection } from '@/lib/inspectionStore';
import { Inspection } from '@/types/inspection';
import { generatePdf } from '@/lib/pdfGenerator';
import { ArrowLeft, FileDown, Shield, Trash2, Loader2 } from 'lucide-react';

export default function InspectionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (id) setInspection(getInspection(id) || null);
  }, [id]);

  if (!inspection) {
    return (
      <div className="page-container flex items-center justify-center">
        <p className="text-muted-foreground">Ispezione non trovata</p>
      </div>
    );
  }

  const d = new Date(inspection.createdAt);
  const handlePdf = async (q: 'compressed' | 'original') => {
    setGenerating(true);
    await generatePdf(inspection, q);
    setGenerating(false);
  };

  const handleDelete = () => {
    if (confirm('Eliminare questa ispezione?')) {
      deleteInspection(inspection.id);
      navigate('/archive');
    }
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <div className="mb-4 flex items-center gap-3">
        <button onClick={() => navigate('/archive')} className="rounded-xl bg-card p-2 shadow">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <h1 className="text-lg font-bold text-foreground">Dettaglio Ispezione</h1>
      </div>

      <div className="section-card mb-4">
        <p className="text-sm text-muted-foreground">
          {inspection.type === 'pickup' ? 'Presa mezzo' : 'Riconsegna mezzo'}
        </p>
        <p className="text-lg font-bold text-foreground">{inspection.vehicleName} • {inspection.plate}</p>
        <p className="text-sm text-muted-foreground">
          {inspection.driverName} • {d.toLocaleDateString('it-IT')} {d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
        </p>
        {inspection.initialNotes && (
          <p className="mt-2 text-sm italic text-muted-foreground">{inspection.initialNotes}</p>
        )}
      </div>

      {/* Photos grid */}
      <h3 className="mb-2 font-bold text-foreground">Foto ({inspection.photos.filter(p => p.photo).length})</h3>
      <div className="mb-4 grid grid-cols-2 gap-2">
        {inspection.photos.map((p, i) => p.photo && (
          <div key={i} className="overflow-hidden rounded-xl">
            <img src={p.photo} alt={p.label} className="aspect-[4/3] w-full object-cover" />
            <p className="bg-card px-2 py-1 text-xs text-muted-foreground">{p.label}</p>
          </div>
        ))}
      </div>

      {/* Optional angled photos */}
      {inspection.optionalPhotos && inspection.optionalPhotos.length > 0 && (
        <>
          <h3 className="mb-2 font-bold text-foreground">Foto a 45° ({inspection.optionalPhotos.length})</h3>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {inspection.optionalPhotos.map((p, i) => p.photo && (
              <div key={i} className="overflow-hidden rounded-xl">
                <img src={p.photo} alt={p.label} className="aspect-[4/3] w-full object-cover" />
                <p className="bg-card px-2 py-1 text-xs text-muted-foreground">{p.label}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {inspection.damages.length > 0 && (
        <>
          <h3 className="mb-2 font-bold text-foreground">Danni ({inspection.damages.length})</h3>
          <div className="mb-4 flex flex-col gap-2">
            {inspection.damages.map(dmg => (
              <div key={dmg.id} className="section-card flex gap-3">
                <img src={dmg.photo} alt="Danno" className="h-16 w-16 rounded-lg object-cover" />
                <p className="text-sm text-foreground">{dmg.note || 'Nessuna nota'}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {inspection.signature && (
        <>
          <h3 className="mb-2 font-bold text-foreground">Firma</h3>
          <div className="section-card mb-4">
            <img src={inspection.signature} alt="Firma" className="h-24 object-contain" />
          </div>
        </>
      )}

      {/* PDF buttons */}
      {generating ? (
        <div className="flex items-center justify-center gap-2 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-foreground">Generazione...</span>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button onClick={() => handlePdf('compressed')} className="btn-success">
            <FileDown className="h-5 w-5" /> PDF Compresso
          </button>
          <button onClick={() => handlePdf('original')} className="btn-primary">
            <Shield className="h-5 w-5" /> PDF Qualità Originale
          </button>
        </div>
      )}

      <button onClick={handleDelete} className="btn-destructive mt-6">
        <Trash2 className="h-5 w-5" /> Elimina ispezione
      </button>
    </div>
  );
}
