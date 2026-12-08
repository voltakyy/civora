"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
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
  const activeIdRef = useRef<string>(waypoints?.[0]?.id || "");
  const metricsRef = useRef<{ total: number; vh: number; wpTops: { id: string; top: number }[] }>({
    total: 1,
    vh: 800,
    wpTops: [],
  });

  const measure = useCallback(() => {
    const doc = document.documentElement;
    const vh = window.innerHeight || 800;
    const total = Math.max(1, doc.scrollHeight - vh);
    const wpTops = (waypoints || [])
      .map((wp) => {
        const el = document.getElementById(wp.id);
        return el ? { id: wp.id, top: window.scrollY + el.getBoundingClientRect().top } : null;
      })
      .filter((item): item is { id: string; top: number } => item !== null);
    metricsRef.current = { total, vh, wpTops };
  }, [waypoints]);

  const applyScroll = useCallback((scrollY: number) => {
    const { total, vh, wpTops } = metricsRef.current;
    const progress = Math.min(1, Math.max(0, scrollY / total));
    if (barRef.current) {
      barRef.current.style.transform = `scale3d(${progress.toFixed(4)}, 1, 1)`;
    }
    if (wpTops.length > 0) {
      const threshold = scrollY + vh * 0.42;
      let current = wpTops[0].id;
      for (const wp of wpTops) {
        if (wp.top <= threshold) current = wp.id;
      }
      if (current !== activeIdRef.current) {
        activeIdRef.current = current;
        setActiveId(current);
      }
    }
  }, []);

  const lenis = useLenis((l) => {
    applyScroll(l.scroll);
  }, [applyScroll]);

  useEffect(() => {
    measure();
    applyScroll(window.scrollY);
    const ro = new ResizeObserver(() => {
      measure();
      applyScroll(window.scrollY);
    });
    ro.observe(document.documentElement);
    window.addEventListener("resize", measure, { passive: true });
    if (!lenis) {
      const onNativeScroll = () => applyScroll(window.scrollY);
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", onNativeScroll);
      };
    }
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [applyScroll, lenis, measure]);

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
          className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-1.5 rounded-full bg-white/98 border border-[#DCE4DB] p-1.5 shadow-sm no-print"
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
        { transform: "translate3d(0, 22px, 0)", opacity: 0.18 },
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
      ],
      curtain: [
        { transform: "translate3d(0, 18px, 0)", opacity: 0.2 },
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
      ],
      "slide-left": [
        { transform: "translate3d(-22px, 0, 0)", opacity: 0.2 },
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
      ],
      "slide-right": [
        { transform: "translate3d(22px, 0, 0)", opacity: 0.2 },
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
      ],
      "arch-unfold": [
        { transform: "scale3d(0.97, 0.97, 1) translate3d(0, 14px, 0)", opacity: 0.2 },
        { transform: "scale3d(1, 1, 1) translate3d(0, 0, 0)", opacity: 1 },
      ],
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !doneRef.current) {
          doneRef.current = true;
          el.animate(keyframesByVariant[variant], {
            duration: 460,
            delay: delayMs,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -16px 0px" }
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
  const elRef = useRef<HTMLSpanElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const lastAnimatedValue = useRef<number | null>(null);

  const formatVal = (n: number) =>
    decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString("id-ID");

  useEffect(() => {
    const el = elRef.current;
    const numEl = numRef.current;
    if (!el || !numEl || prefersReducedMotion() || value <= 0) {
      if (numEl) numEl.textContent = formatVal(value);
      return;
    }

    let rafId = 0;
    let cancelled = false;

    const runAnimation = () => {
      if (cancelled || lastAnimatedValue.current === value) {
        numEl.textContent = formatVal(value);
        return;
      }
      lastAnimatedValue.current = value;
      const start = performance.now();
      const duration = 640;
      const step = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3.2);
        numEl.textContent = formatVal(value * eased);
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          numEl.textContent = formatVal(value);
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
  }, [value, decimals]);

  return (
    <span ref={elRef} className={`tabular-nums ${className}`}>
      {prefix}
      <span ref={numRef}>{formatVal(value)}</span>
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
  const metricsRef = useRef({ sectionDocTop: 0, scrollable: 1, travel: 0 });
  const count = children.length;

  const measure = useCallback(() => {
    const sec = sectionRef.current;
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!sec || !vp || !track || window.innerWidth < 1024) return;
    const stickyTop = 72;
    const sectionDocTop = window.scrollY + sec.getBoundingClientRect().top;
    const scrollable = Math.max(1, sec.offsetHeight - window.innerHeight + stickyTop);
    const travel = Math.max(0, track.scrollWidth - vp.clientWidth);
    metricsRef.current = { sectionDocTop, scrollable, travel };
  }, []);

  const applyHorizontalPosition = useCallback(
    (scrollY: number) => {
      const track = trackRef.current;
      if (!track || typeof window === "undefined" || window.innerWidth < 1024 || prefersReducedMotion()) {
        return;
      }
      const stickyTop = 72;
      const { sectionDocTop, scrollable, travel } = metricsRef.current;
      const p = Math.min(1, Math.max(0, (scrollY + stickyTop - sectionDocTop) / scrollable));
      const x = p * travel;

      track.style.transform = `translate3d(${-x.toFixed(2)}px, 0, 0)`;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
      }

      const idx = Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
      if (idx !== activeSlideRef.current) {
        activeSlideRef.current = idx;
        setActiveSlide(idx);
      }
    },
    [count]
  );

  // Sync directly inside Lenis smooth scroll tick with zero layout reads per frame
  const lenis = useLenis(
    (l) => {
      applyHorizontalPosition(l.scroll);
    },
    [applyHorizontalPosition]
  );

  useEffect(() => {
    let measureRaf = 0;
    const scheduleMeasure = () => {
      if (measureRaf) return;
      measureRaf = window.requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
        applyHorizontalPosition(lenis ? lenis.scroll : window.scrollY);
      });
    };

    measure();
    applyHorizontalPosition(lenis ? lenis.scroll : window.scrollY);
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(document.body);
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    const t = window.setTimeout(scheduleMeasure, 300);

    if (!lenis) {
      let raf = 0;
      const onNativeScroll = () => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          applyHorizontalPosition(window.scrollY);
        });
      };
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => {
        if (raf) window.cancelAnimationFrame(raf);
        if (measureRaf) window.cancelAnimationFrame(measureRaf);
        window.clearTimeout(t);
        ro.disconnect();
        window.removeEventListener("resize", scheduleMeasure);
        window.removeEventListener("scroll", onNativeScroll);
      };
    }

    return () => {
      if (measureRaf) window.cancelAnimationFrame(measureRaf);
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [applyHorizontalPosition, lenis, measure]);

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

    measure();
    const stickyTop = 72;
    const { sectionDocTop, scrollable } = metricsRef.current;
    const ratio = count > 1 ? safeIdx / (count - 1) : 0;
    const targetY = sectionDocTop - stickyTop + scrollable * ratio;

    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.65, force: true });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  };

  const handleHorizontalWheel = (e: React.WheelEvent) => {
    if (window.innerWidth < 1024) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      if (lenis) {
        lenis.scrollTo(lenis.targetScroll + e.deltaX, { immediate: true });
      } else {
        window.scrollBy({ top: e.deltaX, behavior: "auto" });
      }
    }
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative bg-[#FAF8F3] lg:h-[215vh]"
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
              <span className="shape-dossier-tag inline-flex items-center gap-1.5 bg-[#1C2B24] text-[#FAF8F3] px-3.5 py-1.5 text-xs font-bold tabular-nums">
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
                  className="shape-stepped-tab w-9 h-9 bg-white text-[#1C2B24] hover:border-[#1F6F54] hover:bg-[#E9F5EE] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => jumpToSlide(activeSlide + 1)}
                  disabled={activeSlide === count - 1}
                  aria-label="Slide berikutnya"
                  className="shape-stepped-tab border-transparent w-9 h-9 bg-[#1F6F54] text-white hover:bg-[#175540] disabled:opacity-40 inline-flex items-center justify-center transition-colors"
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
                className={`shape-stepped-tab px-3.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeSlide === i
                    ? "bg-[#F28C38] border-[#F28C38] text-[#1C2B24] shadow-xs font-bold"
                    : "bg-white/85 text-[#55685E] hover:text-[#1C2B24]"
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
            className="flex items-stretch gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-16 will-change-transform [backface-visibility:hidden]"
          >
            {children.map((slide, idx) => (
              <div
                key={idx}
                className="w-[76vw] max-w-[820px] shrink-0"
                style={{ contain: "layout paint" }}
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
