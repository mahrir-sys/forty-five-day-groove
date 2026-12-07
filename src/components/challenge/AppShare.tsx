import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, QrCode, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/hooks/use-language';

// Dela alltid den publicerade appen, inte förhandsvisningen eller privata kompislänkar.
const APP_URL = 'https://forty-five-day-groove.lovable.app';
const copy = {
  sv: { title: 'Dela appen', show: 'Visa QR-kod', hide: 'Dölj QR-kod', scan: 'Skanna med mobilkameran för att öppna 45 days.', privacy: 'Bara appens länk delas — inga utmaningar, framsteg eller reflektioner.', share: 'Dela länk', copy: 'Kopiera länk', copied: 'Länken är kopierad!', error: 'Kunde inte kopiera. Kopiera länken nedan manuellt.', qr: 'QR-kod för att öppna 45 days' },
  en: { title: 'Share the app', show: 'Show QR code', hide: 'Hide QR code', scan: 'Scan with your phone camera to open 45 days.', privacy: 'Only the app link is shared — no challenges, progress or reflections.', share: 'Share link', copy: 'Copy link', copied: 'Link copied!', error: 'Could not copy. Copy the link below manually.', qr: 'QR code to open 45 days' },
  fr: { title: 'Partager l’app', show: 'Afficher le QR code', hide: 'Masquer le QR code', scan: 'Scannez avec l’appareil photo de votre téléphone pour ouvrir 45 days.', privacy: 'Seul le lien de l’app est partagé — aucun défi, progrès ou réflexion.', share: 'Partager le lien', copy: 'Copier le lien', copied: 'Lien copié !', error: 'Impossible de copier. Copiez le lien ci-dessous manuellement.', qr: 'QR code pour ouvrir 45 days' },
} as const;

export function AppShare() {
  const { language } = useLanguage();
  const c = copy[language];
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'copied' | 'error' | null>(null);
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(APP_URL); setStatus('copied'); }
    catch { setStatus('error'); }
  };
  const share = async () => {
    setStatus(null);
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: '45 days', url: APP_URL }); return; }
      catch (error) { if (error instanceof Error && error.name === 'AbortError') return; }
    }
    // På datorer utan delningsmeny kopieras samma publika länk istället.
    await copyLink();
  };
  return (
    <section className="mt-6 space-y-3 border-t pt-5" aria-labelledby="app-share-title">
      <h3 id="app-share-title" className="font-semibold">{c.title}</h3>
      <p className="text-sm text-muted-foreground">{c.privacy}</p>
      <Button variant="outline" className="w-full rounded-xl" aria-expanded={open} aria-controls="app-qr" onClick={() => setOpen(!open)}><QrCode />{open ? c.hide : c.show}</Button>
      {open && <div id="app-qr" className="space-y-3 rounded-2xl border bg-background p-4 text-center">
        {/* Svart på vitt med fyra modulers fri kant gör koden skanningsbar i båda temana. */}
        <QRCodeSVG value={APP_URL} size={240} level="M" marginSize={4} bgColor="#ffffff" fgColor="#000000" role="img" aria-label={c.qr} className="mx-auto h-auto max-w-full rounded-xl" />
        <p className="text-sm text-muted-foreground">{c.scan}</p>
      </div>}
      <p className="break-all text-xs text-muted-foreground select-all">{APP_URL}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button variant="secondary" onClick={share}><Share2 />{c.share}</Button>
        <Button variant="outline" onClick={copyLink}><Copy />{c.copy}</Button>
      </div>
      {status && <p role="status" className="text-sm text-muted-foreground">{c[status]}</p>}
    </section>
  );
}
