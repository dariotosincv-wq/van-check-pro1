import { InspectionType } from '@/types/inspection';
import { Truck, RotateCcw } from 'lucide-react';

interface Props {
  onSelect: (type: InspectionType) => void;
}

export default function StepTypeSelection({ onSelect }: Props) {
  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <h2 className="text-center text-xl font-bold text-foreground">
        Seleziona tipo di ispezione
      </h2>

      <button
        onClick={() => onSelect('pickup')}
        className="btn-primary flex-col gap-2 py-8"
      >
        <Truck className="h-10 w-10" />
        <span className="text-xl">Presa mezzo</span>
        <span className="text-sm font-normal opacity-80">Ispezione iniziale</span>
      </button>

      <button
        onClick={() => onSelect('return')}
        className="btn-accent flex-col gap-2 py-8"
      >
        <RotateCcw className="h-10 w-10" />
        <span className="text-xl">Riconsegna mezzo</span>
        <span className="text-sm font-normal opacity-80">Ispezione finale</span>
      </button>
    </div>
  );
}
