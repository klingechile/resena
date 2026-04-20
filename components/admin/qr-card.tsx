'use client';

import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function QrCard({ token }: { token: string }) {
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/m/${token}`;

  const downloadPng = () => {
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `menu-${token}.png`;
    link.click();
  };

  const downloadSvg = () => {
    const svg = document.getElementById('qr-svg');
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `menu-${token}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-semibold">QR de menú público</h2>
      <p className="text-sm text-slate-600 break-all">{url}</p>
      <div className="flex gap-6">
        <QRCodeCanvas id="qr-canvas" value={url} size={180} />
        <QRCodeSVG id="qr-svg" value={url} size={180} />
      </div>
      <div className="flex gap-2">
        <Button onClick={downloadPng}>Descargar PNG</Button>
        <Button variant="outline" onClick={downloadSvg}>Descargar SVG</Button>
      </div>
    </Card>
  );
}
