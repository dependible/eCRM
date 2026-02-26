// ============================================
// Scene 1: THE PROBLEM
// "What happens after the altar call?"
// Duration: ~16 seconds (480 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Img, staticFile, AbsoluteFill } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp } from '../lib/animations';

export const Scene1Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Image fade in with subtle zoom
  const imgOpacity = fadeIn(frame, 0, 2 * fps);
  const imgScale = interpolate(frame, [0, durationInFrames], [1.05, 1.15], {
    extrapolateRight: 'clamp',
  });

  // Dark overlay that intensifies
  const overlayOpacity = interpolate(frame, [0, 3 * fps], [0.4, 0.7], {
    extrapolateRight: 'clamp',
  });

  // Main question text
  const questionOpacity = fadeIn(frame, 2 * fps, 1.5 * fps);
  const questionY = slideUp(frame, 2 * fps, 1.5 * fps, 40);

  // Sub question
  const subOpacity = fadeIn(frame, 4 * fps, 1.5 * fps);
  const subY = slideUp(frame, 4 * fps, 1.5 * fps, 30);

  // Fade out at the end
  const exitOpacity = fadeOut(frame, durationInFrames - 1.5 * fps, 1.5 * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Background church image */}
      <AbsoluteFill style={{ opacity: imgOpacity * exitOpacity }}>
        <Img
          src={staticFile('images/church-congregation.png')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgScale})`,
          }}
          onError={() => {}}
        />
      </AbsoluteFill>

      {/* Dark gradient overlay */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg,
            rgba(5,5,8,${overlayOpacity * 0.9}) 0%,
            rgba(5,5,8,${overlayOpacity * 0.5}) 40%,
            rgba(5,5,8,${overlayOpacity * 0.95}) 100%)`,
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
        }}
      />

      {/* Text content */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 120px',
          opacity: exitOpacity,
        }}
      >
        {/* Main question */}
        <div
          style={{
            opacity: questionOpacity,
            transform: `translateY(${questionY}px)`,
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 72,
              fontWeight: 800,
              color: COLORS.textWhite,
              lineHeight: 1.2,
              letterSpacing: '-1px',
              textShadow: '0 4px 30px rgba(0,0,0,0.5)',
            }}
          >
            What happens after{' '}
            <span style={{ color: COLORS.brandPurpleLight }}>the altar call</span>?
          </h1>
        </div>

        {/* Sub question */}
        <div
          style={{
            opacity: subOpacity,
            transform: `translateY(${subY}px)`,
            textAlign: 'center',
            marginTop: 30,
          }}
        >
          <p
            style={{
              fontSize: 32,
              fontWeight: 400,
              color: COLORS.textGray,
              lineHeight: 1.6,
              textShadow: '0 2px 20px rgba(0,0,0,0.5)',
            }}
          >
            What happens when the excitement fades?
          </p>
        </div>
      </AbsoluteFill>

      {/* Subtle purple accent line at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${COLORS.brandPurple}, transparent)`,
          opacity: questionOpacity * exitOpacity * 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
