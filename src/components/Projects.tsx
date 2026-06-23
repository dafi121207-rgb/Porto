import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../types';

interface ProjectsProps {
  projects: Project[];
}

export default function Projects({ projects }: ProjectsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const spreadRefs = useRef<(HTMLDivElement | null)[]>([]);

  const colorPalette = projects.length > 0
    ? projects.map(p => p.color)
    : ['#d9381e', '#1a1a2e', '#16213e', '#0f3460', '#533483'];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = spreadRefs.current.findIndex(ref => ref === entry.target);
            if (idx >= 0) setActiveIndex(idx);
          }
        });
      },
      { threshold: 0.5 }
    );

    spreadRefs.current.forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [projects]);

  if (projects.length === 0) {
    return (
      <section id="work" className="min-h-screen bg-paper py-32 px-6 md:px-16">
        <div className="max-w-[1400px] mx-auto">
          <div className="section-label mb-4">Selected Projects</div>
          <p className="text-mono-600 text-lg">No projects yet. Add some from the dashboard.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="work" ref={sectionRef} className="bg-paper relative">
      <div className="sticky top-0 left-0 w-full py-6 px-6 md:px-16 z-10 bg-paper/80 backdrop-blur-sm border-b border-mono-100">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <span className="section-label">Selected Projects</span>
          <span className="text-xs text-mono-400 font-mono">
            {String(activeIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Color Palette Film Strip */}
      <div className="color-film-strip w-full h-2 sticky top-[68px] z-10">
        {colorPalette.map((color, i) => (
          <div
            key={i}
            className="color-swatch flex-1 min-w-[40px] h-2"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      {projects.map((project, idx) => (
        <div
          key={project.id}
          ref={el => { spreadRefs.current[idx] = el; }}
          className="project-spread"
        >
          <div className="max-w-[1400px] mx-auto px-6 md:px-16 py-20 md:py-32">
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
                {/* Left: Image spread */}
                <div className="lg:col-span-7 relative">
                  <div
                    className="aspect-spread w-full rounded-sm overflow-hidden relative"
                    style={{ backgroundColor: project.color + '15' }}
                  >
                    {project.images && project.images.length > 0 ? (
                      <img
                        src={project.images[0]}
                        alt={project.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ color: project.color }}>
                        <span className="text-6xl font-black opacity-20">{project.title.charAt(0)}</span>
                      </div>
                    )}
                    {project.images && project.images.length > 1 && (
                      <div className="absolute -bottom-4 -right-4 w-3/5 aspect-spread shadow-2xl overflow-hidden rounded-sm">
                        <img
                          src={project.images[1]}
                          alt={`${project.title} detail`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Editorial copy */}
                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="flex items-center gap-4 mb-6">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="section-label">{project.category}</span>
                    {project.year && (
                      <span className="text-xs text-mono-400 font-mono">{project.year}</span>
                    )}
                  </div>

                  <h2 className="heading-xl mb-6">{project.title}</h2>

                  <p className="editorial-body text-mono-600 mb-8">
                    {project.description}
                  </p>

                  {project.role && (
                    <div className="flex items-center gap-3 mb-8">
                      <span className="section-label">Role</span>
                      <span className="text-sm text-mono-600">{project.role}</span>
                    </div>
                  )}

                  <button
                    className="group inline-flex items-center gap-3 text-sm tracking-widest uppercase font-medium hover:opacity-70 transition-all"
                    style={{ color: project.color }}
                  >
                    <span>View Case Study</span>
                    <ArrowUpRight size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Divider */}
          {idx < projects.length - 1 && (
            <div className="max-w-[1400px] mx-auto px-6 md:px-16">
              <div className="h-px bg-mono-100" />
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
