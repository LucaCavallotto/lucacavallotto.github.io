import { useEffect, useLayoutEffect } from 'react';
import { usePrefersReducedMotion } from './useMediaQuery.js';

const titleFonts = ['system', 'script', 'mono', 'serif', 'condensed'];

const cloudWeights = ['600', '400', '700', '500'];
const introHold = 8000;

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function characterDelay(speed) {
  return (145 - 115 * speed) * randomBetween(0.85, 1.15);
}

function prepareWord(cloud, center, phrase, weight) {
  const bounds = cloud.getBoundingClientRect();
  const obstacles = [center, ...cloud.children].map(node => node.getBoundingClientRect());
  const word = document.createElement('span');
  word.textContent = phrase;
  word.style.fontWeight = weight;
  cloud.append(word);

  const gap = 8;
  const titleSize = parseFloat(getComputedStyle(center.querySelector('h1')).fontSize);
  const scale = Math.random();
  let startSize;
  if (scale < 0.35) {
    startSize = randomBetween(15, Math.max(19, titleSize * 0.38));
  } else if (scale < 0.7) {
    startSize = Math.max(20, titleSize * randomBetween(0.55, 0.95));
  } else {
    startSize = titleSize * randomBetween(1.25, 1.8);
  }
  // Try the preferred size first, then fit smaller gaps as the cloud fills.
  for (let size = startSize; ; size = Math.max(15, size * 0.85)) {
    word.style.fontSize = size + 'px';
    const { width, height } = word.getBoundingClientRect();
    const maxX = bounds.right - gap - width;
    const maxY = bounds.bottom - gap - height;
    const xs = [bounds.left + gap, maxX, randomBetween(bounds.left + gap, maxX)];
    const ys = [bounds.top + gap, maxY, randomBetween(bounds.top + gap, maxY)];
    const lineGap = Math.max(40, size);
    for (const rect of obstacles) {
      xs.push(rect.right + gap, rect.left - gap - width);
      xs.push(rect.right + lineGap, rect.left - lineGap - width);
      const stagger = randomBetween(0.5, 1.25) * height;
      ys.push(rect.bottom + gap, rect.top - gap - height, rect.top + stagger, rect.top - stagger);
    }
    const positions = [];
    for (const x of xs) {
      if (x < bounds.left + gap || x > maxX) continue;
      for (const y of ys) {
        if (y < bounds.top + gap || y > maxY) continue;
        if (obstacles.some(rect => x < rect.right + gap && x + width > rect.left - gap &&
          y < rect.bottom + gap && y + height > rect.top - gap)) continue;
        const readsAsOneLine = obstacles.some(rect => {
          const overlap = Math.min(y + height, rect.bottom) - Math.max(y, rect.top);
          return overlap > 0.4 * Math.min(height, rect.height) &&
            x < rect.right + lineGap && x + width > rect.left - lineGap;
        });
        if (!readsAsOneLine) positions.push({ x, y });
      }
    }
    if (positions.length) {
      const { x, y } = positions[Math.floor(Math.random() * positions.length)];
      word.style.left = (x - bounds.left) + 'px';
      word.style.top = (y - bounds.top) + 'px';
      word.remove();
      return word;
    }
    if (size === 15) break;
  }
  word.remove();
  return null;
}

function* eraseText(typed) {
  let text = typed.textContent;
  while (text.length) {
    text = text.slice(0, -1);
    typed.textContent = text;
    yield randomBetween(22, 65);
  }
}

function* typeRoles(typed, cloud, center, phrases) {
  const remaining = [...phrases];
  typed.classList.add('typing');
  yield* eraseText(typed);
  let first = true;
  while (remaining.length) {
    const short = first ? remaining.filter(phrase => phrase.length <= 14) : [];
    const pool = short.length ? short : remaining;
    const phrase = pool[Math.floor(Math.random() * pool.length)];
    remaining.splice(remaining.indexOf(phrase), 1);
    const word = prepareWord(cloud, center, phrase, cloudWeights[remaining.length % cloudWeights.length]);
    if (!word) continue;
    const speed = Math.random();
    const typoChance = 0.01 + 0.21 * speed ** 2;
    let prefix = '';
    for (const char of phrase) {
      if (/[a-z]/i.test(char) && Math.random() < typoChance) {
        const alternatives = 'abcdefghijklmnopqrstuvwxyz'.replace(char.toLowerCase(), '');
        const wrong = alternatives[Math.floor(Math.random() * alternatives.length)];
        typed.textContent = prefix + (char === char.toUpperCase() ? wrong.toUpperCase() : wrong);
        yield randomBetween(150, 300);
        typed.textContent = prefix;
        yield randomBetween(60, 160);
      }
      prefix += char;
      typed.textContent = prefix;
      yield characterDelay(speed);
    }
    yield randomBetween(500, 1100);
    if (!first && Math.random() < 0.18) {
      yield* eraseText(typed);
    } else {
      cloud.append(word);
      typed.textContent = '';
    }
    first = false;
    if (remaining.length) yield randomBetween(210, 480);
  }
  typed.classList.remove('typing');
}

export function useTypingEffect(hero, phrases) {
  const reducedMotion = usePrefersReducedMotion();
  useLayoutEffect(() => {
    const title = hero.current.querySelector('h1');
    let timer;
    function applyDailyFont() {
      clearTimeout(timer);
      if (import.meta.env.DEV) {
        const previewFont = new URLSearchParams(window.location.search).get('font');
        if (titleFonts.includes(previewFont)) {
          title.dataset.titleFont = previewFont;
          return;
        }
      }
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const day = now.getDate();
      // Count local calendar dates independently of daylight-saving changes.
      const dayIndex = Date.UTC(year, month, day) / 86400000;
      title.dataset.titleFont = titleFonts[dayIndex % titleFonts.length];
      const midnight = new Date(year, month, day + 1);
      timer = setTimeout(applyDailyFont, midnight - now);
    }
    applyDailyFont();
    document.addEventListener('visibilitychange', applyDailyFont);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', applyDailyFont);
      delete title.dataset.titleFont;
    };
  }, [hero]);

  useEffect(() => {
    const center = hero.current.querySelector('.home-hero-inner');
    const cloud = hero.current.querySelector('.hero-cloud');
    const typed = center.querySelector('.hero-typed');
    const intro = phrases[0];
    if (reducedMotion) {
      typed.textContent = intro;
      return () => { typed.textContent = ''; };
    }
    const introSpeed = Math.random();
    let introTimer;
    let introLength = 0;
    let introEndsAt;
    let timer;
    let fade;
    let sequence = typeRoles(typed, cloud, center, phrases);
    let sequenceStarted = false;

    function resumeAfterIdle() {
      clearTimeout(timer);
      if (introEndsAt === undefined || !sequence || window.scrollY !== 0 || document.hidden) return;
      function tick() {
        sequenceStarted = true;
        const step = sequence.next();
        if (step.done) {
          sequence = null;
          typed.textContent = intro;
        } else {
          timer = setTimeout(tick, step.value);
        }
      }
      const idleDelay = sequenceStarted ? 3500 : 2000;
      timer = setTimeout(tick, Math.max(idleDelay, introEndsAt - performance.now()));
    }

    function typeIntro() {
      introLength += 1;
      typed.textContent = intro.slice(0, introLength);
      if (introLength < intro.length) {
        introTimer = setTimeout(typeIntro, characterDelay(introSpeed));
        return;
      }
      introEndsAt = performance.now() + introHold;
      resumeAfterIdle();
    }

    function reset() {
      if (introEndsAt === undefined) return;
      clearTimeout(timer);
      typed.textContent = intro;
      typed.classList.add('typing');
      if (cloud.childElementCount && !fade) {
        fade = cloud.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 240, easing: 'ease-out', fill: 'forwards',
        });
        fade.onfinish = () => {
          cloud.replaceChildren();
          fade.cancel();
          fade = null;
        };
      }
      sequence = typeRoles(typed, cloud, center, phrases);
      sequenceStarted = false;
      resumeAfterIdle();
    }

    const activity = ['pointerdown', 'click', 'keydown'];
    const resetEvents = ['pointermove', 'wheel', 'touchmove', 'scroll', 'resize'];
    for (const event of activity) window.addEventListener(event, resumeAfterIdle, { passive: true });
    for (const event of resetEvents) window.addEventListener(event, reset, { passive: true });
    document.addEventListener('visibilitychange', resumeAfterIdle);
    typed.classList.add('typing');
    typeIntro();
    return () => {
      for (const event of activity) window.removeEventListener(event, resumeAfterIdle);
      for (const event of resetEvents) window.removeEventListener(event, reset);
      document.removeEventListener('visibilitychange', resumeAfterIdle);
      clearTimeout(introTimer);
      clearTimeout(timer);
      fade?.cancel();
      cloud.replaceChildren();
      typed.classList.remove('typing');
      typed.textContent = '';
    };
  }, [hero, phrases, reducedMotion]);
}
