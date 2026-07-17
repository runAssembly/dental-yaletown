import { useState, useEffect, useRef, useCallback } from 'react';

// Image URLs
const HERO_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85';
const SECTION2_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114219_414dfe80-f15c-4e25-bf52-b13721f4bd88.png&w=1280&q=85';
const SECTION3_IMG1 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115253_c19ab167-8dd5-48b4-967d-b9f0d9d6e8fb.png&w=1280&q=85';
const SECTION3_IMG2 = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115237_fc519057-6e87-4abf-999a-9610b8b085b4.png&w=1280&q=85';
const SECTION3_BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114355_752ba9e6-0942-4abb-9047-5d9bb16632e9.png&w=1280&q=85';

// Services data
const services = [
  { title: 'Porcelain\nVeneers', num: '01', active: true },
  { title: 'Teeth\nWhitening', num: '02', active: false },
  { title: 'Invisalign\nClear Aligners', num: '03', active: false },
  { title: 'Dental\nImplants', num: null, active: false },
];

// Custom hooks
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)');
    setIsMobile(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);
  return isMobile;
}

function useImageWidth(img: string) {
  const [width, setWidth] = useState(1280);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setWidth(image.naturalWidth);
    image.src = img;
  }, [img]);
  return width;
}

interface MaskPosition {
  x: number;
  y: number;
  sw: number;
  sh: number;
}

function useMaskPositions(sectionRef: React.RefObject<HTMLElement | null>, cardRefs: React.RefObject<(HTMLDivElement | null)[]>) {
  const [positions, setPositions] = useState<MaskPosition[]>([]);

  useEffect(() => {
    const updatePositions = () => {
      const section = sectionRef.current;
      if (!section) return;
      const sectionRect = section.getBoundingClientRect();
      const newPositions = cardRefs.current?.map(card => {
        if (!card) return { x: 0, y: 0, sw: 0, sh: 0 };
        const cardRect = card.getBoundingClientRect();
        return {
          x: cardRect.left - sectionRect.left,
          y: cardRect.top - sectionRect.top,
          sw: cardRect.width,
          sh: cardRect.height,
        };
      }) || [];
      setPositions(newPositions);
    };

    updatePositions();
    const ro = new ResizeObserver(updatePositions);
    if (sectionRef.current) ro.observe(sectionRef.current);
    window.addEventListener('resize', updatePositions);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updatePositions);
    };
  }, [sectionRef, cardRefs]);

  return positions;
}

interface StaggeredRevealResult {
  containerRef: React.RefObject<HTMLDivElement | null>;
  getAnimStyle: (index: number) => React.CSSProperties;
}

function useStaggeredReveal(_count: number, threshold = 0.15): StaggeredRevealResult {
  const [visible, setVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  const getAnimStyle = useCallback(
    (index: number): React.CSSProperties => ({
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(24px)',
      transition: `opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${index * 120}ms, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${index * 120}ms`,
    }),
    [visible]
  );

  return { containerRef, getAnimStyle };
}

// Components
function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(c => {
        if (c >= 100) {
          clearInterval(interval);
          setTimeout(() => setExiting(true), 200);
          setTimeout(() => {
            setRemoved(true);
            onComplete();
          }, 900);
          return 100;
        }
        return c + 1;
      });
    }, 20);
    return () => clearInterval(interval);
  }, [onComplete]);

  if (removed) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-white flex items-end justify-start p-6 md:p-10 transition-opacity duration-700 ${
        exiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <span className="text-7xl md:text-9xl font-bold tabular-nums text-black">
        {count /* Counter 0-100 animation */}
      </span>
    </div>
  );
}

function Navbar({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (v: boolean) => void }) {
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  const navLinks = ['Home', 'Services', 'About', 'Gallery', 'Contact'];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-4 md:px-6 py-2 md:py-3 bg-white/80 backdrop-blur-md">
      {/* Logo */}
      <div className="flex flex-col">
        <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none">Yaletown</span>
        <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none -mt-1.5 md:-mt-2">Dental</span>
        <span className="text-[8px] md:text-[9px] font-medium mt-1.5 text-black/70">laser & cosmetic dentistry</span>
      </div>

      {/* Desktop */}
      <div className="hidden md:flex items-center gap-4">
        <button className="px-6 py-3 bg-white rounded-full border border-black text-sm font-semibold hover:bg-black hover:text-white transition-colors">
          Menu
        </button>
        <span className="text-sm font-semibold">(604) 707-6453</span>
      </div>

      {/* Mobile Hamburger */}
      <button
        className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span
          className={`h-0.5 w-6 bg-black transition-all duration-300 ${
            menuOpen ? 'rotate-45 translate-y-2' : ''
          }`}
        />
        <span
          className={`h-0.5 w-6 bg-black transition-all duration-300 ${
            menuOpen ? 'opacity-0' : ''
          }`}
        />
        <span
          className={`h-0.5 w-6 bg-black transition-all duration-300 ${
            menuOpen ? '-rotate-45 -translate-y-2' : ''
          }`}
        />
      </button>

      {/* Mobile Menu */}
      {menuOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={() => setMenuOpen(false)}
          />
          <div
            className="md:hidden fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 flex flex-col p-6 animate-[slideIn_0.5s_ease-out]"
            style={{
              animation: 'slideIn 0.5s ease-out',
            }}
          >
            <div className="flex justify-end mb-8">
              <button onClick={() => setMenuOpen(false)} className="w-10 h-10 flex items-center justify-center">
                <span className="text-3xl">&times;</span>
              </button>
            </div>
            <div className="flex flex-col gap-6">
              {navLinks.map((link, i) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  className="text-4xl font-bold opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]"
                  style={{ animationDelay: `${i * 80}ms` }}
                  onClick={() => setMenuOpen(false)}
                >
                  {link}
                </a>
              ))}
            </div>
            <div className="mt-auto pt-8">
              <button className="w-full bg-black text-white rounded-full py-4 text-lg font-semibold">
                Book Appointment
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </nav>
  );
}

interface MaskedCardProps {
  bgImage: string;
  position: MaskPosition;
  imageWidth: number;
  focalX: number;
  className?: string;
  children?: React.ReactNode;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  style?: React.CSSProperties;
}

function MaskedCard({
  bgImage,
  position,
  imageWidth,
  focalX,
  className = '',
  children,
  cardRef,
  style,
}: MaskedCardProps) {
  const { x, y, sw, sh } = position;
  const overflow = imageWidth > sw ? imageWidth - sw : 0;
  const focalOffset = overflow * focalX;

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      style={{
        ...style,
        backgroundImage: `url(${bgImage})`,
        backgroundSize: `auto ${sh}px`,
        backgroundPosition: `-${x + focalOffset}px -${y}px`,
        backgroundRepeat: 'no-repeat',
      }}
    >
      {children}
    </div>
  );
}

function Section1Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const positions = useMaskPositions(sectionRef, cardRefs);
  const imageWidth = useImageWidth(HERO_IMAGE);
  const isMobile = useIsMobile();
  const { containerRef, getAnimStyle } = useStaggeredReveal(4, 0.15);
  const focalX = isMobile ? 0.7 : 0.8;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="h-screen flex flex-col pt-24 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
    >
      <div ref={containerRef} className="flex flex-col gap-1.5 md:gap-2 flex-1">
        {/* Feature bars */}
        {['Laser Dentistry', '30+ Years Experience', '4.8 ★ · 519 Reviews'].map((text, i) => (
          <div
            key={i}
            ref={el => { cardRefs.current[i] = el; }}
            className="w-full h-14 md:h-20 rounded-xl md:rounded-2xl"
            style={getAnimStyle(i)}
          >
            {positions[i] && imageWidth > 0 ? (
              <MaskedCard
                bgImage={HERO_IMAGE}
                position={positions[i]}
                imageWidth={imageWidth}
                focalX={focalX}
                className="w-full h-full rounded-xl md:rounded-2xl flex items-center justify-center"
              >
                <span className="text-black text-lg md:text-3xl font-bold z-10">{text}</span>
              </MaskedCard>
            ) : (
              <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl flex items-center justify-center">
                <span className="text-black text-lg md:text-3xl font-bold">{text}</span>
              </div>
            )}
          </div>
        ))}

        {/* Hero card */}
        <div
          ref={el => { cardRefs.current[3] = el; }}
          className="flex-1 rounded-xl md:rounded-2xl"
          style={getAnimStyle(3)}
        >
          {positions[3] && imageWidth > 0 ? (
            <MaskedCard
              bgImage={HERO_IMAGE}
              position={positions[3]}
              imageWidth={imageWidth}
              focalX={focalX}
              className="w-full h-full rounded-xl md:rounded-2xl relative"
            >
              {/* Top-left text */}
              <div className="absolute top-4 left-4 md:top-7 md:left-7 text-black text-xs md:text-sm font-semibold max-w-[200px] md:max-w-[300px] z-10">
                Reduction-free veneers, Invisalign and laser dentistry — smile makeovers by Dr. Kassam.
              </div>
              {/* Bottom-left */}
              <div className="absolute bottom-5 left-3 md:bottom-8 md:left-4 z-10">
                <span className="block text-black text-xs md:text-sm font-semibold mb-1 md:mb-2">
                  Trusted Cosmetic Dentist in Yaletown, Vancouver
                </span>
                <h1 className="text-black text-[clamp(3rem,11vw,11rem)] font-bold leading-[0.79] tracking-tight">
                  Dental<br />Care
                </h1>
              </div>
              {/* Bottom-right */}
              <div className="absolute bottom-6 right-4 md:bottom-10 md:right-8 text-white text-xs md:text-sm font-semibold z-10">
                Free Consultation
              </div>
            </MaskedCard>
          ) : (
            <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl relative flex flex-col justify-end p-4">
              <span className="block text-black text-xs md:text-sm font-semibold mb-1 md:mb-2">
                Trusted Cosmetic Dentist in Yaletown, Vancouver
              </span>
              <h1 className="text-black text-[clamp(3rem,11vw,11rem)] font-bold leading-[0.79] tracking-tight">
                Dental<br />Care
              </h1>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Section2SmileGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const positions = useMaskPositions(sectionRef, cardRefs);
  const imageWidth = useImageWidth(SECTION2_IMAGE);
  const isMobile = useIsMobile();
  const focalX = isMobile ? 0.65 : 0.8;

  return (
    <section
      ref={sectionRef}
      id="services"
      className="min-h-screen md:h-screen flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
    >
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 md:grid-rows-[1fr_1fr_0.8fr] gap-1.5 md:gap-2">
        {/* Card 0 - TL */}
        <div
          ref={el => { cardRefs.current[0] = el; }}
          className="rounded-xl md:rounded-2xl min-h-[200px]"
        >
          {positions[0] && imageWidth > 0 ? (
            <MaskedCard
              bgImage={SECTION2_IMAGE}
              position={positions[0]}
              imageWidth={imageWidth}
              focalX={focalX}
              className="w-full h-full rounded-xl md:rounded-2xl relative"
            >
              <div className="absolute top-4 left-4 md:top-6 md:left-6">
                <h2 className="text-white md:text-black text-2xl md:text-3xl font-bold">Smile Gallery</h2>
              </div>
              <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6">
                <p className="text-white md:text-black/80 text-sm md:text-base max-w-[280px]">
                  "Couldn't be happier with my Invisalign results." — 4.8 ★ · 519 Google reviews
                </p>
              </div>
            </MaskedCard>
          ) : (
            <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl relative p-4 flex flex-col justify-between">
              <h2 className="text-black text-2xl md:text-3xl font-bold">Smile Gallery</h2>
              <p className="text-black/80 text-sm md:text-base">
                "Couldn't be happier with my Invisalign results." — 4.8 ★ · 519 Google reviews
              </p>
            </div>
          )}
        </div>

        {/* Card 1 - TR (spans 2 rows) */}
        <div
          ref={el => { cardRefs.current[1] = el; }}
          className="rounded-xl md:rounded-2xl min-h-[300px] md:row-span-2"
        >
          {positions[1] && imageWidth > 0 ? (
            <MaskedCard
              bgImage={SECTION2_IMAGE}
              position={positions[1]}
              imageWidth={imageWidth}
              focalX={focalX}
              className="w-full h-full rounded-xl md:rounded-2xl relative"
            >
              <div className="absolute bottom-4 left-4 md:bottom-6 md:left-6">
                <p className="text-white text-sm md:text-base max-w-[260px] mb-4">
                  If you want a gorgeous smile,<br />call us about a custom smile makeover.
                </p>
              </div>
              <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6">
                <button className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:scale-105 transition-transform">
                  Call Us
                </button>
              </div>
            </MaskedCard>
          ) : (
            <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl relative flex items-end justify-between p-4">
              <p className="text-black text-sm md:text-base">
                If you want a gorgeous smile,<br />call us about a custom smile makeover.
              </p>
              <button className="bg-black text-white px-5 py-2.5 rounded-full text-sm font-semibold">
                Call Us
              </button>
            </div>
          )}
        </div>

        {/* Card 2 - BL */}
        <div
          ref={el => { cardRefs.current[2] = el; }}
          className="rounded-xl md:rounded-2xl min-h-[200px]"
        >
          {positions[2] && imageWidth > 0 ? (
            <MaskedCard
              bgImage={SECTION2_IMAGE}
              position={positions[2]}
              imageWidth={imageWidth}
              focalX={focalX}
              className="w-full h-full rounded-xl md:rounded-2xl flex items-center justify-center"
            >
              <h2 className="text-white md:text-black text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] text-center">
                Our<br />Services
              </h2>
            </MaskedCard>
          ) : (
            <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl flex items-center justify-center">
              <h2 className="text-black text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] text-center">
                Our<br />Services
              </h2>
            </div>
          )}
        </div>

        {/* Card 3 - Bottom row with service cards */}
        <div
          ref={el => { cardRefs.current[3] = el; }}
          className="rounded-xl md:rounded-2xl md:col-span-2"
        >
          {positions[3] && imageWidth > 0 ? (
            <MaskedCard
              bgImage={SECTION2_IMAGE}
              position={positions[3]}
              imageWidth={imageWidth}
              focalX={focalX}
              className="w-full h-full rounded-xl md:rounded-2xl p-2 md:p-3"
            >
              <div className="flex gap-1.5 md:gap-2 h-full">
                {services.map((svc) => (
                  <div
                    key={svc.title}
                    className={`flex-1 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between transition-all ${
                      svc.active
                        ? 'bg-white/90 backdrop-blur-md text-black'
                        : 'bg-white/20 backdrop-blur-xl text-white'
                    }`}
                  >
                    <h3 className="text-xl md:text-4xl font-bold leading-[1.05] whitespace-pre-line">
                      {svc.title}
                    </h3>
                    {svc.num && (
                      <div
                        className={`self-end w-8 h-8 md:w-12 md:h-12 rounded-full border flex items-center justify-center text-sm md:text-base font-semibold ${
                          svc.active ? 'border-black' : 'border-white'
                        }`}
                      >
                        {svc.num}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </MaskedCard>
          ) : (
            <div className="w-full h-full bg-stone-100 rounded-xl md:rounded-2xl p-2 md:p-3">
              <div className="flex gap-1.5 md:gap-2 h-full">
                {services.map((svc) => (
                  <div
                    key={svc.title}
                    className={`flex-1 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between ${
                      svc.active ? 'bg-white text-black' : 'bg-black/10 text-black'
                    }`}
                  >
                    <h3 className="text-xl md:text-4xl font-bold leading-[1.05] whitespace-pre-line">
                      {svc.title}
                    </h3>
                    {svc.num && (
                      <div className="self-end w-8 h-8 md:w-12 md:h-12 rounded-full border border-black flex items-center justify-center text-sm md:text-base font-semibold">
                        {svc.num}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Section3ImplantDentistry() {
  return (
    <section
      id="about"
      className="min-h-screen md:h-screen flex flex-col pt-1.5 md:pt-2 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2"
    >
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2">
        {/* Left column */}
        <div className="flex flex-col gap-1.5 md:gap-2">
          {/* Heading card */}
          <div className="bg-stone-50 p-5 md:p-7 rounded-xl md:rounded-2xl flex-[1.2] flex flex-col justify-center">
            <h2 className="text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.95] text-black mb-4">
              Implant<br />Dentistry
            </h2>
            <p className="text-black/70 text-sm md:text-base max-w-md">
              Restore your smile with state-of-the-art dental implants. Natural-looking, permanent solutions for missing teeth.
            </p>
          </div>

          {/* Two image cards */}
          <div className="flex gap-1.5 md:gap-2 flex-1">
            <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden">
              <img
                src={SECTION3_IMG1}
                alt="Dental implant procedure"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 rounded-xl md:rounded-2xl overflow-hidden">
              <img
                src={SECTION3_IMG2}
                alt="Smile transformation"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Consultation card */}
          <div className="bg-zinc-200 p-5 md:p-7 rounded-xl md:rounded-2xl flex-[0.8] flex items-end justify-between">
            <div>
              <span className="text-black/60 text-xs md:text-sm font-semibold uppercase tracking-wide">
                Free Consultation
              </span>
              <h3 className="text-black text-xl md:text-3xl font-bold mt-1">
                Book Your Visit
              </h3>
            </div>
            <button className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:scale-105 transition-transform">
              Book Online
            </button>
          </div>
        </div>

        {/* Right column - tall image */}
        <div className="rounded-xl md:rounded-2xl overflow-hidden relative min-h-[400px]">
          <img
            src={SECTION3_BG}
            alt="Dental office interior"
            className="w-full h-full object-cover absolute inset-0"
          />
          {/* Overlay cards at bottom */}
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            <div className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 flex-1 h-36 md:h-52 flex flex-col justify-between">
              <h4 className="text-black text-lg md:text-xl font-bold">Dr. Kassam</h4>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-black flex items-center justify-center self-end">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="transform -rotate-45"
                >
                  <path
                    d="M1 7h12m0 0L8 2m5 5L8 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 flex-1 h-36 md:h-52 flex flex-col justify-between">
              <h4 className="text-white text-lg md:text-xl font-bold">30+ Years Experience</h4>
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-white flex items-center justify-center self-end">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="transform -rotate-45 text-white"
                >
                  <path
                    d="M1 7h12m0 0L8 2m5 5L8 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="bg-black text-white py-8 md:py-12 px-4 md:px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h3 className="text-2xl md:text-3xl font-bold mb-4">Yaletown Laser & Cosmetic Dentistry</h3>
        <p className="text-white/70 text-sm md:text-base mb-2">
          1010 Mainland Street, Vancouver, BC V6B 2T4
        </p>
        <p className="text-white/70 text-sm md:text-base mb-6">
          (604) 707-6453
        </p>
        <button className="bg-white text-black px-8 py-3 rounded-full text-sm font-semibold hover:scale-105 transition-transform">
          Book Appointment
        </button>
      </div>
    </footer>
  );
}

function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bg-white">
      {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}
      <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <Section1Hero />
      <Section2SmileGallery />
      <Section3ImplantDentistry />
      <Footer />
    </div>
  );
}

export default App;
