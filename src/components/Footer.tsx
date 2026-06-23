export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-paper/60 border-t border-white/5 py-8 px-6 md:px-16">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-xs tracking-widest uppercase font-mono">
            &copy; {year} Portfolio
          </span>
          <span className="text-mono-600 text-xs">&mdash;</span>
          <span className="text-xs text-mono-400">
            Brand & Graphic Design
          </span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="text-xs hover:text-paper transition-colors">Instagram</a>
          <a href="#" className="text-xs hover:text-paper transition-colors">Dribbble</a>
          <a href="#" className="text-xs hover:text-paper transition-colors">Behance</a>
        </div>
      </div>
    </footer>
  );
}
