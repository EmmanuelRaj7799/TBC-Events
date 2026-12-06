import { type Language } from '../translations';

interface NavbarProps {
  lang: Language;
  scrollPct: number;
}

export function Navbar({ scrollPct }: NavbarProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-black/20 pointer-events-none no-print">
      <div
        className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#C8102E] transition-[width] duration-75"
        style={{ width: `${Math.min(100, Math.max(0, scrollPct * 100))}%` }}
      />
    </div>
  );
}
