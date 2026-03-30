import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Inspection, PHOTO_SLOTS, OPTIONAL_ANGLE_SLOTS, PhotoSlot, DamageEntry, InspectionType } from '@/types/inspection';
import { saveInspection } from '@/lib/inspectionStore';
import { getGpsPosition } from '@/lib/imageUtils';
import { ArrowLeft } from 'lucide-react';
import StepTypeSelection from '@/components/inspection/StepTypeSelection';
import StepVehicleData from '@/components/inspection/StepVehicleData';
import StepPhotos from '@/components/inspection/StepPhotos';
import StepDamages from '@/components/inspection/StepDamages';
import StepSignature from '@/components/inspection/StepSignature';
import StepPdfGeneration from '@/components/inspection/StepPdfGeneration';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const STEPS = ['type', 'data', 'photos', 'damages', 'signature', 'pdf'] as const;
type Step = typeof STEPS[number];

export default function NewInspection() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('type');
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [inspectionType, setInspectionType] = useState<InspectionType>('pickup');
  const [vehicleName, setVehicleName] = useState('');
  const [plate, setPlate] = useState('');
  const [driverName, setDriverName] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [photos, setPhotos] = useState<PhotoSlot[]>(
    PHOTO_SLOTS.map(s => ({ ...s, photo: null }))
  );
  const [optionalPhotos, setOptionalPhotos] = useState<PhotoSlot[]>(
    OPTIONAL_ANGLE_SLOTS.map(s => ({ ...s, photo: null }))
  );
  const [damages, setDamages] = useState<DamageEntry[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);

  const stepIdx = STEPS.indexOf(step);

  const hasData = vehicleName || plate || driverName || photos.some(p => p.photo) || optionalPhotos.some(p => p.photo) || damages.length > 0 || signature;

  const handleExit = () => {
    if (hasData) {
      setShowExitDialog(true);
    } else {
      navigate('/');
    }
  };

  const handleHeaderBack = () => {
    if (step === 'type') {
      navigate('/');
    } else if (step === 'photos') {
      // Going back to data entry — show confirmation if there's photo/damage data
      if (photos.some(p => p.photo) || optionalPhotos.some(p => p.photo) || damages.length > 0 || signature) {
        setShowExitDialog(true);
      } else {
        goToStep('data');
      }
    } else {
      const prevStep = STEPS[stepIdx - 1];
      goToStep(prevStep);
    }
  };

  const buildInspection = useCallback(async (): Promise<Inspection> => {
    const gps = await getGpsPosition();
    const insp: Inspection = {
      id: Date.now().toString(),
      type: inspectionType,
      vehicleName,
      plate,
      driverName,
      initialNotes,
      photos,
      optionalPhotos: optionalPhotos.filter(p => p.photo),
      damages,
      signature,
      createdAt: new Date().toISOString(),
      gpsCoords: gps,
    };
    saveInspection(insp);
    return insp;
  }, [inspectionType, vehicleName, plate, driverName, initialNotes, photos, optionalPhotos, damages, signature]);

  const goToStep = (s: Step) => {
    window.scrollTo(0, 0);
    setStep(s);
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Vuoi uscire dall'ispezione?</AlertDialogTitle>
            <AlertDialogDescription>
              Se torni alla schermata iniziale perderai tutte le foto e i dati inseriti.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continua ispezione</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              setPhotos(PHOTO_SLOTS.map(s => ({ ...s, photo: null })));
              setOptionalPhotos(OPTIONAL_ANGLE_SLOTS.map(s => ({ ...s, photo: null })));
              setDamages([]);
              setSignature(null);
              goToStep('data');
            }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Esci
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <button onClick={handleHeaderBack} className="rounded-xl bg-card p-2 shadow">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold text-foreground">Nuova Ispezione</h1>
          <div className="mt-1 flex gap-1">
            {STEPS.map((s, i) => (
              <div key={s} className={`h-1.5 flex-1 rounded-full ${i <= stepIdx ? 'bg-primary' : 'bg-secondary'}`} />
            ))}
          </div>
        </div>
      </div>

      {step === 'type' && (
        <StepTypeSelection onSelect={(t) => { setInspectionType(t); goToStep('data'); }} />
      )}

      {step === 'data' && (
        <StepVehicleData
          onSubmit={(d) => {
            setVehicleName(d.vehicleName);
            setPlate(d.plate);
            setDriverName(d.driverName);
            setInitialNotes(d.initialNotes);
            goToStep('photos');
          }}
          onBack={() => goToStep('type')}
        />
      )}

      {step === 'photos' && (
        <StepPhotos
          photos={photos}
          optionalPhotos={optionalPhotos}
          onChange={setPhotos}
          onOptionalChange={setOptionalPhotos}
          onNext={() => goToStep('damages')}
          onBack={() => {
            if (photos.some(p => p.photo) || optionalPhotos.some(p => p.photo) || damages.length > 0 || signature) {
              setShowExitDialog(true);
            } else {
              goToStep('data');
            }
          }}
        />
      )}

      {step === 'damages' && (
        <StepDamages
          damages={damages}
          onChange={setDamages}
          onNext={() => goToStep('signature')}
          onBack={() => goToStep('photos')}
        />
      )}

      {step === 'signature' && (
        <StepSignature
          signature={signature}
          onChange={setSignature}
          onNext={async () => {
            try {
              const insp = await buildInspection();
              setInspection(insp);
              goToStep('pdf');
            } catch (e) {
              console.error('Failed to build inspection', e);
              // Still advance even if GPS or other non-critical parts fail
              const fallbackInsp: Inspection = {
                id: Date.now().toString(),
                type: inspectionType,
                vehicleName,
                plate,
                driverName,
                initialNotes,
                photos,
                optionalPhotos: optionalPhotos.filter(p => p.photo),
                damages,
                signature,
                createdAt: new Date().toISOString(),
                gpsCoords: null,
              };
              saveInspection(fallbackInsp);
              setInspection(fallbackInsp);
              goToStep('pdf');
            }
          }}
          onBack={() => goToStep('damages')}
        />
      )}

      {step === 'pdf' && inspection && (
        <StepPdfGeneration
          inspection={inspection}
          onBack={handleExit}
          onDone={() => navigate('/')}
        />
      )}
    </div>
  );
}
