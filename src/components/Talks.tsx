import { motion } from 'framer-motion';
import { Talk } from '../types';

interface TalksProps {
  talks: Talk[];
}

export default function Talks({ talks }: TalksProps) {
  if (talks.length === 0) {
    return (
      <section id="talks" className="bg-paper py-24 md:py-32 px-6 md:px-16">
        <div className="max-w-[1400px] mx-auto">
          <div className="section-label mb-4">Lectures & Talks</div>
          <p className="text-mono-600 text-lg">No talks yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="talks" className="bg-paper py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 md:px-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label mb-4">Lectures & Talks</div>
          <h2 className="heading-xl mb-16">Conversations<br />& Presentations</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
          {talks.map((talk, idx) => (
            <motion.div
              key={talk.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
            >
              <div className="aspect-video bg-ink rounded-sm overflow-hidden mb-5 relative group cursor-pointer">
                {talk.videoUrl ? (
                  <iframe
                    src={talk.videoUrl}
                    title={talk.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-mono-800">
                    <span className="text-mono-400 text-sm">Video placeholder</span>
                  </div>
                )}
              </div>
              <div className="flex items-start gap-4">
                <span className="text-4xl font-serif italic text-mono-200 leading-none mt-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-lg md:text-xl font-bold mb-1">{talk.title}</h3>
                  <p className="text-sm text-mono-600">{talk.event}</p>
                  {talk.date && (
                    <p className="text-xs text-mono-400 mt-1 font-mono">{talk.date}</p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
