// ============================================
// Scene 4: THE SOLUTION - DEPENDIFY
// Dramatic brand reveal
// Duration: ~12 seconds (360 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, spring } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut } from '../lib/animations';

export const Scene4Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Logo reveal spring
  const logoScale = spring({
    frame,
    fps,
    delay: 1 * fps,
    config: { damping: 12, stiffness: 80, mass: 0.8 },
  });

  // Brand name reveal
  const nameOpacity = fadeIn(frame, 2 * fps, fps);
  const nameY = interpolate(frame, [2 * fps, 3 * fps], [30, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Tagline
  const taglineOpacity = fadeIn(frame, 4 * fps, fps);

  // Subtitle
  const subOpacity = fadeIn(frame, 5.5 * fps, fps);

  // Purple glow pulse
  const glowIntensity = interpolate(
    Math.sin((frame / fps) * Math.PI * 2 * 0.4),
    [-1, 1],
    [0.15, 0.35],
  );

  const exitOpacity = fadeOut(frame, durationInFrames - fps, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Animated purple glow background */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, ${COLORS.brandPurple}${Math.round(
            glowIntensity * 255,
          )
            .toString(16)
            .padStart(2, '0')} 0%, transparent 60%)`,
        }}
      />

      {/* Particle-like dots */}
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        const radius = 200 + Math.sin(frame * 0.02 + i) * 50;
        const x = 960 + Math.cos(angle + frame * 0.005) * radius;
        const y = 540 + Math.sin(angle + frame * 0.005) * radius;
        const opacity = interpolate(frame, [fps, 2 * fps], [0, 0.3], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 4,
              height: 4,
              borderRadius: '50%',
              backgroundColor: COLORS.brandPurpleLight,
              opacity: opacity * exitOpacity,
            }}
          />
        );
      })}

      {/* Center content */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: exitOpacity,
        }}
      >
        {/* Logo circle */}
        <div
          style={{
            transform: `scale(${logoScale})`,
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: `0 0 60px ${COLORS.brandPurpleGlow}, 0 0 120px ${COLORS.brandPurpleGlow}`,
            marginBottom: 30,
          }}
        >
          <span style={{ fontSize: 56, fontWeight: 900, color: 'white' }}>D</span>
        </div>

        {/* Brand name */}
        <div
          style={{
            opacity: nameOpacity,
            transform: `translateY(${nameY}px)`,
          }}
        >
          <h1
            style={{
              fontSize: 96,
              fontWeight: 900,
              color: COLORS.textWhite,
              letterSpacing: 6,
              margin: 0,
            }}
          >
            eCRM
          </h1>
        </div>

        {/* Tagline */}
        <div style={{ opacity: taglineOpacity, marginTop: 12 }}>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: COLORS.brandPurpleLight,
              letterSpacing: 5,
              textTransform: 'uppercase',
            }}
          >
            evangelism Convert Retention Management
          </span>
        </div>

        {/* Subtitle — company name */}
        <div style={{ opacity: subOpacity, marginTop: 20 }}>
          <span
            style={{
              fontSize: 16,
              color: COLORS.textMuted,
              fontWeight: 500,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            by Dependify · AI-Powered · Built for Churches
          </span>
        </div>

        {/* Accent line */}
        <div
          style={{
            marginTop: 40,
            width: interpolate(frame, [4 * fps, 5 * fps], [0, 200], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            height: 3,
            background: `linear-gradient(90deg, transparent, ${COLORS.brandPurple}, transparent)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
