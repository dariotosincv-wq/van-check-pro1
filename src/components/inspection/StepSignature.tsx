import { useRef, useEffect, useState } from 'react';
import { Eraser } from 'lucide-react';

interface Props {
  signature: string | null;
  onChange: (sig: string | null) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function StepSignature({ signature, onChange, onNext, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(!!signature);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';

    if (signature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = signature;
    }
  }, []);

  const getPos = (e: React.TouchEvent | React.MouseEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    setDrawing(true);
    setHasDrawn(true);
    const ctx = canvasRef.current!.getContext('2d')!;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.TouchEvent | React.MouseEvent) => {
    if (!drawing) return;
    e.preventDefault();
    const ctx = canvasRef.current!.getContext('2d')!;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const endDraw = () => {
    setDrawing(false);
    const canvas = canvasRef.current!;
    onChange(canvas.toDataURL('image/png'));
  };

  const clear = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    setHasDrawn(false);
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-4 animate-fade-in">
      <h2 className="text-xl font-bold text-foreground">Firma</h2>
      <p className="text-sm text-muted-foreground">Firma con il dito nell'area sottostante</p>

      <div className="section-card relative">
        <canvas
          ref={canvasRef}
          className="h-48 w-full rounded-xl border-2 border-input bg-card touch-none"
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
        />
        <button onClick={clear} className="absolute right-3 top-3 rounded-lg bg-secondary p-2 text-secondary-foreground">
          <Eraser className="h-5 w-5" />
        </button>
      </div>

      <div className="flex gap-3">
        <button onClick={onBack} className="btn-action flex-1 border-2 border-border bg-card text-foreground">
          Indietro
        </button>
        <button
          onClick={onNext}
          disabled={!hasDrawn}
          className={`btn-primary flex-1 ${!hasDrawn ? 'opacity-50' : ''}`}
        >
          Avanti
        </button>
      </div>
    </div>
  );
}
