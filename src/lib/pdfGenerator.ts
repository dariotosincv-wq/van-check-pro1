import jsPDF from 'jspdf';
import { Inspection } from '@/types/inspection';
import { compressImage } from './imageUtils';

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

function generateReportId(inspection: Inspection): string {
  const d = new Date(inspection.createdAt);
  const dateStr = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const timeStr = `${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`;
  return `CVP-${dateStr}-${timeStr}`;
}

const COLORS = {
  primary: [30, 41, 59] as [number, number, number],
  secondary: [100, 116, 139] as [number, number, number],
  accent: [37, 99, 235] as [number, number, number],
  border: [203, 213, 225] as [number, number, number],
  bgLight: [248, 250, 252] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  dark: [15, 23, 42] as [number, number, number],
};

function drawLine(pdf: jsPDF, x1: number, y1: number, x2: number, y2: number, color = COLORS.border, width = 0.3) {
  pdf.setDrawColor(...color);
  pdf.setLineWidth(width);
  pdf.line(x1, y1, x2, y2);
}

function drawSectionTitle(pdf: jsPDF, title: string, x: number, y: number, contentW: number): number {
  // Accent bar
  pdf.setFillColor(...COLORS.accent);
  pdf.rect(x, y, 4, 8, 'F');

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...COLORS.primary);
  pdf.text(title.toUpperCase(), x + 8, y + 6);

  drawLine(pdf, x, y + 10, x + contentW, y + 10, COLORS.border, 0.5);
  return y + 16;
}

function checkPageBreak(pdf: jsPDF, y: number, needed: number, margin: number): number {
  if (y + needed > 278) {
    pdf.addPage();
    return margin;
  }
  return y;
}

function getImageDimensions(dataUrl: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve({ w: 4, h: 3 }); // fallback 4:3
    img.src = dataUrl;
  });
}

function fitImage(naturalW: number, naturalH: number, maxW: number, maxH: number): { w: number; h: number } {
  const ratio = naturalW / naturalH;
  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }
  return { w, h };
}

function addFooter(pdf: jsPDF, pageW: number, margin: number, contentW: number) {
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    drawLine(pdf, margin, 284, margin + contentW, 284, COLORS.border, 0.3);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.secondary);
    pdf.text('CheckVan Pro — Vehicle Inspection Report', margin, 289);
    pdf.text(`Pagina ${i} di ${totalPages}`, pageW - margin, 289, { align: 'right' });
  }
}

function drawInfoField(pdf: jsPDF, label: string, value: string, x: number, y: number) {
  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...COLORS.secondary);
  pdf.text(label.toUpperCase(), x, y);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...COLORS.primary);
  pdf.text(value, x, y + 5);
}

function drawPhotoMetaBlock(
  pdf: jsPDF,
  fields: { label: string; value: string }[],
  x: number,
  y: number,
  width: number
): number {
  const rowH = 5;
  const blockPadding = 3;
  const blockH = fields.length * rowH + blockPadding * 2;

  pdf.setFillColor(...COLORS.bgLight);
  pdf.roundedRect(x, y, width, blockH, 1.5, 1.5, 'F');
  pdf.setDrawColor(...COLORS.border);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(x, y, width, blockH, 1.5, 1.5, 'S');

  let ty = y + blockPadding + 3;
  for (const field of fields) {
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.secondary);
    pdf.text(field.label.toUpperCase(), x + 4, ty);
    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...COLORS.primary);
    pdf.text(field.value, x + 35, ty);
    ty += rowH;
  }

  return y + blockH + 4;
}

export async function generatePdf(inspection: Inspection, quality: 'compressed' | 'original') {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageW = 210;
  const margin = 18;
  const contentW = pageW - margin * 2;
  const isCompressed = quality === 'compressed';
  const reportId = generateReportId(inspection);
  const typeLabel = inspection.type === 'pickup' ? 'PRESA MEZZO' : 'RICONSEGNA MEZZO';

  // Full metadata for blocks under photos in PDF
  const metaFields = [
    { label: 'Data e Ora', value: `${formatDate(inspection.createdAt)} — ${formatTime(inspection.createdAt)}` },
    { label: 'Driver', value: inspection.driverName },
    { label: 'Mezzo', value: inspection.vehicleName },
    { label: 'Targa', value: inspection.plate },
    ...(inspection.gpsCoords ? [{ label: 'GPS', value: `${inspection.gpsCoords.lat.toFixed(5)}, ${inspection.gpsCoords.lng.toFixed(5)}` }] : []),
    { label: 'Report ID', value: reportId },
  ];

  // ═══════════════════════════════════════════
  // PAGE 1: SUMMARY
  // ═══════════════════════════════════════════

  // ─── HEADER BAR ───
  pdf.setFillColor(...COLORS.dark);
  pdf.rect(0, 0, pageW, 36, 'F');

  // Accent stripe at bottom of header
  pdf.setFillColor(...COLORS.accent);
  pdf.rect(0, 36, pageW, 1.5, 'F');

  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...COLORS.white);
  pdf.text('CHECKVAN PRO', margin, 15);

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(180, 200, 220);
  pdf.text('VEHICLE INSPECTION REPORT', margin, 23);

  pdf.setFontSize(9);
  pdf.setTextColor(140, 160, 180);
  pdf.text(typeLabel, margin, 30);

  // Report ID on the right
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(...COLORS.white);
  pdf.text(reportId, pageW - margin, 15, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(180, 200, 220);
  pdf.text(`${formatDate(inspection.createdAt)}  •  ${formatTime(inspection.createdAt)}`, pageW - margin, 23, { align: 'right' });

  // ─── VEHICLE & DRIVER INFO ───
  let y = 48;
  y = drawSectionTitle(pdf, 'Informazioni Ispezione', margin, y, contentW);

  // Info grid - 2 columns, 3 rows
  const col1X = margin + 4;
  const col2X = margin + contentW / 2 + 4;
  const fieldH = 14;

  // Row background
  pdf.setFillColor(...COLORS.bgLight);
  pdf.roundedRect(margin, y, contentW, fieldH * 3 + 6, 2, 2, 'F');
  pdf.setDrawColor(...COLORS.border);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(margin, y, contentW, fieldH * 3 + 6, 2, 2, 'S');

  // Vertical divider
  drawLine(pdf, margin + contentW / 2, y + 3, margin + contentW / 2, y + fieldH * 3 + 3, COLORS.border);

  const infoY = y + 6;
  drawInfoField(pdf, 'Mezzo', inspection.vehicleName, col1X, infoY);
  drawInfoField(pdf, 'Targa', inspection.plate, col2X, infoY);

  drawInfoField(pdf, 'Driver', inspection.driverName, col1X, infoY + fieldH);
  drawInfoField(pdf, 'Data e Ora', `${formatDate(inspection.createdAt)} — ${formatTime(inspection.createdAt)}`, col2X, infoY + fieldH);

  if (inspection.gpsCoords) {
    drawInfoField(pdf, 'Coordinate GPS', `${inspection.gpsCoords.lat.toFixed(5)}, ${inspection.gpsCoords.lng.toFixed(5)}`, col1X, infoY + fieldH * 2);
  }
  drawInfoField(pdf, 'Report ID', reportId, col2X, infoY + fieldH * 2);

  y += fieldH * 3 + 14;

  // ─── NOTES ───
  if (inspection.initialNotes) {
    y = checkPageBreak(pdf, y, 28, margin);
    y = drawSectionTitle(pdf, 'Note', margin, y, contentW);

    pdf.setFillColor(...COLORS.bgLight);
    pdf.roundedRect(margin, y, contentW, 18, 2, 2, 'F');
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.primary);
    pdf.text(inspection.initialNotes, margin + 5, y + 7, { maxWidth: contentW - 10 });
    y += 24;
  }

  // ─── SUMMARY STATS ───
  y = checkPageBreak(pdf, y, 30, margin);
  y = drawSectionTitle(pdf, 'Riepilogo', margin, y, contentW);

  const mainPhotoCount = inspection.photos.filter(p => p.photo).length;
  const optPhotoCount = (inspection.optionalPhotos || []).filter(p => p.photo).length;
  const damageCount = inspection.damages.length;

  const statBoxW = (contentW - 8) / 3;
  const stats = [
    { label: 'FOTO PRINCIPALI', value: `${mainPhotoCount}` },
    { label: 'FOTO ANGOLATE', value: `${optPhotoCount}` },
    { label: 'DANNI REGISTRATI', value: `${damageCount}` },
  ];

  stats.forEach((stat, i) => {
    const sx = margin + i * (statBoxW + 4);
    pdf.setFillColor(...COLORS.bgLight);
    pdf.setDrawColor(...COLORS.border);
    pdf.roundedRect(sx, y, statBoxW, 20, 2, 2, 'FD');

    pdf.setFontSize(18);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...COLORS.accent);
    pdf.text(stat.value, sx + statBoxW / 2, y + 10, { align: 'center' });

    pdf.setFontSize(6.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.secondary);
    pdf.text(stat.label, sx + statBoxW / 2, y + 16, { align: 'center' });
  });

  y += 28;

  // ─── SIGNATURE (on summary page) ───
  if (inspection.signature) {
    y = checkPageBreak(pdf, y, 65, margin);
    y = drawSectionTitle(pdf, 'Firma del Driver', margin, y, contentW);

    // Large signature box
    const sigBoxW = 120;
    const sigBoxH = 50;
    pdf.setFillColor(...COLORS.bgLight);
    pdf.setDrawColor(...COLORS.border);
    pdf.setLineWidth(0.4);
    pdf.roundedRect(margin, y, sigBoxW, sigBoxH, 3, 3, 'FD');

    try {
      pdf.addImage(inspection.signature, 'PNG', margin + 8, y + 4, sigBoxW - 16, sigBoxH - 12);
    } catch { /* skip */ }

    // Name and date on the right
    const sigTextX = margin + sigBoxW + 8;

    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.secondary);
    pdf.text('NOME DRIVER', sigTextX, y + 10);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...COLORS.primary);
    pdf.text(inspection.driverName, sigTextX, y + 17);

    pdf.setFontSize(7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(...COLORS.secondary);
    pdf.text('DATA E ORA', sigTextX, y + 28);
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(...COLORS.primary);
    pdf.text(formatDate(inspection.createdAt), sigTextX, y + 35);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(formatTime(inspection.createdAt), sigTextX, y + 42);

    y += sigBoxH + 8;
  }

  // ─── LEGAL TEXT (bottom of summary) ───
  y += 4;
  y = checkPageBreak(pdf, y, 30, margin);
  drawLine(pdf, margin, y, margin + contentW, y, COLORS.border, 0.5);
  y += 6;

  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(...COLORS.secondary);

  const legalText =
    'Il presente report è stato generato automaticamente da CheckVan Pro in tempo reale al momento dell\'ispezione. ' +
    'Le fotografie, i metadati (data, ora, coordinate GPS) e la firma del driver sono acquisiti contestualmente e non modificabili successivamente. ' +
    'Questo documento può essere utilizzato come prova documentale dello stato del veicolo al momento della presa o riconsegna. ' +
    `Report ID: ${reportId} — Generato il ${formatDate(inspection.createdAt)} alle ${formatTime(inspection.createdAt)}.`;

  pdf.text(legalText, margin, y, { maxWidth: contentW });

  // ═══════════════════════════════════════════
  // VEHICLE PHOTOS (2-column grid, continuous flow)
  // ═══════════════════════════════════════════
  y += 6;
  y = checkPageBreak(pdf, y, 40, margin);
  y = drawSectionTitle(pdf, 'Foto Ispezione Veicolo', margin, y, contentW);

  const colGap = 6;
  const colW = (contentW - colGap) / 2;
  const maxPhotoH = 55; // ~55mm max height, preserves aspect ratio
  const metaBlockH = metaFields.length * 5 + 10;

  // Collect photos with data
  const mainPhotos: { label: string; data: string; index: number }[] = [];
  for (let i = 0; i < inspection.photos.length; i++) {
    const slot = inspection.photos[i];
    if (!slot.photo) continue;
    let photoData = slot.photo;
    if (isCompressed) {
      photoData = await compressImage(photoData, 0.5, 800);
    }
    mainPhotos.push({ label: slot.label, data: photoData, index: i });
  }

  // Render in pairs (2 per row)
  for (let p = 0; p < mainPhotos.length; p += 2) {
    const rowPhotos = mainPhotos.slice(p, p + 2);

    // Calculate fitted dimensions for both photos in this row
    const fitted: { w: number; h: number }[] = [];
    for (const photo of rowPhotos) {
      const dims = await getImageDimensions(photo.data);
      fitted.push(fitImage(dims.w, dims.h, colW, maxPhotoH));
    }
    const rowPhotoH = Math.max(...fitted.map(f => f.h));
    const neededH = 8 + rowPhotoH + 3 + metaBlockH + 8;
    y = checkPageBreak(pdf, y, neededH, margin);

    for (let c = 0; c < rowPhotos.length; c++) {
      const photo = rowPhotos[c];
      const fit = fitted[c];
      const x = margin + c * (colW + colGap);

      // Label
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...COLORS.primary);
      pdf.text(`${photo.index + 1}. ${photo.label}`, x, y + 4);

      // Photo — centered in column, aspect-ratio preserved
      const imgX = x + (colW - fit.w) / 2;
      const imgY = y + 6;

      pdf.setFillColor(...COLORS.bgLight);
      pdf.rect(x, imgY, colW, rowPhotoH, 'F');
      pdf.setDrawColor(...COLORS.border);
      pdf.setLineWidth(0.3);
      pdf.rect(x, imgY, colW, rowPhotoH, 'S');

      try {
        pdf.addImage(photo.data, 'JPEG', imgX, imgY + (rowPhotoH - fit.h) / 2, fit.w, fit.h);
      } catch { /* skip */ }
    }

    const metaY = y + 6 + rowPhotoH + 2;
    for (let c = 0; c < rowPhotos.length; c++) {
      const x = margin + c * (colW + colGap);
      drawPhotoMetaBlock(pdf, metaFields, x, metaY, colW);
    }

    y = metaY + metaBlockH + 6;
  }

  // ─── OPTIONAL ANGLED PHOTOS (2 per row) ───
  const optionalWithPhotos = (inspection.optionalPhotos || []).filter(p => p.photo);
  if (optionalWithPhotos.length > 0) {
    y += 4;
    y = checkPageBreak(pdf, y, 30, margin);
    y = drawSectionTitle(pdf, 'Foto Angolate (45°)', margin, y, contentW);

    const optPhotos: { label: string; data: string }[] = [];
    for (const slot of optionalWithPhotos) {
      let photoData = slot.photo!;
      if (isCompressed) {
        photoData = await compressImage(photoData, 0.5, 800);
      }
      optPhotos.push({ label: slot.label, data: photoData });
    }

    for (let p = 0; p < optPhotos.length; p += 2) {
      const rowPhotos = optPhotos.slice(p, p + 2);
      const fitted: { w: number; h: number }[] = [];
      for (const photo of rowPhotos) {
        const dims = await getImageDimensions(photo.data);
        fitted.push(fitImage(dims.w, dims.h, colW, 50));
      }
      const rowH = Math.max(...fitted.map(f => f.h));
      y = checkPageBreak(pdf, y, rowH + 12, margin);

      for (let c = 0; c < rowPhotos.length; c++) {
        const photo = rowPhotos[c];
        const fit = fitted[c];
        const x = margin + c * (colW + colGap);

        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(...COLORS.primary);
        pdf.text(photo.label, x, y + 3);

        const imgX = x + (colW - fit.w) / 2;
        const imgY = y + 5;

        pdf.setFillColor(...COLORS.bgLight);
        pdf.rect(x, imgY, colW, rowH, 'F');
        pdf.setDrawColor(...COLORS.border);
        pdf.setLineWidth(0.3);
        pdf.rect(x, imgY, colW, rowH, 'S');

        try {
          pdf.addImage(photo.data, 'JPEG', imgX, imgY + (rowH - fit.h) / 2, fit.w, fit.h);
        } catch { /* skip */ }
      }
      y += rowH + 10;
    }
  }

  // ═══════════════════════════════════════════
  // DAMAGES SECTION
  // ═══════════════════════════════════════════
  if (inspection.damages.length > 0) {
    y += 6;
    y = checkPageBreak(pdf, y, 40, margin);
    y = drawSectionTitle(pdf, 'Danni Documentati', margin, y, contentW);

    for (let di = 0; di < inspection.damages.length; di++) {
      const dmg = inspection.damages[di];
      const dmgMaxW = contentW * 0.5;
      const dmgMaxH = 60;

      let photo = dmg.photo;
      if (isCompressed) photo = await compressImage(photo, 0.5, 800);

      const dims = await getImageDimensions(photo);
      const fit = fitImage(dims.w, dims.h, dmgMaxW, dmgMaxH);

      y = checkPageBreak(pdf, y, fit.h + 20, margin);

      // Damage number badge
      pdf.setFillColor(...COLORS.accent);
      pdf.circle(margin + 4, y + 4, 4, 'F');
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...COLORS.white);
      pdf.text(`${di + 1}`, margin + 4, y + 5, { align: 'center' });

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(...COLORS.primary);
      pdf.text(`Danno #${di + 1}`, margin + 12, y + 5.5);

      y += 12;

      // Photo container with aspect-ratio-preserved image
      pdf.setFillColor(...COLORS.bgLight);
      pdf.rect(margin, y, dmgMaxW, fit.h, 'F');
      pdf.setDrawColor(...COLORS.border);
      pdf.setLineWidth(0.4);
      pdf.rect(margin, y, dmgMaxW, fit.h, 'S');

      const imgX = margin + (dmgMaxW - fit.w) / 2;
      try {
        pdf.addImage(photo, 'JPEG', imgX, y, fit.w, fit.h);
      } catch { /* skip */ }

      // Description on the right
      const textX = margin + dmgMaxW + 8;
      const textW = contentW - dmgMaxW - 8;

      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...COLORS.secondary);
      pdf.text('DESCRIZIONE', textX, y + 6);

      if (dmg.note) {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(...COLORS.primary);
        pdf.text(dmg.note, textX, y + 13, { maxWidth: textW });
      } else {
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'italic');
        pdf.setTextColor(...COLORS.secondary);
        pdf.text('Nessuna nota', textX, y + 13);
      }

      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(...COLORS.secondary);
      pdf.text(`Registrato: ${formatDate(inspection.createdAt)} ${formatTime(inspection.createdAt)}`, textX, y + fit.h - 4);

      y += fit.h + 14;
    }
  }

  // ─── FOOTERS ───
  addFooter(pdf, pageW, margin, contentW);

  // Save
  const filename = `CheckVan_${inspection.vehicleName}_${inspection.plate}_${formatDate(inspection.createdAt).replace(/\//g, '-')}_${quality}.pdf`;
  pdf.save(filename);
}
