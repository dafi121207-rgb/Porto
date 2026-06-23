import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onNavClick: (section: string) => void;
}

const links = [
  { id: 'work', label: 'Projects' },
  { id: 'specimens', label: 'Type Specimens' },
  { id: 'talks', label: 'Talks' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ onNavClick }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 mix-blend-difference">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-5 flex items-center justify-between">
        <button
          onClick={() => onNavClick('hero')}
          className="text-white text-sm font-medium tracking-widest uppercase hover:opacity-70 transition-opacity"
        >
          Portfolio
        </button>

        <div className="hidden md:flex items-center gap-10">
          {links.map(l => (
            <button
              key={l.id}
              onClick={() => onNavClick(l.id)}
              className="text-white text-xs tracking-[0.2em] uppercase hover:opacity-70 transition-opacity"
            >
              {l.label}
            </button>
          ))}
        </div>

        <button
          className="md:hidden text-white"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-black/95 backdrop-blur-sm">
          <div className="px-6 py-6 flex flex-col gap-6">
            {links.map(l => (
              <button
                key={l.id}
                onClick={() => { onNavClick(l.id); setOpen(false); }}
                className="text-white text-sm tracking-[0.2em] uppercase text-left"
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
