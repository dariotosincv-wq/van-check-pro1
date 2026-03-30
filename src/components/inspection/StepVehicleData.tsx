import { useState } from 'react';
import { AlertCircle } from 'lucide-react';

interface VehicleData {
  vehicleName: string;
  plate: string;
  driverName: string;
  initialNotes: string;
}

interface Props {
  onSubmit: (data: VehicleData) => void;
  onBack: () => void;
}

export default function StepVehicleData({ onSubmit, onBack }: Props) {
  const [vehicleName, setVehicleName] = useState('');
  const [plate, setPlate] = useState('');
  const [driverName, setDriverName] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    vehicleName: !vehicleName.trim(),
    plate: !plate.trim(),
    driverName: !driverName.trim(),
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSubmit = () => {
    if (hasErrors) {
      setShowErrors(true);
      return;
    }
    onSubmit({ vehicleName: vehicleName.trim(), plate: plate.trim().toUpperCase(), driverName: driverName.trim(), initialNotes: initialNotes.trim() });
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Dati veicolo e driver</h2>

      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-semibold text-foreground">
            Nome mezzo <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            placeholder="es. S56"
            value={vehicleName}
            onChange={(e) => setVehicleName(e.target.value)}
            className={`w-full rounded-xl border-2 bg-card px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${showErrors && errors.vehicleName ? 'border-destructive' : 'border-input'}`}
          />
          {showErrors && errors.vehicleName && (
            <p className="mt-1 flex items-center gap-1 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" /> Campo obbligatorio
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-foreground">
            Targa <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            placeholder="es. AB123CD"
            value={plate}
            onChange={(e) => setPlate(e.target.value)}
            className={`w-full rounded-xl border-2 bg-card px-4 py-3 text-lg uppercase text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${showErrors && errors.plate ? 'border-destructive' : 'border-input'}`}
          />
          {showErrors && errors.plate && (
            <p className="mt-1 flex items-center gap-1 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" /> Campo obbligatorio
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-foreground">
            Nome driver <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            placeholder="Nome e cognome"
            value={driverName}
            onChange={(e) => setDriverName(e.target.value)}
            className={`w-full rounded-xl border-2 bg-card px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${showErrors && errors.driverName ? 'border-destructive' : 'border-input'}`}
          />
          {showErrors && errors.driverName && (
            <p className="mt-1 flex items-center gap-1 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" /> Campo obbligatorio
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-foreground">
            Note iniziali <span className="text-muted-foreground text-xs font-normal">(opzionale)</span>
          </label>
          <textarea
            placeholder="es. mezzo sporco, lavaggio necessario"
            value={initialNotes}
            onChange={(e) => setInitialNotes(e.target.value)}
            rows={3}
            className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-action flex-1 border-2 border-border bg-card text-foreground">
          Indietro
        </button>
        <button onClick={handleSubmit} className="btn-primary flex-1">
          Avanti
        </button>
      </div>
    </div>
  );
}
