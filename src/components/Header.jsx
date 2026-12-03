import { useEffect, useRef, useState } from 'react';
import '../css/Header.css';

const sections = [
  ['about', 'About'],
  ['news', 'News'],
  ['research-interests', 'Research'],
  ['publications', 'Publications'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['service', 'Service'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => {
    const hash = window.location.hash.slice(1);
    return sections.some(([id]) => id === hash) ? hash : 'about';
  });
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const pendingTargetRef = useRef(null);

  useEffect(() => {
    let frame;
    let scrollEndTimer;

    const updateActive = () => {
      frame = undefined;
      if (pendingTargetRef.current) return;

      const elements = sections.map(([id]) => document.getElementById(id)).filter(Boolean);
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom || 0;
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      let current = elements[0]?.id;

      for (const element of elements) {
        const scrollMargin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
        const activationLine = Math.max(headerBottom + 24, scrollPadding + scrollMargin + 2);
        if (element.getBoundingClientRect().top <= activationLine) current = element.id;
      }

      // A short final section may never reach the header's activation line.
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) {
        current = elements.at(-1)?.id;
      }
      if (current) setActive(current);
    };

    const scheduleUpdate = () => {
      if (frame === undefined) frame = window.requestAnimationFrame(updateActive);
    };

    const finishScroll = () => {
      pendingTargetRef.current = null;
      scheduleUpdate();
    };

    const handleScroll = () => {
      scheduleUpdate();
      window.clearTimeout(scrollEndTimer);
      scrollEndTimer = window.setTimeout(finishScroll, 140);
    };

    // Keep a clicked destination highlighted during native smooth scrolling.
    // A wheel/touch gesture immediately returns control to the scroll position.
    const resumeScrollTracking = () => {
      pendingTargetRef.current = null;
      scheduleUpdate();
    };

    const handleHashChange = () => {
      const id = window.location.hash.slice(1);
      if (sections.some(([sectionId]) => sectionId === id)) {
        pendingTargetRef.current = id;
        setActive(id);
        handleScroll();
      }
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.documentElement);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('wheel', resumeScrollTracking, { passive: true });
    window.addEventListener('touchstart', resumeScrollTracking, { passive: true });
    scheduleUpdate();

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(scrollEndTimer);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('wheel', resumeScrollTracking);
      window.removeEventListener('touchstart', resumeScrollTracking);
    };
  }, []);

  useEffect(() => {
    const close = event => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1051px)');
    const closeDesktopMenu = event => { if (event.matches) setOpen(false); };
    desktop.addEventListener('change', closeDesktopMenu);
    return () => desktop.removeEventListener('change', closeDesktopMenu);
  }, []);

  const navigate = id => {
    pendingTargetRef.current = id;
    setOpen(false);
    setActive(id);
  };

  return <header className="header-wrapper" ref={headerRef}>
    <div className="header-container">
      <a href="#about" className="header-brand" onClick={() => navigate('about')} aria-label="Junkai Liu home">Junkai Liu</a>
      <button ref={menuButtonRef} className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(current => !current)}>{open ? '✕' : '☰'}</button>
      <nav id="main-nav" className={`header-nav${open ? ' is-open' : ''}`} aria-label="Main navigation">
        {sections.map(([id, label]) => <a href={`#${id}`} key={id} className={active === id ? 'active' : ''}
          aria-current={active === id ? 'location' : undefined} onClick={() => navigate(id)}>{label}</a>)}
      </nav>
    </div>
  </header>;
}
