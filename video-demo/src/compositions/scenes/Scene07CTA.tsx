import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export const Scene07CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });

  const messageOpacity = interpolate(frame, [30, 70], [0, 1], { extrapolateRight: "clamp" });
  const messageTranslateY = interpolate(frame, [30, 70], [30, 0], { extrapolateRight: "clamp" });

  const ctaOpacity = interpolate(frame, [100, 140], [0, 1], { extrapolateRight: "clamp" });
  const ctaScale = spring({ frame: frame - 100, fps, config: { damping: 12 } });

  const pulseScale = 1 + Math.sin(frame * 0.08) * 0.05;

  const glowPulse = Math.sin(frame * 0.04) * 0.3 + 0.5;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f0f 100%)",
        fontFamily: "Inter, system-ui, sans-serif",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle at 50% 50%, rgba(124, 58, 237, ${glowPulse * 0.3}) 0%, transparent 50%)`,
        }}
      />

      <div
        style={{
          transform: `scale(${logoScale})`,
          marginBottom: 40,
        }}
      >
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 28,
            background: "linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            boxShadow: `0 30px 80px rgba(124, 58, 237, ${0.6 * glowPulse})`,
          }}
        >
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "38%",
          textAlign: "center",
          opacity: messageOpacity,
          transform: `translateY(${messageTranslateY}px)`,
        }}
      >
        <h2
          style={{
            fontSize: 44,
            fontWeight: 800,
            color: "white",
            margin: "0 0 24px 0",
            lineHeight: 1.3,
          }}
        >
          Don't let another soul slip away.
        </h2>
        <p
          style={{
            fontSize: 28,
            color: "#A78BFA",
            margin: 0,
            fontWeight: 500,
          }}
        >
          Built with love for the Church, by the Church.
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          top: "55%",
          display: "flex",
          gap: 20,
          opacity: ctaOpacity,
          transform: `scale(${ctaScale})`,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)",
            borderRadius: 16,
            padding: "20px 48px",
            boxShadow: "0 10px 40px rgba(124, 58, 237, 0.4)",
            transform: `scale(${pulseScale})`,
          }}
        >
          <span style={{ color: "white", fontSize: 20, fontWeight: 700 }}>Get Started Free</span>
        </div>
        <div
          style={{
            background: "rgba(255, 255, 255, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: 16,
            padding: "20px 48px",
          }}
        >
          <span style={{ color: "white", fontSize: 20 }}>Watch Demo</span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "20%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [160, 200], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <p
          style={{
            fontSize: 24,
            color: "white",
            fontWeight: 600,
            margin: "0 0 8px 0",
          }}
        >
          dependify.com
        </p>
        <p
          style={{
            fontSize: 16,
            color: "#6B7280",
            margin: 0,
          }}
        >
          Transform your disciple-making. Fulfill your divine assignment.
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [220, 260], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <p style={{ fontSize: 14, color: "#4B5563", margin: 0 }}>
          Because every soul matters. Every convert deserves to be established.
        </p>
      </div>
    </AbsoluteFill>
  );
};