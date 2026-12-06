/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONFIG } from './config';
import { type Language } from './translations';
import { findNextTargetEvent } from './utils/eventStatus';
import { audioEngine } from './utils/audioEngine';
import { getWebGLCapabilities } from './utils/webgl';
import { ChristmasWorldFallback2D } from './components/three/ChristmasWorldFallback2D';
import { EnvelopeExperience } from './components/three/EnvelopeExperience';
import { CursorAndTapEffects } from './components/CursorAndTapEffects';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { EventsTimeline } from './components/EventsTimeline';
import { ClimaxAndFinaleSections } from './components/ClimaxAndFinaleSections';
import { AtAGlanceSection } from './components/AtAGlanceSection';
import { LocationAndRsvpSection } from './components/LocationAndRsvpSection';
import { FloatingUtilities } from './components/FloatingUtilities';
import { SectionDotNav } from './components/SectionDotNav';
import { Footer } from './components/Footer';

const ChristmasWorld = lazy(() =>
  import('./components/three/ChristmasWorld').then((m) => ({
    default: m.ChristmasWorld,
  })),
);

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [worldReady, setWorldReady] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRotationRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    isDragging: false,
  });

  // Pre-initialize YouTube background music player & sync playing state
  useEffect(() => {
    audioEngine.initYouTubePlayer();
    return audioEngine.subscribe(setIsMusicPlaying);
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isLightTheme) {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [isLightTheme]);

  // Lenis smooth scrolling + GSAP ScrollTrigger sync + 3D camera progress
  useEffect(() => {
    const caps = getWebGLCapabilities();
    let lenis: Lenis | null = null;

    if (!caps.prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      const tick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const onNativeScroll = () => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const p = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        scrollProgressRef.current = p;
        setScrollPct(p);
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      onNativeScroll();

      return () => {
        window.removeEventListener('scroll', onNativeScroll);
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenisRef.current = null;
      };
    }

    const onNativeScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const p = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      scrollProgressRef.current = p;
      setScrollPct(p);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => window.removeEventListener('scroll', onNativeScroll);
  }, []);

  // Auto-scroll timeline to next upcoming event when requested / after invitation opens
  const scrollToEventCard = (eventId?: string) => {
    const targetId = eventId
      ? `event-${eventId}`
      : (() => {
          const next = findNextTargetEvent(CONFIG.events, new Date());
          return next ? `event-${next.id}` : 'events';
        })();

    const el = document.getElementById(targetId) ?? document.getElementById('events');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleEnvelopeComplete = () => {
    setShowEnvelope(false);
    scrollProgressRef.current = 0;
    setScrollPct(0);
    lenisRef.current?.scrollTo(0, { immediate: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleMusic = () => {
    const playing = audioEngine.toggleMusic();
    setIsMusicPlaying(playing);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  return (
    <div
      className={`relative min-h-screen transition-colors duration-500 ${
        isLightTheme
          ? 'bg-[#CFE6F7] text-[#061433]'
          : 'bg-[#061433] text-white'
      }`}
    >
      {/* Living 3D WebGL World (lazy-loaded after Star Loader with 2D fallback) */}
      {worldReady ? (
        <Suspense
          fallback={
            <ChristmasWorldFallback2D
              isLightTheme={isLightTheme}
              prefersReducedMotion={getWebGLCapabilities().prefersReducedMotion}
            />
          }
        >
          <ChristmasWorld
            scrollProgressRef={scrollProgressRef}
            pointerRef={pointerRef}
            dragRotationRef={dragRotationRef}
            isLightTheme={isLightTheme}
            paused={showEnvelope}
          />
        </Suspense>
      ) : (
        <ChristmasWorldFallback2D
          isLightTheme={isLightTheme}
          prefersReducedMotion={getWebGLCapabilities().prefersReducedMotion}
        />
      )}

      {/* Subtle Cinematic Film Grain Overlay */}
      <div
        className="fixed inset-0 z-10 pointer-events-none film-grain opacity-75 no-print"
        aria-hidden="true"
      />

      {/* Desktop Glowing Star Cursor + Tap-Anywhere Star Bursts */}
      <CursorAndTapEffects pointerRef={pointerRef} />

      {/* Opening Experience: Star Loader + 3D Velvet Envelope + Typewriter Card */}
      {showEnvelope && (
        <EnvelopeExperience
          lang={lang}
          onLoaderDone={() => setWorldReady(true)}
          onComplete={handleEnvelopeComplete}
        />
      )}

      {/* Sticky Glass Navigation + Top Scroll Progress Bar */}
      <Navbar lang={lang} scrollPct={scrollPct} />

      {/* Right-Edge Vertical Section Dot Task Bar */}
      {!showEnvelope && <SectionDotNav lang={lang} />}

      {/* Main Content Journey */}
      <main>
        <HeroSection
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'te' : 'en'))}
          isLightTheme={isLightTheme}
          onToggleTheme={() => setIsLightTheme((v) => !v)}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          onReplayInvitation={() => setShowEnvelope(true)}
          dragRotationRef={dragRotationRef}
          onJumpToNextEvent={scrollToEventCard}
        />

        <EventsTimeline lang={lang} onShareFeedback={showToast} />

        <ClimaxAndFinaleSections lang={lang} />

        <AtAGlanceSection lang={lang} />

        <LocationAndRsvpSection lang={lang} isLightTheme={isLightTheme} />
      </main>

      <Footer lang={lang} />

      <FloatingUtilities
        lang={lang}
        scrollPct={scrollPct}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={handleToggleMusic}
        onShareFeedback={showToast}
      />

      {/* Subtle Share Feedback Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-[#061433] text-[#FFE08A] border border-[#D4AF37] shadow-xl text-sm font-medium"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
