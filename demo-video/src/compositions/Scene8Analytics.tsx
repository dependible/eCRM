// ============================================
// Scene 8: ANALYTICS
// Real app screenshots — Communication Analytics + Source Effectiveness
// Duration: ~12 seconds (360 frames)
// ============================================
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill, Img, staticFile } from 'remotion';
import { COLORS } from '../lib/constants';
import { fadeIn, fadeOut, slideUp } from '../lib/animations';

export const Scene8Analytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const exitOpacity = fadeOut(frame, durationInFrames - fps, fps);

  const phase2Start = Math.round(6 * fps);

  // Phase 1: Communication Analytics (0–6s)
  const phase1Opacity = frame < phase2Start
    ? 1
    : interpolate(frame, [phase2Start, phase2Start + Math.round(0.4 * fps)], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  // Phase 2: Source Effectiveness (6–12s)
  const phase2Opacity = fadeIn(frame, phase2Start, Math.round(0.5 * fps));

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 40% 60%, ${COLORS.brandPurple}08 0%, transparent 50%)`,
        }}
      />

      {/* ─── PHASE 1: Communication Analytics ─── */}
      <AbsoluteFill
        style={{
          padding: '52px 80px',
          opacity: phase1Opacity * exitOpacity,
        }}
      >
        {/* Header */}
        <div style={{ opacity: fadeIn(frame, 0, fps), marginBottom: 6 }}>
          <span
            style={{
              fontSize: 14,
              color: COLORS.brandPurpleLight,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            Analytics & Insights
          </span>
        </div>
        <div
          style={{
            opacity: fadeIn(frame, Math.round(0.3 * fps), fps),
            transform: `translateY(${slideUp(frame, Math.round(0.3 * fps), fps, 18)}px)`,
            marginBottom: 28,
          }}
        >
          <h2 style={{ fontSize: 38, fontWeight: 700, color: COLORS.textWhite, margin: 0 }}>
            Track what{' '}
            <span style={{ color: COLORS.brandPurpleLight }}>truly matters</span>
            {' '}— Communication Analytics
          </h2>
        </div>

        {/* Screenshot with stats callouts */}
        <div
          style={{
            opacity: fadeIn(frame, fps, Math.round(0.8 * fps)),
            transform: `translateY(${slideUp(frame, fps, Math.round(0.8 * fps), 20)}px)`,
            flex: 1,
            position: 'relative',
          }}
        >
          {/* Screenshot */}
          <div
            style={{
              borderRadius: 16,
              overflow: 'hidden',
              border: `1px solid ${COLORS.borderSubtle}`,
              boxShadow: `0 20px 60px rgba(0,0,0,0.5)`,
              height: 540,
              position: 'relative',
            }}
          >
            <Img
              src={staticFile('images/screenshot-communication-analytics.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top left',
              }}
              onError={() => {}}
            />
          </div>

          {/* Overlay badges */}
          <div
            style={{
              opacity: fadeIn(frame, Math.round(2.5 * fps), Math.round(0.7 * fps)),
              position: 'absolute',
              top: 16,
              right: -12,
              background: `linear-gradient(135deg, ${COLORS.brandPurple}, ${COLORS.brandPurpleDark})`,
              borderRadius: 12,
              padding: '12px 20px',
              boxShadow: `0 8px 24px ${COLORS.brandPurpleGlow}`,
            }}
          >
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 1, textTransform: 'uppercase' }}>
              Best Channel
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>WhatsApp</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>45.4% response rate</div>
          </div>

          <div
            style={{
              opacity: fadeIn(frame, Math.round(3.5 * fps), Math.round(0.7 * fps)),
              position: 'absolute',
              bottom: 24,
              right: -12,
              background: COLORS.bgCard,
              border: `1px solid ${COLORS.borderSubtle}`,
              borderRadius: 12,
              padding: '12px 20px',
            }}
          >
            <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase' }}>
              Voice AI Response
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.success }}>46.2%</div>
            <div style={{ fontSize: 12, color: COLORS.textMuted }}>Highest of all channels</div>
          </div>
        </div>
      </AbsoluteFill>

      {/* ─── PHASE 2: Source Effectiveness ─── */}
      <AbsoluteFill
        style={{
          padding: '52px 80px',
          opacity: phase2Opacity * exitOpacity,
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 6 }}>
          <span
            style={{
              fontSize: 14,
              color: COLORS.brandPurpleLight,
              fontWeight: 700,
              letterSpacing: 3,
              textTransform: 'uppercase',
            }}
          >
            Analytics & Insights
          </span>
        </div>
        <div
          style={{
            transform: `translateY(${slideUp(frame, phase2Start, fps, 18)}px)`,
            marginBottom: 28,
          }}
        >
          <h2 style={{ fontSize: 38, fontWeight: 700, color: COLORS.textWhite, margin: 0 }}>
            Know your best{' '}
            <span style={{ color: COLORS.brandPurpleLight }}>growth sources</span>
          </h2>
        </div>

        {/* Screenshot */}
        <div
          style={{
            transform: `translateY(${slideUp(frame, phase2Start + Math.round(0.3 * fps), fps, 20)}px)`,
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
              height: 540,
              position: 'relative',
            }}
          >
            <Img
              src={staticFile('images/screenshot-source-effectiveness.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top left',
              }}
              onError={() => {}}
            />
          </div>

          {/* Overlay badge */}
          <div
            style={{
              opacity: fadeIn(frame, phase2Start + Math.round(2 * fps), Math.round(0.7 * fps)),
              position: 'absolute',
              top: 16,
              right: -12,
              background: `linear-gradient(135deg, ${COLORS.success}, #059669)`,
              borderRadius: 12,
              padding: '12px 20px',
              boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
            }}
          >
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: 1, textTransform: 'uppercase' }}>
              Top Retention Source
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>Referral</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>89% retention rate</div>
          </div>

          <div
            style={{
              opacity: fadeIn(frame, phase2Start + Math.round(3 * fps), Math.round(0.7 * fps)),
              position: 'absolute',
              bottom: 24,
              right: -12,
              background: COLORS.bgCard,
              border: `1px solid ${COLORS.borderSubtle}`,
              borderRadius: 12,
              padding: '12px 20px',
            }}
          >
            <div style={{ fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: 'uppercase' }}>
              Overall Retention
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.brandPurpleLight }}>75%</div>
            <div style={{ fontSize: 12, color: COLORS.success }}>↑ +12% with eCRM</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
