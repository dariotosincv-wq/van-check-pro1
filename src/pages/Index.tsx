import { useNavigate } from 'react-router-dom';
import { ClipboardPlus, Archive, Truck } from 'lucide-react';

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="page-container flex min-h-screen flex-col items-center justify-center max-w-lg mx-auto">
      {/* Logo area */}
      <div className="mb-10 flex flex-col items-center gap-3 animate-fade-in">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary shadow-lg">
          <Truck className="h-10 w-10 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-foreground">CheckVan Pro</h1>
        <p className="text-sm text-muted-foreground">v2 — Ispezione veicoli</p>
      </div>

      <div className="flex w-full flex-col gap-5 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <button
          onClick={() => navigate('/new')}
          className="btn-primary flex-col gap-2 py-8"
        >
          <ClipboardPlus className="h-10 w-10" />
          <span className="text-xl">Nuova Ispezione</span>
        </button>

        <button
          onClick={() => navigate('/archive')}
          className="btn-action border-2 border-border bg-card text-foreground flex-col gap-2 py-8"
        >
          <Archive className="h-10 w-10" />
          <span className="text-xl">Archivio Ispezioni</span>
        </button>
      </div>
    </div>
  );
}
