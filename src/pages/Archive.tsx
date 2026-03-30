import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadInspections } from '@/lib/inspectionStore';
import { Inspection } from '@/types/inspection';
import { ArrowLeft, Truck, RotateCcw, ChevronRight, Search } from 'lucide-react';

export default function Archive() {
  const navigate = useNavigate();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setInspections(loadInspections());
  }, []);

  const filtered = inspections.filter(i =>
    !filter ||
    i.vehicleName.toLowerCase().includes(filter.toLowerCase()) ||
    i.plate.toLowerCase().includes(filter.toLowerCase()) ||
    i.driverName.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="page-container max-w-lg mx-auto">
      <div className="mb-4 flex items-center gap-3">
        <button onClick={() => navigate('/')} className="rounded-xl bg-card p-2 shadow">
          <ArrowLeft className="h-5 w-5 text-foreground" />
        </button>
        <h1 className="text-lg font-bold text-foreground">Archivio Ispezioni</h1>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Cerca per mezzo, targa o driver..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="w-full rounded-xl border-2 border-input bg-card py-3 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
          <Truck className="h-12 w-12 opacity-30" />
          <p className="text-lg font-medium">Nessuna ispezione trovata</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(i => {
            const d = new Date(i.createdAt);
            return (
              <button
                key={i.id}
                onClick={() => navigate(`/archive/${i.id}`)}
                className="section-card flex items-center gap-3 text-left transition-all active:scale-[0.98]"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${i.type === 'pickup' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent'}`}>
                  {i.type === 'pickup' ? <Truck className="h-6 w-6" /> : <RotateCcw className="h-6 w-6" />}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-foreground">{i.vehicleName} • {i.plate}</p>
                  <p className="text-sm text-muted-foreground">
                    {i.driverName} • {d.toLocaleDateString('it-IT')} {d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
