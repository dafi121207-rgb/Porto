import { useEffect, useRef } from 'react';

export default function CursorTrail() {
  const trailRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement[]>([]);
  const indexRef = useRef(0);

  useEffect(() => {
    const DOTS = 12;
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
    document.body.appendChild(container);

    const dots: HTMLDivElement[] = [];
    for (let i = 0; i < DOTS; i++) {
      const dot = document.createElement('div');
      dot.className = 'risograph-dot';
      dot.style.opacity = `${0.25 - i * 0.018}`;
      dot.style.width = `${6 - i * 0.3}px`;
      dot.style.height = `${6 - i * 0.3}px`;
      container.appendChild(dot);
      dots.push(dot);
    }
    dotsRef.current = dots;

    let mouseX = -100;
    let mouseY = -100;

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    document.addEventListener('mousemove', handleMove);

    let animId: number;
    const animate = () => {
      indexRef.current = (indexRef.current + 1) % dots.length;
      const dot = dots[indexRef.current];
      dot.style.transform = `translate(${mouseX - 3}px, ${mouseY - 3}px)`;
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      document.removeEventListener('mousemove', handleMove);
      container.remove();
    };
  }, []);

  return null;
}
