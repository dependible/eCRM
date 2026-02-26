// ============================================
// Shared Animation Helpers for Remotion
// ============================================
import { interpolate, spring } from 'remotion';

/**
 * Fade in from 0 to 1 over a given range of frames
 */
export function fadeIn(frame: number, startFrame: number, durationFrames: number) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Fade out from 1 to 0 over a given range of frames
 */
export function fadeOut(frame: number, startFrame: number, durationFrames: number) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Slide in from bottom
 */
export function slideUp(frame: number, startFrame: number, durationFrames: number, distance = 60) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Slide in from left
 */
export function slideRight(frame: number, startFrame: number, durationFrames: number, distance = 80) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [-distance, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Scale up from a small size
 */
export function scaleIn(frame: number, startFrame: number, durationFrames: number, from = 0.8) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [from, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Animated counter from 0 to target value
 */
export function animatedCount(
  frame: number,
  startFrame: number,
  durationFrames: number,
  targetValue: number,
) {
  const progress = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return Math.round(progress * targetValue);
}

/**
 * Spring animation helper
 */
export function springIn(frame: number, fps: number, delay = 0) {
  return spring({
    frame,
    fps,
    delay,
    config: {
      damping: 200,
      stiffness: 100,
      mass: 0.5,
    },
  });
}

/**
 * Typewriter text effect - returns how many characters to show
 */
export function typewriter(frame: number, startFrame: number, text: string, charsPerFrame = 1) {
  const elapsed = Math.max(0, frame - startFrame);
  const chars = Math.min(Math.floor(elapsed * charsPerFrame), text.length);
  return text.slice(0, chars);
}

/**
 * Pulsing glow effect
 */
export function pulseGlow(frame: number, fps: number, intensity = 0.3) {
  const cycle = Math.sin((frame / fps) * Math.PI * 2 * 0.5);
  return intensity + cycle * intensity * 0.5;
}

/**
 * Stagger delay for list items
 */
export function staggerDelay(index: number, delayPerItem = 8) {
  return index * delayPerItem;
}

/**
 * Progress bar animation from 0 to target percentage
 */
export function progressBar(
  frame: number,
  startFrame: number,
  durationFrames: number,
  targetPercent: number,
) {
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, targetPercent], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
