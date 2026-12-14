/**
 * library/characters/expressions.js
 * Catálogo de expressões faciais discretas (pose-to-pose) fiéis a ex 1, ex 2 e ex 3.
 */

export const EXPRESSIONS = {
  worried: {
    label: 'Preocupado',
    mouth: 'wavy',
    browStyle: 'worried',
    eyeOpen: 1.0,
    pupilScale: 1.0,
    blushAlpha: 0.45,
  },
  neutral: {
    label: 'Neutro',
    mouth: 'slightSmile',
    browStyle: 'neutral',
    eyeOpen: 1.0,
    pupilScale: 1.0,
    blushAlpha: 0.35,
  },
  happy: {
    label: 'Feliz / Sorrindo',
    mouth: 'openSmile',
    browStyle: 'raised',
    eyeOpen: 1.0,
    pupilScale: 1.05,
    blushAlpha: 0.52,
  },
  shocked: {
    label: 'Assustado / Choque',
    mouth: 'openO',
    browStyle: 'highShock',
    eyeOpen: 1.08,
    pupilScale: 0.85,
    blushAlpha: 0.35,
  },
  angry: {
    label: 'Bravo / Sério',
    mouth: 'frown',
    browStyle: 'angry',
    eyeOpen: 0.92,
    pupilScale: 0.95,
    blushAlpha: 0.3,
  },
  whistle: {
    label: 'Apitando (Guarda)',
    mouth: 'whistle',
    browStyle: 'angry',
    eyeOpen: 0.95,
    pupilScale: 0.95,
    blushAlpha: 0.4,
  },
  sad: {
    label: 'Triste',
    mouth: 'frown',
    browStyle: 'worried',
    eyeOpen: 0.92,
    pupilScale: 1.05,
    blushAlpha: 0.4,
  },
  sleeping: {
    label: 'Dormindo',
    mouth: 'smallCalm',
    browStyle: 'neutral',
    eyeOpen: 0.0,
    pupilScale: 1.0,
    blushAlpha: 0.45,
  },
  tenderEmotional: {
    label: 'Emocionado / Terno',
    mouth: 'tenderSmile',
    browStyle: 'tender',
    eyeOpen: 0.90,
    pupilScale: 1.06,
    blushAlpha: 0.48,
  },
  squintRelief: {
    label: 'Semicerrado / Alívio ao Sol',
    mouth: 'slightSmile',
    browStyle: 'raised',
    eyeOpen: 0.46,
    pupilScale: 0.96,
    blushAlpha: 0.42,
  },
};

export const EXPRESSION_IDS = Object.keys(EXPRESSIONS);
