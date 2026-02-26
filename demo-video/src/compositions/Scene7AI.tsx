// ============================================
// Scene 7: AI VOICE CALLS — THE HERO FEATURE
// "Nobody calls. We do. Automatically."
// Duration: ~22 seconds (660 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp } from '../lib/animations';

const TRANSCRIPT = [
  {
    speaker: 'AI',
    text: 'Good evening Tunde, this is your church calling through eCRM. How have you been since last Sunday?',
  },
  {
    speaker: 'Tunde',
    text: "I've been struggling honestly. Work has been really hard and I haven't been able to make it to fellowship...",
  },
  {
    speaker: 'AI',
    text: "I'm so sorry to hear that. Pastor Emmanuel has been asking after you personally. Can we pray with you right now?",
  },
  {
    speaker: 'Tunde',
    text: "Yes please... I really needed this call. I didn't think anyone would even notice I was gone.",
  },
];

const AFTERMATH = [
  {
    icon: '📝',
    title: 'Transcript Saved',
    desc: 'Full call transcript stored & searchable in the convert profile',
    color: COLORS.info,
  },
  {
    icon: '🧠',
    title: 'Sentiment Analysed',
    desc: 'AI reads emotional tone — flags converts who need urgent support',
    color: COLORS.warning,
  },
  {
    icon: '🔔',
    title: 'Worker Notified',
    desc: 'The right worker alerted instantly with context from the call',
    color: COLORS.success,
  },
  {
    icon: '📅',
    title: 'Visit Scheduled',
    desc: 'A follow-up visit task auto-created and assigned to a mentor',
    color: COLORS.brandPurple,
  },
  {
    icon: '📊',
    title: 'Health Score Updated',
    desc: "Convert's 6-factor health score recalculated in real time",
    color: COLORS.brandPurpleLight,
  },
  {
    icon: '🔄',
    title: 'Next Call Scheduled',
    desc: 'AI picks the optimal time for the next automated call',
    color: '#94A3B8',
  },
];

// Animated waveform bar
const WaveBar: React.FC<{ frame: number; index: number; active: boolean }> = ({
  frame,
  index,
  active,
}) => {
  const height = active
    ? interpolate(
        (frame + index * 7) % 30,
        [0, 8, 15, 22, 30],
        [6, 34, 54, 26, 6],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
      )
    : 6;
  return (
    <div
      style={{
        width: 5,
        height,
        backgroundColor: index % 3 === 0 ? COLORS.brandPurpleLight : COLORS.brandPurple,
        borderRadius: 3,
        opacity: active ? 0.9 : 0.2,
      }}
    />
  );
};

export const Scene7AI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitOpacity = fadeOut(frame, durationInFrames - fps, fps);

  // Phase start frames
  const callStart = Math.round(3 * fps);    // 3s — call demo begins
  const afterStart = Math.round(16 * fps);  // 16s — aftermath cascade

  // Hook opacity: fade in then out as call starts
  const hookOpacity =
    frame < callStart
      ? fadeIn(frame, 0, fps)
      : interpolate(frame, [callStart - 0.4 * fps, callStart + 0.2 * fps], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  // Pulse ring animation
  const pulseRadius = interpolate(frame % (2 * fps), [0, fps], [70, 130], {
    extrapolateRight: 'clamp',
  });
  const pulseOpacity = interpolate(frame % (2 * fps), [0, fps], [0.3, 0], {
    extrapolateRight: 'clamp',
  });

  // Sentiment appears 1.5s after 2nd transcript line
  const sentimentStart = callStart + Math.round(4.7 * fps) + Math.round(1.5 * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Background glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 30% 50%, ${COLORS.brandPurple}12 0%, transparent 65%)`,
        }}
      />

      {/* ─── HOOK: "Nobody actually calls." (0–3s) ─── */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: hookOpacity * exitOpacity,
          padding: '0 140px',
          textAlign: 'center',
        }}
      >
        <div style={{ opacity: fadeIn(frame, 0, 0.8 * fps) }}>
          <div
            style={{
              fontSize: 15,
              color: COLORS.brandPurpleLight,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: 'uppercase',
              marginBottom: 28,
            }}
          >
            The Weakest Link in Church Follow-Up
          </div>
          <h2
            style={{
              fontSize: 68,
              fontWeight: 900,
              color: COLORS.textWhite,
              lineHeight: 1.15,
              margin: '0 0 28px',
            }}
          >
            Nobody{' '}
            <span style={{ color: COLORS.danger }}>actually calls.</span>
          </h2>
          <p
            style={{
              fontSize: 26,
              color: COLORS.textGray,
              fontWeight: 400,
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            Messages get ignored. Visits get rescheduled.
            <br />
            But a real voice call breaks through every single time.
          </p>
        </div>
      </AbsoluteFill>

      {/* ─── PHASE 1: LIVE AI CALL DEMO (3s–16s) ─── */}
      {frame >= callStart && frame < afterStart && (
        <AbsoluteFill style={{ padding: '50px 80px', opacity: exitOpacity }}>
          {/* Header label */}
          <div style={{ opacity: fadeIn(frame, callStart, 0.8 * fps), marginBottom: 8 }}>
            <span
              style={{
                fontSize: 13,
                color: COLORS.brandPurpleLight,
                fontWeight: 700,
                letterSpacing: 3,
                textTransform: 'uppercase',
              }}
            >
              eCRM — AI Voice Call Engine · Core Feature
            </span>
          </div>
          <div
            style={{
              opacity: fadeIn(frame, callStart + 0.4 * fps, fps),
              transform: `translateY(${slideUp(frame, callStart + 0.4 * fps, fps, 20)}px)`,
              marginBottom: 36,
            }}
          >
            <h2 style={{ fontSize: 42, fontWeight: 800, color: COLORS.textWhite, margin: 0 }}>
              eCRM calls them.{' '}
              <span style={{ color: COLORS.brandPurpleLight }}>Every time. Automatically.</span>
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
            {/* ── Left: Phone card + pills ── */}
            <div
              style={{
                opacity: fadeIn(frame, callStart + fps, fps),
                flex: '0 0 264px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
              }}
            >
              {/* Phone card */}
              <div
                style={{
                  background: COLORS.bgCard,
                  border: `1px solid ${COLORS.borderSubtle}`,
                  borderRadius: 24,
                  padding: '26px 28px',
                  width: '100%',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Pulsing ring */}
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: pulseRadius,
                    height: pulseRadius,
                    borderRadius: '50%',
                    backgroundColor: `rgba(124,58,237,${pulseOpacity})`,
                    pointerEvents: 'none',
                  }}
                />
                <div style={{ fontSize: 50, marginBottom: 10 }}>📞</div>
                <div
                  style={{
                    fontSize: 11,
                    color: COLORS.textMuted,
                    marginBottom: 4,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                  }}
                >
                  AI Calling
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.textWhite }}>
                  Tunde Adeyemi
                </div>
                <div
                  style={{
                    marginTop: 8,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    background: `${COLORS.success}20`,
                    color: COLORS.success,
                    fontSize: 11,
                    fontWeight: 700,
                    padding: '3px 12px',
                    borderRadius: 20,
                    letterSpacing: 1,
                  }}
                >
                  <span style={{ fontSize: 7 }}>●</span> LIVE
                </div>
                {/* Waveform */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    marginTop: 16,
                    height: 56,
                  }}
                >
                  {Array.from({ length: 18 }).map((_, i) => (
                    <WaveBar
                      key={i}
                      frame={frame}
                      index={i}
                      active={frame >= callStart + fps}
                    />
                  ))}
                </div>
              </div>

              {/* Auto-action pills */}
              {[
                { label: '🎙 Natural AI Voice', delay: callStart + Math.round(2 * fps) },
                { label: '📝 Auto-Transcribed', delay: callStart + Math.round(3 * fps) },
                { label: '🧠 Sentiment Detected', delay: callStart + Math.round(4 * fps) },
                { label: '🔔 Worker Alerted', delay: callStart + Math.round(5 * fps) },
              ].map((pill, i) => (
                <div
                  key={i}
                  style={{
                    opacity: fadeIn(frame, pill.delay, Math.round(0.6 * fps)),
                    background: COLORS.bgCard,
                    border: `1px solid ${COLORS.borderSubtle}`,
                    borderRadius: 10,
                    padding: '9px 16px',
                    width: '100%',
                    textAlign: 'center',
                    fontSize: 13,
                    color: COLORS.textGray,
                    fontWeight: 500,
                  }}
                >
                  {pill.label}
                </div>
              ))}
            </div>

            {/* ── Right: Live transcript ── */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  opacity: fadeIn(frame, callStart + Math.round(1.5 * fps), fps),
                  fontSize: 12,
                  color: COLORS.textMuted,
                  fontWeight: 600,
                  letterSpacing: 2,
                  textTransform: 'uppercase',
                  marginBottom: 16,
                }}
              >
                Live Call Transcript
              </div>

              {TRANSCRIPT.map((line, i) => {
                const lineDelay = callStart + Math.round((2.5 + i * 2.4) * fps);
                return (
                  <div
                    key={i}
                    style={{
                      opacity: fadeIn(frame, lineDelay, Math.round(0.7 * fps)),
                      transform: `translateY(${slideUp(frame, lineDelay, Math.round(0.7 * fps), 14)}px)`,
                      marginBottom: 13,
                      display: 'flex',
                      gap: 10,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        flexShrink: 0,
                        width: 58,
                        padding: '3px 0',
                        textAlign: 'center',
                        fontSize: 10,
                        fontWeight: 700,
                        borderRadius: 6,
                        background:
                          line.speaker === 'AI'
                            ? `${COLORS.brandPurple}30`
                            : `${COLORS.info}20`,
                        color:
                          line.speaker === 'AI' ? COLORS.brandPurpleLight : COLORS.info,
                        letterSpacing: 1,
                      }}
                    >
                      {line.speaker === 'AI' ? '🤖 AI' : '👤 ' + line.speaker}
                    </div>
                    <div
                      style={{
                        background:
                          line.speaker === 'AI' ? COLORS.bgCard : `${COLORS.info}10`,
                        border: `1px solid ${
                          line.speaker === 'AI'
                            ? COLORS.borderSubtle
                            : COLORS.info + '30'
                        }`,
                        borderRadius: 12,
                        padding: '11px 15px',
                        fontSize: 14,
                        color: COLORS.textGray,
                        lineHeight: 1.5,
                      }}
                    >
                      {line.text}
                    </div>
                  </div>
                );
              })}

              {/* Sentiment + Alert badges */}
              <div
                style={{
                  opacity: fadeIn(frame, sentimentStart, Math.round(0.8 * fps)),
                  transform: `translateY(${slideUp(frame, sentimentStart, Math.round(0.8 * fps), 14)}px)`,
                  marginTop: 10,
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    background: `${COLORS.warning}20`,
                    border: `1px solid ${COLORS.warning}50`,
                    borderRadius: 10,
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 20 }}>😔</span>
                  <div>
                    <div style={{ fontSize: 12, color: COLORS.warning, fontWeight: 700 }}>
                      Emotional Support Detected
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                      Sentiment: distressed · Engagement: low
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    background: `${COLORS.success}15`,
                    border: `1px solid ${COLORS.success}40`,
                    borderRadius: 10,
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 20 }}>🔔</span>
                  <div>
                    <div style={{ fontSize: 12, color: COLORS.success, fontWeight: 700 }}>
                      Worker Alerted
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                      Pastor Emmanuel notified instantly
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ─── PHASE 2: AFTERMATH CASCADE (16s–22s) ─── */}
      {frame >= afterStart && (
        <AbsoluteFill style={{ padding: '50px 80px', opacity: exitOpacity }}>
          <div style={{ opacity: fadeIn(frame, afterStart, Math.round(0.8 * fps)), marginBottom: 8 }}>
            <span
              style={{
                fontSize: 13,
                color: COLORS.brandPurpleLight,
                fontWeight: 700,
                letterSpacing: 3,
                textTransform: 'uppercase',
              }}
            >
              After Every Call — Fully Automatic
            </span>
          </div>
          <div
            style={{
              opacity: fadeIn(frame, afterStart + Math.round(0.4 * fps), fps),
              transform: `translateY(${slideUp(frame, afterStart + Math.round(0.4 * fps), fps, 20)}px)`,
              marginBottom: 36,
            }}
          >
            <h2 style={{ fontSize: 42, fontWeight: 800, color: COLORS.textWhite, margin: 0 }}>
              One call.{' '}
              <span style={{ color: COLORS.brandPurpleLight }}>A full chain of care.</span>
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 18,
            }}
          >
            {AFTERMATH.map((item, i) => {
              const delay = afterStart + Math.round((fps + i * 8));
              return (
                <div
                  key={i}
                  style={{
                    opacity: fadeIn(frame, delay, Math.round(0.8 * fps)),
                    transform: `translateY(${slideUp(frame, delay, Math.round(0.8 * fps), 24)}px)`,
                    background:
                      i === 0
                        ? `linear-gradient(135deg, ${item.color}18, ${COLORS.bgCard})`
                        : COLORS.bgCard,
                    border: `1px solid ${i === 0 ? item.color + '50' : COLORS.borderSubtle}`,
                    borderRadius: 16,
                    padding: '22px 20px',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: -16,
                      right: -16,
                      width: 70,
                      height: 70,
                      borderRadius: '50%',
                      background: `${item.color}15`,
                      filter: 'blur(16px)',
                    }}
                  />
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{item.icon}</div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      color: item.color,
                      marginBottom: 6,
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: COLORS.textGray, lineHeight: 1.5 }}>
                    {item.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
