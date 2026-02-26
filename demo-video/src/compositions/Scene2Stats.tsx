// ============================================
// Scene 2: THE STATISTICS
// 43,000 → 1,800 established (96% dropout)
// 4,000 names → follow-up team collapsed
// Duration: ~46 seconds (1380 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, Img, staticFile } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp, animatedCount, springIn } from '../lib/animations';

export const Scene2Stats: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Phase 1: The big stat (0-18s)
  const phase1Active = frame < 18 * fps;
  // Phase 2: The pastor story (18s-end)
  const phase2Start = 18 * fps;

  const exitOpacity = fadeOut(frame, durationInFrames - 1.5 * fps, 1.5 * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Subtle background image */}
      <AbsoluteFill style={{ opacity: 0.12 }}>
        <Img
          src={staticFile('images/empty-chairs.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={() => {}}
        />
      </AbsoluteFill>

      {/* Dark overlay */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, ${COLORS.bgDarker}ee 0%, ${COLORS.bgDarker} 100%)`,
        }}
      />

      {/* Phase 1: The 43,000 → 1,800 stat */}
      {phase1Active && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: exitOpacity,
          }}
        >
          {/* Location label */}
          <div
            style={{
              opacity: fadeIn(frame, 0.5 * fps, fps),
              transform: `translateY(${slideUp(frame, 0.5 * fps, fps, 20)}px)`,
              marginBottom: 20,
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 600,
                color: COLORS.brandPurpleLight,
                textTransform: 'uppercase',
                letterSpacing: 4,
              }}
            >
              One of the Biggest Churches in Abuja
            </span>
          </div>

          {/* Main stat container */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 60,
              opacity: fadeIn(frame, 1.5 * fps, fps),
            }}
          >
            {/* Registered */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 120,
                  fontWeight: 900,
                  color: COLORS.textWhite,
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {animatedCount(frame, 2 * fps, 3 * fps, 43000).toLocaleString()}
              </div>
              <div
                style={{
                  fontSize: 24,
                  color: COLORS.textGray,
                  marginTop: 10,
                  fontWeight: 500,
                }}
              >
                Registered as New Converts
              </div>
            </div>

            {/* Arrow */}
            <div
              style={{
                opacity: fadeIn(frame, 5 * fps, fps),
                fontSize: 80,
                color: COLORS.danger,
              }}
            >
              {'\u2192'}
            </div>

            {/* Established */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 120,
                  fontWeight: 900,
                  color: COLORS.danger,
                  lineHeight: 1,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {animatedCount(frame, 6 * fps, 2 * fps, 1800).toLocaleString()}
              </div>
              <div
                style={{
                  fontSize: 24,
                  color: COLORS.textGray,
                  marginTop: 10,
                  fontWeight: 500,
                }}
              >
                Were Established
              </div>
            </div>
          </div>

          {/* Dropout rate */}
          <div
            style={{
              marginTop: 60,
              opacity: fadeIn(frame, 9 * fps, fps),
              transform: `translateY(${slideUp(frame, 9 * fps, fps, 20)}px)`,
              textAlign: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
              <span
                style={{
                  fontSize: 80,
                  fontWeight: 900,
                  color: COLORS.danger,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {animatedCount(frame, 9.5 * fps, 1.5 * fps, 96)}%
              </span>
              <span
                style={{
                  fontSize: 36,
                  fontWeight: 600,
                  color: COLORS.dangerLight,
                }}
              >
                Dropout Rate
              </span>
            </div>
          </div>

          {/* Visual bar showing the loss */}
          <div
            style={{
              marginTop: 40,
              width: 800,
              opacity: fadeIn(frame, 11 * fps, fps),
            }}
          >
            <div
              style={{
                width: '100%',
                height: 16,
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              {/* Lost portion (red) */}
              <div
                style={{
                  width: `${interpolate(frame, [11.5 * fps, 13 * fps], [0, 96], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })}%`,
                  height: '100%',
                  backgroundColor: COLORS.danger,
                  borderRadius: 8,
                  position: 'relative',
                }}
              >
                {/* Established portion (green) at the end */}
                <div
                  style={{
                    position: 'absolute',
                    right: -4,
                    top: 0,
                    width: `${(4 / 96) * 100}%`,
                    minWidth: 30,
                    height: '100%',
                    backgroundColor: COLORS.success,
                    borderRadius: 8,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 8,
                fontSize: 14,
                color: COLORS.textMuted,
              }}
            >
              <span style={{ color: COLORS.danger }}>41,200 lost</span>
              <span style={{ color: COLORS.success }}>1,800 established</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 2: The Pastor's Story */}
      {!phase1Active && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 160px',
            opacity: exitOpacity,
          }}
        >
          {/* Background image */}
          <AbsoluteFill style={{ opacity: fadeIn(frame, phase2Start, fps) * 0.15 }}>
            <Img
              src={staticFile('images/pastor-worried.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={() => {}}
            />
          </AbsoluteFill>
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse at center, ${COLORS.bgDarker}dd 0%, ${COLORS.bgDarker} 100%)`,
            }}
          />

          {/* Quote card */}
          <div
            style={{
              opacity: fadeIn(frame, phase2Start + 0.5 * fps, fps),
              transform: `translateY(${slideUp(frame, phase2Start + 0.5 * fps, fps, 30)}px)`,
              background: 'rgba(255,255,255,0.03)',
              border: `1px solid ${COLORS.borderSubtle}`,
              borderRadius: 24,
              padding: '60px 80px',
              maxWidth: 1000,
              position: 'relative',
            }}
          >
            {/* Quote mark */}
            <div
              style={{
                position: 'absolute',
                top: 20,
                left: 40,
                fontSize: 120,
                color: COLORS.brandPurple,
                opacity: 0.3,
                fontFamily: 'Georgia, serif',
                lineHeight: 1,
              }}
            >
              {'\u201C'}
            </div>

            {/* 4,000 names stat */}
            <div style={{ textAlign: 'center', marginBottom: 30 }}>
              <span
                style={{
                  fontSize: 80,
                  fontWeight: 900,
                  color: COLORS.warning,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {animatedCount(frame, phase2Start + 1.5 * fps, 2 * fps, 4000).toLocaleString()}
              </span>
              <span style={{ fontSize: 28, color: COLORS.textGray, marginLeft: 16 }}>
                names after a programme
              </span>
            </div>

            {/* Story progression */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {[
                { text: 'He formed a follow-up team', delay: 4 },
                { text: 'Soon he was following up the follow-up team', delay: 7 },
                { text: 'Today, when he sends messages...', delay: 10 },
              ].map((item, i) => {
                const itemOpacity = fadeIn(frame, phase2Start + item.delay * fps, fps);
                return (
                  <div
                    key={i}
                    style={{
                      opacity: itemOpacity,
                      transform: `translateX(${interpolate(
                        frame,
                        [phase2Start + item.delay * fps, phase2Start + (item.delay + 1) * fps],
                        [-20, 0],
                        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                      )}px)`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: i === 2 ? COLORS.danger : COLORS.brandPurpleLight,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 28,
                        color: i === 2 ? COLORS.dangerLight : COLORS.textLight,
                        fontWeight: i === 2 ? 600 : 400,
                      }}
                    >
                      {item.text}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* "No one responds" - dramatic reveal */}
            <div
              style={{
                marginTop: 40,
                textAlign: 'center',
                opacity: fadeIn(frame, phase2Start + 14 * fps, fps),
                transform: `scale(${interpolate(
                  frame,
                  [phase2Start + 14 * fps, phase2Start + 15 * fps],
                  [0.9, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                )})`,
              }}
            >
              <span
                style={{
                  fontSize: 48,
                  fontWeight: 800,
                  color: COLORS.danger,
                  textTransform: 'uppercase',
                  letterSpacing: 2,
                }}
              >
                No one responds
              </span>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
