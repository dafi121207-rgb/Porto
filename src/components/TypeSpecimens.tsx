import { motion } from 'framer-motion';
import { TypeSpecimen } from '../types';
import { Download, Move } from 'lucide-react';

interface TypeSpecimensProps {
  specimens: TypeSpecimen[];
}

export default function TypeSpecimens({ specimens }: TypeSpecimensProps) {
  if (specimens.length === 0) {
    return (
      <section id="specimens" className="min-h-screen bg-ink text-paper py-32 px-6 md:px-16">
        <div className="max-w-[1400px] mx-auto">
          <div className="section-label text-mono-400 mb-4">Type Specimens</div>
          <p className="text-mono-400 text-lg">No specimens yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="specimens" className="relative bg-ink text-paper py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="w-full h-full" style={{
          background: `repeating-linear-gradient(90deg, transparent, transparent 60px, rgba(255,255,255,0.5) 60px, rgba(255,255,255,0.5) 61px)`
        }} />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label text-mono-400 mb-4">Type Specimens</div>
          <h2 className="heading-xl mb-16">Letterforms &<br />Typography Studies</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {specimens.map((specimen, idx) => (
            <motion.div
              key={specimen.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="group relative"
            >
              <div className="draggable-specimen relative bg-white/5 border border-white/10 rounded-sm p-6 md:p-10 hover:border-white/20 transition-colors cursor-grab active:cursor-grabbing">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-xl md:text-2xl font-bold tracking-tight">{specimen.name}</h3>
                    <p className="text-sm text-mono-400 mt-2 max-w-md">{specimen.description}</p>
                  </div>
                  <Move size={16} className="text-mono-400 mt-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Preview area */}
                <div className="aspect-[4/3] bg-white/5 rounded-sm flex items-center justify-center overflow-hidden">
                  {specimen.imageUrl ? (
                    <img src={specimen.imageUrl} alt={specimen.name} className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center p-6">
                      <span className="text-6xl md:text-8xl font-black opacity-10 tracking-tighter block leading-none">
                        Aa
                      </span>
                      <span className="text-xs text-mono-400 mt-4 block">Drag to reposition</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-6">
                  {specimen.pdfUrl && (
                    <a
                      href={specimen.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-accent hover:text-accent-light transition-colors"
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </a>
                  )}
                </div>

                {/* Corner decoration */}
                <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-white/10" />
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-white/10" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
