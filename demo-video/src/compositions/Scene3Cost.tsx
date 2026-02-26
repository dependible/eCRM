// ============================================
// Scene 3: THE COST / FOMO
// Resources wasted, divine mandate unfulfilled
// Duration: ~32 seconds (960 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp, animatedCount } from '../lib/animations';

const COST_ITEMS = [
  { icon: '\uD83C\uDFDF\uFE0F', label: 'Crusade Venues', color: COLORS.warning },
  { icon: '\uD83D\uDCF0', label: 'Media Campaigns', color: COLORS.info },
  { icon: '\uD83D\uDE9A', label: 'Logistics', color: COLORS.brandPurpleLight },
  { icon: '\uD83D\uDCB0', label: 'Millions of Naira', color: COLORS.danger },
];

export const Scene3Cost: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitOpacity = fadeOut(frame, durationInFrames - 1.5 * fps, 1.5 * fps);

  // Phase transitions
  const phase2Start = 12 * fps;
  const phase3Start = 22 * fps;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Subtle red gradient background */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 120%, ${COLORS.danger}15 0%, transparent 60%)`,
        }}
      />

      {/* Phase 1: Resources invested (0-12s) */}
      {frame < phase2Start && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: exitOpacity,
          }}
        >
          <div
            style={{
              opacity: fadeIn(frame, 0.5 * fps, fps),
              marginBottom: 60,
            }}
          >
            <span
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: COLORS.textMuted,
                textTransform: 'uppercase',
                letterSpacing: 4,
              }}
            >
              Think about the resources invested
            </span>
          </div>

          {/* Cost items grid */}
          <div
            style={{
              display: 'flex',
              gap: 40,
              flexWrap: 'wrap',
              justifyContent: 'center',
              maxWidth: 1200,
            }}
          >
            {COST_ITEMS.map((item, i) => {
              const delay = 2 * fps + i * 15;
              const itemOpacity = fadeIn(frame, delay, fps);
              const itemY = slideUp(frame, delay, fps, 40);

              return (
                <div
                  key={i}
                  style={{
                    opacity: itemOpacity,
                    transform: `translateY(${itemY}px)`,
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${COLORS.borderSubtle}`,
                    borderRadius: 20,
                    padding: '40px 50px',
                    textAlign: 'center',
                    minWidth: 220,
                  }}
                >
                  <div style={{ fontSize: 56, marginBottom: 12 }}>{item.icon}</div>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 600,
                      color: item.color,
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* "And the vast majority walk away" */}
          <div
            style={{
              marginTop: 60,
              opacity: fadeIn(frame, 7 * fps, 1.5 * fps),
              transform: `translateY(${slideUp(frame, 7 * fps, 1.5 * fps, 20)}px)`,
            }}
          >
            <span
              style={{
                fontSize: 36,
                fontWeight: 700,
                color: COLORS.danger,
              }}
            >
              And the vast majority walk away
            </span>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 2: Stewardship crisis (12-22s) */}
      {frame >= phase2Start && frame < phase3Start && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 200px',
            opacity: exitOpacity,
          }}
        >
          <div
            style={{
              textAlign: 'center',
              opacity: fadeIn(frame, phase2Start + 0.5 * fps, fps),
              transform: `translateY(${slideUp(frame, phase2Start + 0.5 * fps, fps, 30)}px)`,
            }}
          >
            <div
              style={{
                fontSize: 28,
                color: COLORS.textGray,
                marginBottom: 30,
                fontWeight: 500,
              }}
            >
              This is not just a management problem
            </div>
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                color: COLORS.warning,
                lineHeight: 1.3,
                opacity: fadeIn(frame, phase2Start + 2 * fps, fps),
              }}
            >
              This is a{' '}
              <span style={{ color: COLORS.danger }}>Stewardship Crisis</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Phase 3: Divine mandate question (22s-end) */}
      {frame >= phase3Start && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 180px',
            opacity: exitOpacity,
          }}
        >
          {/* Purple glow background */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse at center, ${COLORS.brandPurple}10 0%, transparent 60%)`,
            }}
          />

          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                opacity: fadeIn(frame, phase3Start + 0.5 * fps, fps),
                transform: `translateY(${slideUp(frame, phase3Start + 0.5 * fps, fps, 30)}px)`,
                marginBottom: 50,
              }}
            >
              <span
                style={{
                  fontSize: 34,
                  color: COLORS.textGray,
                  fontStyle: 'italic',
                  lineHeight: 1.6,
                }}
              >
                Are we fulfilling God's divine instruction to
              </span>
            </div>

            <div
              style={{
                opacity: fadeIn(frame, phase3Start + 3 * fps, 1.5 * fps),
                transform: `scale(${interpolate(
                  frame,
                  [phase3Start + 3 * fps, phase3Start + 4.5 * fps],
                  [0.85, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
                )})`,
              }}
            >
              <span
                style={{
                  fontSize: 72,
                  fontWeight: 900,
                  color: COLORS.textWhite,
                  lineHeight: 1.2,
                }}
              >
                "Go and make{' '}
                <span
                  style={{
                    color: COLORS.brandPurpleLight,
                    textDecoration: 'underline',
                    textDecorationColor: COLORS.brandPurple,
                    textUnderlineOffset: 8,
                  }}
                >
                  disciples
                </span>
                "
              </span>
            </div>

            <div
              style={{
                marginTop: 40,
                opacity: fadeIn(frame, phase3Start + 6 * fps, fps),
                transform: `translateY(${slideUp(frame, phase3Start + 6 * fps, fps, 20)}px)`,
              }}
            >
              <span
                style={{
                  fontSize: 30,
                  color: COLORS.danger,
                  fontWeight: 600,
                }}
              >
                Or are we just making converts and losing them?
              </span>
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
