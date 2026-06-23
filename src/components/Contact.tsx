import { motion } from 'framer-motion';
import { Profile } from '../types';
import { Mail, MapPin, Globe, PencilLine, Earth } from 'lucide-react';

interface ContactProps {
  profile: Profile;
}

export default function Contact({ profile }: ContactProps) {
  return (
    <section id="contact" className="bg-ink text-paper py-24 md:py-32 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.015]">
        <div className="w-full h-full" style={{
          background: `radial-gradient(circle at 30% 50%, white 0%, transparent 50%), radial-gradient(circle at 70% 50%, white 0%, transparent 50%)`
        }} />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-label text-mono-400 mb-4">Get in Touch</div>
          <h2 className="heading-xl mb-16">
            Let&rsquo;s work<br />together
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <form className="space-y-6">
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Name</label>
                <input
                  type="text"
                  className="w-full bg-transparent border-b border-white/20 py-3 text-lg outline-none focus:border-accent transition-colors placeholder:text-mono-600"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Email</label>
                <input
                  type="email"
                  className="w-full bg-transparent border-b border-white/20 py-3 text-lg outline-none focus:border-accent transition-colors placeholder:text-mono-600"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-xs tracking-[0.15em] uppercase text-mono-400 mb-2">Message</label>
                <textarea
                  rows={4}
                  className="w-full bg-transparent border-b border-white/20 py-3 text-lg outline-none focus:border-accent transition-colors placeholder:text-mono-600 resize-none"
                  placeholder="Tell me about your project..."
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-3 bg-accent text-white px-8 py-4 rounded-sm text-sm tracking-widest uppercase font-medium hover:bg-accent-light transition-colors"
              >
                <span>Send Message</span>
              </button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col justify-between"
          >
            <div className="space-y-8">
              {profile.email && (
                <div className="flex items-center gap-4">
                  <Mail size={18} className="text-mono-400" />
                  <div>
                    <div className="section-label text-mono-400 mb-1">Email</div>
                    <a href={`mailto:${profile.email}`} className="text-lg hover:text-accent transition-colors">
                      {profile.email}
                    </a>
                  </div>
                </div>
              )}

              {profile.location && (
                <div className="flex items-center gap-4">
                  <MapPin size={18} className="text-mono-400" />
                  <div>
                    <div className="section-label text-mono-400 mb-1">Location</div>
                    <p className="text-lg">{profile.location}</p>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <div className="section-label text-mono-400 mb-4">Social</div>
                <div className="flex gap-6">
                  {profile.social?.instagram && (
                    <a href={profile.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                      <Globe size={20} />
                    </a>
                  )}
                  {profile.social?.dribbble && (
                    <a href={profile.social.dribbble} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                      <PencilLine size={20} />
                    </a>
                  )}
                  {profile.social?.linkedin && (
                    <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                      <Earth size={20} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-12 md:mt-0">
              <p className="text-mono-400 text-sm italic font-serif">
                &ldquo;Design is not just what it looks like and feels like. Design is how it works.&rdquo;
              </p>
              <p className="text-xs text-mono-600 mt-2">&mdash; Steve Jobs</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
