// ============================================
// Scene 9: CALL TO ACTION
// "Every Soul Matters" - closing sequence
// Duration: ~8 seconds (240 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, Img, staticFile, spring } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, slideUp } from '../lib/animations';

export const Scene9CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Logo spring
  const logoScale = spring({
    frame,
    fps,
    delay: 0.5 * fps,
    config: { damping: 14, stiffness: 100, mass: 0.6 },
  });

  // Tagline
  const taglineOpacity = fadeIn(frame, 1.5 * fps, fps);
  const taglineY = slideUp(frame, 1.5 * fps, fps, 30);

  // CTA text
  const ctaOpacity = fadeIn(frame, 3 * fps, fps);
  const ctaY = slideUp(frame, 3 * fps, fps, 20);

  // Website
  const webOpacity = fadeIn(frame, 4.5 * fps, fps);

  // Glow pulse
  const glowIntensity = interpolate(
    Math.sin((frame / fps) * Math.PI * 2 * 0.5),
    [-1, 1],
    [0.2, 0.4],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Background image */}
      <AbsoluteFill style={{ opacity: 0.1 }}>
        <Img
          src={staticFile('images/celebration.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => {}}
        />
      </AbsoluteFill>

      {/* Purple glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(124,58,237,${glowIntensity}) 0%, transparent 55%)`,
        }}
      />

      {/* Dark overlay */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, transparent 30%, ${COLORS.bgDarker} 80%)`,
        }}
      />

      {/* Content */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* CTA message */}
        <div
          style={{
            opacity: ctaOpacity,
            transform: `translateY(${ctaY}px)`,
            textAlign: 'center',
            marginBottom: 50,
          }}
        >
          <span
            style={{
              fontSize: 36,
              color: COLORS.textGray,
              fontWeight: 400,
            }}
          >
            Don't let another soul slip through the cracks
          </span>
        </div>

        {/* Logo */}
        <div
          style={{
            transform: `scale(${logoScale})`,
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: `0 0 80px ${COLORS.brandPurpleGlow}, 0 0 160px ${COLORS.brandPurpleGlow}`,
            marginBottom: 24,
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 900, color: 'white' }}>D</span>
        </div>

        {/* Brand name */}
        <div
          style={{
            opacity: taglineOpacity,
            transform: `translateY(${taglineY}px)`,
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 72,
              fontWeight: 900,
              color: COLORS.textWhite,
              letterSpacing: 4,
              margin: '0 0 8px',
            }}
          >
            eCRM
          </h1>
          <div
            style={{
              fontSize: 18,
              color: COLORS.textMuted,
              fontWeight: 500,
              letterSpacing: 3,
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            by Dependify
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: COLORS.brandPurpleLight,
              letterSpacing: 8,
              textTransform: 'uppercase',
            }}
          >
            Every Soul Matters
          </div>
        </div>

        {/* Website / CTA button */}
        <div
          style={{
            opacity: webOpacity,
            marginTop: 50,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
              borderRadius: 16,
              padding: '18px 48px',
              boxShadow: `0 4px 30px ${COLORS.brandPurpleGlow}`,
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: 'white',
                letterSpacing: 1,
              }}
            >
              Get Started Today
            </span>
          </div>

          <span style={{ fontSize: 18, color: COLORS.textMuted }}>
            dependifyllc.com.ng
          </span>
        </div>
      </AbsoluteFill>

      {/* Bottom accent */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 4,
          background: `linear-gradient(90deg, transparent, ${COLORS.brandPurple}, transparent)`,
          opacity: webOpacity * 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
