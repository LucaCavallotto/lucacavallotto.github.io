import { useEffect, useLayoutEffect } from 'react';
import { usePrefersReducedMotion } from './useMediaQuery.js';

const fonts = ['system-ui, sans-serif', 'Georgia, serif', 'Menlo, Consolas, monospace', '"Avenir Next", "Century Gothic", sans-serif'];

const cloudWeights = ['600', '400', '700', '500'];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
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

function* typeRoles(typed, cloud, center, phrases) {
  const remaining = [...phrases];
  typed.classList.add('typing');
  let first = true;
  while (remaining.length) {
    const short = first ? remaining.filter(phrase => phrase.length <= 14) : [];
    const pool = short.length ? short : remaining;
    const phrase = pool[Math.floor(Math.random() * pool.length)];
    remaining.splice(remaining.indexOf(phrase), 1);
    const word = prepareWord(cloud, center, phrase, cloudWeights[remaining.length % cloudWeights.length]);
    if (!word) continue;
    const speed = Math.random();
    const keyDelay = 145 - 115 * speed;
    const typoChance = 0.01 + 0.21 * speed ** 2;
    let prefix = '';
    for (const char of phrase) {
      if (!first && /[a-z]/i.test(char) && Math.random() < typoChance) {
        const alternatives = 'abcdefghijklmnopqrstuvwxyz'.replace(char.toLowerCase(), '');
        const wrong = alternatives[Math.floor(Math.random() * alternatives.length)];
        typed.textContent = prefix + (char === char.toUpperCase() ? wrong.toUpperCase() : wrong);
        yield randomBetween(150, 300);
        typed.textContent = prefix;
        yield randomBetween(60, 160);
      }
      prefix += char;
      typed.textContent = prefix;
      yield keyDelay * randomBetween(0.85, 1.15);
    }
    yield randomBetween(500, 1100);
    if (!first && Math.random() < 0.18) {
      while (prefix.length) {
        prefix = prefix.slice(0, -1);
        typed.textContent = prefix;
        yield randomBetween(22, 65);
      }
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
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const day = now.getDate();
      // Count local calendar dates independently of daylight-saving changes.
      const dayIndex = Date.UTC(year, month, day) / 86400000;
      title.style.fontFamily = fonts[dayIndex % fonts.length];
      const midnight = new Date(year, month, day + 1);
      timer = setTimeout(applyDailyFont, midnight - now);
    }
    applyDailyFont();
    document.addEventListener('visibilitychange', applyDailyFont);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', applyDailyFont);
      title.style.removeProperty('font-family');
    };
  }, [hero]);

  useEffect(() => {
    const center = hero.current.querySelector('.home-hero-inner');
    const cloud = hero.current.querySelector('.hero-cloud');
    const typed = center.querySelector('.hero-typed');
    if (reducedMotion) {
      typed.textContent = phrases[0];
      return () => { typed.textContent = ''; };
    }
    let timer;
    let fade;
    let sequence = typeRoles(typed, cloud, center, phrases);

    function resumeAfterIdle() {
      clearTimeout(timer);
      if (!sequence || window.scrollY !== 0 || document.hidden) return;
      function tick() {
        const step = sequence.next();
        if (step.done) sequence = null;
        else timer = setTimeout(tick, step.value);
      }
      timer = setTimeout(tick, typed.classList.contains('typing') ? 3500 : 2000);
    }

    function reset() {
      clearTimeout(timer);
      typed.textContent = '';
      typed.classList.remove('typing');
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
      resumeAfterIdle();
    }

    const activity = ['pointerdown', 'click', 'keydown'];
    const resetEvents = ['pointermove', 'wheel', 'touchmove', 'scroll', 'resize'];
    for (const event of activity) window.addEventListener(event, resumeAfterIdle, { passive: true });
    for (const event of resetEvents) window.addEventListener(event, reset, { passive: true });
    document.addEventListener('visibilitychange', resumeAfterIdle);
    resumeAfterIdle();
    return () => {
      for (const event of activity) window.removeEventListener(event, resumeAfterIdle);
      for (const event of resetEvents) window.removeEventListener(event, reset);
      document.removeEventListener('visibilitychange', resumeAfterIdle);
      clearTimeout(timer);
      fade?.cancel();
      cloud.replaceChildren();
      typed.classList.remove('typing');
      typed.textContent = '';
    };
  }, [hero, phrases, reducedMotion]);
}
