"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Top hairline reading progress indicator driven smoothly via rAF + scaleX.
 */
export function ScrollProgressRail({
  waypoints,
}: {
  waypoints?: Array<{ id: string; label: string }>;
}) {
  const barRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string>(waypoints?.[0]?.id || "");

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / total));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (waypoints && waypoints.length > 0) {
        let current = waypoints[0].id;
        for (const wp of waypoints) {
          const el = document.getElementById(wp.id);
          if (el) {
            const top = el.getBoundingClientRect().top;
            if (top <= window.innerHeight * 0.42) {
              current = wp.id;
            }
          }
        }
        setActiveId(current);
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [waypoints]);

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none no-print"
        aria-hidden="true"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-[#F28C38]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {waypoints && waypoints.length > 0 ? (
        <nav
          aria-label="Navigasi bagian halaman"
          className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-1.5 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE4DB] p-1.5 shadow-sm no-print"
        >
          {waypoints.map((wp, idx) => {
            const active = activeId === wp.id;
            return (
              <a
                key={wp.id}
                href={`#${wp.id}`}
                title={wp.label}
                aria-label={`Lompat ke ${wp.label}`}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums transition-all ${
                  active
                    ? "bg-[#1C2B24] text-[#F28C38] scale-105"
                    : "text-[#55685E] hover:bg-[#FAF8F3] hover:text-[#1C2B24]"
                }`}
              >
                0{idx}
              </a>
            );
          })}
        </nav>
      ) : null}
    </>
  );
}

/**
 * Masked word-by-word headline entrance modeled on Hatypo's splitLines reveal.
 * Defaults visible in SSR and runs compositor WAAPI upward reveal cleanly.
 */
export function MaskedHeadline({
  text,
  as: Tag = "h1",
  className = "",
  immediate = false,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  immediate?: boolean;
}) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || animatedRef.current || prefersReducedMotion()) return;

    const run = () => {
      if (animatedRef.current) return;
      animatedRef.current = true;
      const words = el.querySelectorAll<HTMLElement>("[data-word]");
      words.forEach((word, index) => {
        if (typeof word.animate === "function") {
          word.animate(
            [
              { transform: "translateY(115%)", opacity: 0.2 },
              { transform: "translateY(0%)", opacity: 1 },
            ],
            {
              duration: 620,
              delay: Math.min(index * 45, 420),
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            }
          );
        }
      });
    };

    if (immediate) {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, text]);

  const words = text.split(" ");

  return (
    <Tag ref={rootRef} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pt-[0.08em] pb-[0.26em] -mt-[0.08em] -mb-[0.26em]">
            <span data-word="true" className="inline-block will-change-transform">
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

/**
 * Scroll-triggered WAAPI entrance wrapper (curtain clip, slide, or arch scale).
 * Content stays visible by default when animations are skipped or reduced.
 */
export function RevealStage({
  children,
  variant = "slide-up",
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "slide-up" | "curtain" | "slide-left" | "slide-right" | "arch-unfold";
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || doneRef.current || prefersReducedMotion() || typeof el.animate !== "function") return;

    const keyframesByVariant: Record<NonNullable<typeof variant>, Keyframe[]> = {
      "slide-up": [
        { transform: "translateY(28px)", opacity: 0.18 },
        { transform: "translateY(0px)", opacity: 1 },
      ],
      curtain: [
        { clipPath: "inset(18% 0% 0% 0%)", transform: "translateY(20px)", opacity: 0.2 },
        { clipPath: "inset(0% 0% 0% 0%)", transform: "translateY(0px)", opacity: 1 },
      ],
      "slide-left": [
        { transform: "translateX(-28px)", opacity: 0.2 },
        { transform: "translateX(0px)", opacity: 1 },
      ],
      "slide-right": [
        { transform: "translateX(28px)", opacity: 0.2 },
        { transform: "translateX(0px)", opacity: 1 },
      ],
      "arch-unfold": [
        { transform: "scale(0.95) translateY(18px)", opacity: 0.2 },
        { transform: "scale(1) translateY(0px)", opacity: 1 },
      ],
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !doneRef.current) {
          doneRef.current = true;
          el.animate(keyframesByVariant[variant], {
            duration: 620,
            delay: delayMs,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [variant, delayMs]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Animated number counter (Hatypo initCounter style) with tabular numeral precision.
 */
export function CountUpValue({
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
  className = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState<number>(value);
  const elRef = useRef<HTMLSpanElement>(null);
  const lastAnimatedValue = useRef<number | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || prefersReducedMotion() || value <= 0) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    let cancelled = false;

    const runAnimation = () => {
      if (cancelled || lastAnimatedValue.current === value) {
        setDisplay(value);
        return;
      }
      lastAnimatedValue.current = value;
      const start = performance.now();
      const duration = 780;
      const step = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3.2);
        setDisplay(value * eased);
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };
      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("id-ID");

  return (
    <span ref={elRef} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Sticky vertical-to-horizontal pinned showcase track for desktop,
 * paired with touch/keyboard prev-next carousel navigation on smaller viewports.
 */
export function HorizontalScrollShowcase({
  id,
  eyebrow,
  title,
  subtitle,
  slideLabels,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  slideLabels: string[];
  children: React.ReactNode[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const mobileScrollerRef = useRef<HTMLDivElement>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const count = children.length;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    let currentX = 0;
    let currentP = 0;
    let initialized = false;
    let lastTime = performance.now();
    const stickyTop = 72;

    const getTargets = () => {
      const sec = sectionRef.current;
      const vp = viewportRef.current;
      const track = trackRef.current;
      if (!sec || !vp || !track || window.innerWidth < 1024) {
        return null;
      }
      const travel = Math.max(0, track.scrollWidth - vp.clientWidth);
      const rect = sec.getBoundingClientRect();
      const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight + stickyTop);
      const p = Math.min(1, Math.max(0, (stickyTop - rect.top) / scrollable));
      return { p, x: p * travel };
    };

    const renderFrame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const targets = getTargets();
      const track = trackRef.current;
      if (!targets || !track) return;

      if (!initialized) {
        currentX = targets.x;
        currentP = targets.p;
        initialized = true;
      } else {
        const alpha = 1 - Math.exp(-11 * dt);
        currentX += (targets.x - currentX) * alpha;
        currentP += (targets.p - currentP) * alpha;
      }

      if (Math.abs(targets.x - currentX) < 0.2) {
        currentX = targets.x;
        currentP = targets.p;
      } else {
        raf = window.requestAnimationFrame(renderFrame);
      }

      track.style.transform = `translate3d(${-currentX.toFixed(2)}px, 0, 0)`;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, currentP).toFixed(4)})`;
      }

      const idx = Math.min(count - 1, Math.max(0, Math.round(currentP * (count - 1))));
      if (idx !== activeSlideRef.current) {
        activeSlideRef.current = idx;
        setActiveSlide(idx);
      }
    };

    const wake = () => {
      lastTime = performance.now();
      if (!raf) raf = window.requestAnimationFrame(renderFrame);
    };

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [count]);

  const jumpToSlide = (targetIdx: number) => {
    const safeIdx = Math.min(count - 1, Math.max(0, targetIdx));
    activeSlideRef.current = safeIdx;
    setActiveSlide(safeIdx);

    if (window.innerWidth < 1024 && mobileScrollerRef.current) {
      const child = mobileScrollerRef.current.children[safeIdx] as HTMLElement | undefined;
      if (child) {
        mobileScrollerRef.current.scrollTo({
          left: child.offsetLeft - 16,
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
      }
      return;
    }

    const sec = sectionRef.current;
    if (!sec) return;
    const stickyTop = 72;
    const secTop = window.scrollY + sec.getBoundingClientRect().top;
    const scrollable = Math.max(0, sec.offsetHeight - window.innerHeight + stickyTop);
    const ratio = count > 1 ? safeIdx / (count - 1) : 0;
    window.scrollTo({
      top: secTop - stickyTop + scrollable * ratio,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const handleHorizontalWheel = (e: React.WheelEvent) => {
    if (window.innerWidth < 1024) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      window.scrollBy({ top: e.deltaX, behavior: "auto" });
    }
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative bg-[#FAF8F3] lg:h-[315vh]"
      aria-label={title}
    >
      <div className="lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] lg:overflow-hidden flex flex-col justify-between py-6 lg:py-4">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3 border-b border-[#DCE4DB]">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1F6F54]">
                {eyebrow}
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl lg:text-[1.85rem] font-extrabold tracking-tight text-[#1C2B24] leading-tight">
                {title}
              </h2>
              <p className="mt-1 hidden sm:block text-xs sm:text-sm text-[#43544B] leading-relaxed">
                {subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2B24] text-[#FAF8F3] px-3.5 py-1.5 text-xs font-bold tabular-nums">
                0{activeSlide + 1} / 0{count}
                <span className="text-[#CDE7D8] font-medium hidden sm:inline">
                  · {slideLabels[activeSlide] || "Panel"}
                </span>
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => jumpToSlide(activeSlide - 1)}
                  disabled={activeSlide === 0}
                  aria-label="Slide sebelumnya"
                  className="w-9 h-9 rounded-full border border-[#6D8276]/55 bg-white text-[#1C2B24] hover:border-[#1F6F54] hover:bg-[#E9F5EE] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSlide(activeSlide + 1)}
                  disabled={activeSlide === count - 1}
                  aria-label="Slide berikutnya"
                  className="w-9 h-9 rounded-full bg-[#1F6F54] text-white hover:bg-[#175540] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {slideLabels.map((lbl, i) => (
              <button
                key={lbl}
                type="button"
                onClick={() => jumpToSlide(i)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeSlide === i
                    ? "bg-[#F28C38] text-[#1C2B24] shadow-xs"
                    : "bg-white/80 text-[#55685E] hover:text-[#1C2B24] border border-[#DCE4DB]"
                }`}
              >
                0{i + 1} · {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop horizontal scrubbed rail with continuous exponential inertia */}
        <div
          ref={viewportRef}
          onWheel={handleHorizontalWheel}
          className="hidden lg:flex flex-1 items-center w-full mt-3 overflow-hidden"
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-16 will-change-transform"
          >
            {children.map((slide, idx) => (
              <div
                key={idx}
                className="w-[76vw] max-w-[820px] shrink-0"
              >
                {slide}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet native horizontal scroll-snap carousel */}
        <div
          ref={mobileScrollerRef}
          tabIndex={0}
          role="region"
          aria-label={title}
          onScroll={(e) => {
            const node = e.currentTarget;
            const childWidth = Math.max(280, node.clientWidth * 0.86);
            const idx = Math.min(count - 1, Math.max(0, Math.round(node.scrollLeft / childWidth)));
            if (idx !== activeSlideRef.current) {
              activeSlideRef.current = idx;
              setActiveSlide(idx);
            }
          }}
          className="lg:hidden mt-4 flex gap-4 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-2 no-scrollbar"
        >
          {children.map((slide, idx) => (
            <div
              key={idx}
              className="civic-carousel-card w-[88vw] max-w-[600px] shrink-0 snap-center"
            >
              {slide}
            </div>
          ))}
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mt-3 shrink-0">
          <div className="h-1.5 w-full rounded-full bg-[#DCE4DB] overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#1F6F54] will-change-transform"
              style={{
                transform: `scaleX(${Math.max(0.05, (activeSlide + 1) / Math.max(1, count)).toFixed(3)})`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
