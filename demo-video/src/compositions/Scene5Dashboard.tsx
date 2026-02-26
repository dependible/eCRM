// ============================================
// Scene 5: DASHBOARD DEMO
// Showcasing the executive dashboard
// Duration: ~10 seconds (300 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, Img, staticFile } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp, animatedCount } from '../lib/animations';

// Mock stat cards data
const STAT_CARDS = [
  { label: 'Total Converts', value: 2847, icon: '\uD83D\uDC65', trend: '+12%', color: COLORS.brandPurple },
  { label: 'Health Score', value: 72, icon: '\u2764\uFE0F', trend: '+5%', color: COLORS.success, suffix: '%' },
  { label: 'Active Follow-ups', value: 184, icon: '\uD83D\uDCDE', trend: '+28%', color: COLORS.info },
  { label: 'At Risk', value: 43, icon: '\u26A0\uFE0F', trend: '-8%', color: COLORS.danger },
];

export const Scene5Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitOpacity = fadeOut(frame, durationInFrames - fps, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Background gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 30% 20%, ${COLORS.brandPurple}08 0%, transparent 50%)`,
        }}
      />

      <AbsoluteFill
        style={{
          padding: '60px 80px',
          opacity: exitOpacity,
        }}
      >
        {/* Scene label */}
        <div
          style={{
            opacity: fadeIn(frame, 0, fps),
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <span style={{ color: 'white', fontSize: 16, fontWeight: 900 }}>D</span>
          </div>
          <span style={{ color: COLORS.brandPurpleLight, fontSize: 16, fontWeight: 600, letterSpacing: 2 }}>
            eCRM DASHBOARD
          </span>
        </div>

        {/* Title */}
        <div
          style={{
            opacity: fadeIn(frame, 0.5 * fps, fps),
            transform: `translateY(${slideUp(frame, 0.5 * fps, fps, 20)}px)`,
            marginBottom: 40,
          }}
        >
          <h2 style={{ fontSize: 42, fontWeight: 700, color: COLORS.textWhite, margin: 0 }}>
            See every convert's journey{' '}
            <span style={{ color: COLORS.brandPurpleLight }}>at a glance</span>
          </h2>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'flex', gap: 24, marginBottom: 40 }}>
          {STAT_CARDS.map((card, i) => {
            const delay = fps + i * 8;
            const cardOpacity = fadeIn(frame, delay, 0.8 * fps);
            const cardY = slideUp(frame, delay, 0.8 * fps, 30);

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  opacity: cardOpacity,
                  transform: `translateY(${cardY}px)`,
                  background: COLORS.bgCard,
                  border: `1px solid ${COLORS.borderSubtle}`,
                  borderRadius: 16,
                  padding: '28px 24px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Top accent */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    backgroundColor: card.color,
                  }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <div style={{ fontSize: 14, color: COLORS.textMuted, marginBottom: 8, fontWeight: 500 }}>
                      {card.label}
                    </div>
                    <div style={{ fontSize: 40, fontWeight: 800, color: COLORS.textWhite, fontVariantNumeric: 'tabular-nums' }}>
                      {animatedCount(frame, delay + 10, fps, card.value).toLocaleString()}
                      {card.suffix || ''}
                    </div>
                  </div>
                  <span style={{ fontSize: 32 }}>{card.icon}</span>
                </div>

                <div
                  style={{
                    marginTop: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    color: card.trend.startsWith('+') ? COLORS.success : COLORS.danger,
                  }}
                >
                  {card.trend} this month
                </div>
              </div>
            );
          })}
        </div>

        {/* Real app screenshot — Retention Funnel */}
        <div
          style={{
            opacity: fadeIn(frame, 3 * fps, fps),
            transform: `translateY(${slideUp(frame, 3 * fps, fps, 20)}px)`,
            flex: 1,
            position: 'relative',
          }}
        >
          <div
            style={{
              borderRadius: 16,
              overflow: 'hidden',
              border: `1px solid ${COLORS.borderSubtle}`,
              boxShadow: `0 20px 60px rgba(0,0,0,0.5)`,
              height: 460,
            }}
          >
            <Img
              src={staticFile('images/screenshot-retention-funnel.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top left',
              }}
              onError={() => {}}
            />
          </div>

          {/* Floating callout badge */}
          <div
            style={{
              opacity: fadeIn(frame, 5 * fps, fps),
              position: 'absolute',
              bottom: 20,
              right: 20,
              background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
              borderRadius: 14,
              padding: '14px 22px',
              boxShadow: `0 8px 32px ${COLORS.brandPurpleGlow}`,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: 1, textTransform: 'uppercase' }}>
                Overall Retention
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'white' }}>38%</div>
            </div>
            <div
              style={{
                width: 1,
                height: 40,
                backgroundColor: 'rgba(255,255,255,0.2)',
              }}
            />
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: 1, textTransform: 'uppercase' }}>
                At Risk
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#FCA5A5' }}>23</div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
