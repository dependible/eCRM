// ============================================
// Scene 6: CONVERT MANAGEMENT
// 8-stage Kanban pipeline demo
// Duration: ~18 seconds (540 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp } from '../lib/animations';

const STAGES = [
  { name: 'New', count: 28, color: '#60A5FA' },
  { name: 'In Follow-up', count: 45, color: '#818CF8' },
  { name: 'In Classes', count: 38, color: COLORS.brandPurple },
  { name: 'In Department', count: 22, color: '#A78BFA' },
  { name: 'In Fellowship', count: 31, color: '#C084FC' },
  { name: 'Established', count: 156, color: COLORS.success },
  { name: 'Inactive', count: 12, color: COLORS.warning },
  { name: 'Transferred', count: 5, color: COLORS.textMuted },
];

const SAMPLE_CONVERTS = [
  { name: 'Grace A.', health: 85, stage: 0 },
  { name: 'John O.', health: 72, stage: 0 },
  { name: 'Fatima H.', health: 65, stage: 1 },
  { name: 'David E.', health: 91, stage: 1 },
  { name: 'Blessing I.', health: 78, stage: 2 },
];

export const Scene6ConvertMgmt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitOpacity = fadeOut(frame, durationInFrames - fps, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 70% 30%, ${COLORS.brandPurple}06 0%, transparent 50%)`,
        }}
      />

      <AbsoluteFill style={{ padding: '50px 60px', opacity: exitOpacity }}>
        {/* Header */}
        <div
          style={{
            opacity: fadeIn(frame, 0, fps),
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 30,
          }}
        >
          <div>
            <span
              style={{
                fontSize: 16,
                color: COLORS.brandPurpleLight,
                fontWeight: 600,
                letterSpacing: 2,
                textTransform: 'uppercase',
              }}
            >
              Convert Pipeline
            </span>
            <h2 style={{ fontSize: 38, fontWeight: 700, color: COLORS.textWhite, margin: '8px 0 0' }}>
              Eight Stages of Spiritual Growth
            </h2>
          </div>
          <div
            style={{
              opacity: fadeIn(frame, fps, fps),
              background: COLORS.bgCard,
              border: `1px solid ${COLORS.borderSubtle}`,
              borderRadius: 12,
              padding: '12px 20px',
              fontSize: 14,
              color: COLORS.textGray,
            }}
          >
            Total: <span style={{ color: COLORS.textWhite, fontWeight: 700, fontSize: 18 }}>337</span>{' '}
            converts
          </div>
        </div>

        {/* Kanban pipeline */}
        <div style={{ display: 'flex', gap: 12, flex: 1 }}>
          {STAGES.map((stage, i) => {
            const delay = 0.8 * fps + i * 6;
            const colOpacity = fadeIn(frame, delay, 0.8 * fps);
            const colY = slideUp(frame, delay, 0.8 * fps, 40);

            // Progress arrow between stages
            const showArrow = i < STAGES.length - 1;
            const arrowOpacity = fadeIn(frame, delay + 15, 0.5 * fps);

            // Cards inside this column
            const stageConverts = SAMPLE_CONVERTS.filter((c) => c.stage === i);

            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{
                    opacity: colOpacity,
                    transform: `translateY(${colY}px)`,
                    flex: 1,
                  }}
                >
                  {/* Column header */}
                  <div
                    style={{
                      background: COLORS.bgCard,
                      border: `1px solid ${COLORS.borderSubtle}`,
                      borderTop: `3px solid ${stage.color}`,
                      borderRadius: '12px 12px 0 0',
                      padding: '14px 12px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600, color: stage.color, marginBottom: 4 }}>
                      {stage.name}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.textWhite }}>
                      {stage.count}
                    </div>
                  </div>

                  {/* Column body */}
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: `1px solid ${COLORS.borderSubtle}`,
                      borderTop: 'none',
                      borderRadius: '0 0 12px 12px',
                      padding: 8,
                      flex: 1,
                      minHeight: 400,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {stageConverts.map((convert, j) => {
                      const cardDelay = delay + 20 + j * 8;
                      const cardOpacity = fadeIn(frame, cardDelay, 0.5 * fps);

                      return (
                        <div
                          key={j}
                          style={{
                            opacity: cardOpacity,
                            background: COLORS.bgCard,
                            border: `1px solid ${COLORS.borderSubtle}`,
                            borderRadius: 8,
                            padding: '10px 10px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: COLORS.textLight,
                              marginBottom: 6,
                            }}
                          >
                            {convert.name}
                          </div>
                          {/* Health bar */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div
                              style={{
                                flex: 1,
                                height: 4,
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                borderRadius: 2,
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  width: `${interpolate(frame, [cardDelay, cardDelay + fps], [0, convert.health], {
                                    extrapolateLeft: 'clamp',
                                    extrapolateRight: 'clamp',
                                  })}%`,
                                  height: '100%',
                                  backgroundColor:
                                    convert.health >= 80
                                      ? COLORS.success
                                      : convert.health >= 60
                                      ? COLORS.warning
                                      : COLORS.danger,
                                  borderRadius: 2,
                                }}
                              />
                            </div>
                            <span
                              style={{
                                fontSize: 10,
                                color: COLORS.textMuted,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {convert.health}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {/* Placeholder cards */}
                    {stageConverts.length === 0 &&
                      Array.from({ length: Math.min(stage.count, 3) }).map((_, j) => (
                        <div
                          key={`placeholder-${j}`}
                          style={{
                            opacity: fadeIn(frame, delay + 20 + j * 5, 0.3 * fps) * 0.3,
                            background: COLORS.bgCard,
                            border: `1px solid ${COLORS.borderSubtle}`,
                            borderRadius: 8,
                            padding: 10,
                            height: 50,
                          }}
                        />
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
