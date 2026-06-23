import { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';

interface HeroProps {
  name: string;
  title: string;
  avatar?: string | null;
}

export default function Hero({ name = 'Your Name', title = '', avatar }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chars = containerRef.current?.querySelectorAll('.kinetic-char');
    if (chars) {
      chars.forEach((char, i) => {
        (char as HTMLElement).style.animationDelay = `${i * 0.04}s`;
      });
    }
  }, [name]);

  const letters = name.split('');

  return (
    <section id="hero" className="relative min-h-screen bg-ink text-paper overflow-hidden grain-overlay">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[120%] h-[60%] opacity-[0.03]">
          <div className="w-full h-full" style={{
            background: `repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.3) 40px, rgba(255,255,255,0.3) 41px)`
          }} />
        </div>
      </div>

      <div className="relative z-10 flex flex-col justify-center min-h-screen px-6 md:px-16">
        <div className="max-w-[1400px] mx-auto w-full">
          <div className="flex items-start gap-8 md:gap-16">
            <div className="flex-1">
              <div className="mb-4">
                <span className="section-label text-mono-400">Brand & Graphic Design</span>
              </div>

              <div ref={containerRef} className="overflow-hidden mb-6">
                <h1 className="oversize-title leading-[0.85]">
                  {letters.map((char, i) => (
                    <span key={i} className="kinetic-char" style={{ animationDelay: `${i * 0.04}s` }}>
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  ))}
                </h1>
              </div>

              {title && (
                <p className="text-lg md:text-2xl text-mono-400 max-w-2xl font-light leading-relaxed mt-4">
                  {title}
                </p>
              )}

              <div className="mt-12 flex items-center gap-6">
                <div className="h-px w-12 bg-accent" />
                <span className="text-xs tracking-[0.2em] uppercase text-mono-400">
                  Scroll to explore
                </span>
              </div>
            </div>

            {avatar && (
              <div className="hidden md:block flex-shrink-0 mt-8">
                <div className="w-48 h-48 lg:w-64 lg:h-64 rounded-full overflow-hidden border-2 border-white/10 shadow-2xl">
                  <img
                    src={avatar}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <ArrowDown size={20} className="text-mono-400" />
      </div>
    </section>
  );
}
