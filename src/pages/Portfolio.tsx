import { useEffect, useState } from 'react';
import { api } from '../api';
import { Profile, Project, Talk, TypeSpecimen } from '../types';
import Navbar from '../components/Navbar';
import CursorTrail from '../components/CursorTrail';
import Hero from '../components/Hero';
import Projects from '../components/Projects';
import TypeSpecimens from '../components/TypeSpecimens';
import Talks from '../components/Talks';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

export default function Portfolio() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [talks, setTalks] = useState<Talk[]>([]);
  const [specimens, setSpecimens] = useState<TypeSpecimen[]>([]);

  useEffect(() => {
    api.getProfile().then(setProfile).catch(() => {});
    api.getProjects().then(setProjects).catch(() => {});
    api.getTalks().then(setTalks).catch(() => {});
    api.getSpecimens().then(setSpecimens).catch(() => {});
  }, []);

  const handleNavClick = (section: string) => {
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <CursorTrail />
      <Navbar onNavClick={handleNavClick} />
      <Hero
        name={profile?.name || 'Designer'}
        title={profile?.title || ''}
        avatar={profile?.avatar}
      />
      <Projects projects={projects} />
      <TypeSpecimens specimens={specimens} />
      <Talks talks={talks} />
      <Contact profile={profile || {} as Profile} />
      <Footer />
    </>
  );
}
