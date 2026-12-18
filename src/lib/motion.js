import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText, MotionPathPlugin, useGSAP);

export { gsap, ScrollTrigger, Flip, SplitText, useGSAP };

export const motionOK = () => matchMedia('(prefers-reduced-motion: no-preference)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const sine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
export const mastH = () => document.querySelector('.mast')?.getBoundingClientRect().height || 0;
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desk: '(min-width: 60.0625rem) and (prefers-reduced-motion: no-preference)',
};

// one smooth scroller for the page, driven by GSAP's ticker
let lenis = null;
export function startLenis() {
  if (lenis || !motionOK()) return lenis;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (t) => lenis && lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  lenis.__tick = tick;
  return lenis;
}
export function stopLenis() {
  if (!lenis) return;
  gsap.ticker.remove(lenis.__tick);
  lenis.destroy();
  lenis = null;
}
export const getLenis = () => lenis;

// the section glides: a slow sine ease, landing focus on the section
export function glideTo(hash) {
  const target = document.querySelector(hash);
  if (!target) return false;
  const land = () => { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); };
  if (lenis) lenis.scrollTo(target, { offset: -mastH(), duration: 1.8, easing: sine, onComplete: land });
  else { target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto' }); land(); }
  return true;
}

// the hero waits for the opening lid (the preloader) before it plays its arrival
let goIntro;
export const intro = new Promise((r) => { goIntro = r; });
export const introGo = (mode) => goIntro(mode);
