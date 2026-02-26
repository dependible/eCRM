import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Img, staticFile } from "remotion";

export const Scene01Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({ frame, fps, config: { damping: 15, stiffness: 100 } });
  
  const statOpacity = interpolate(frame, [30, 60], [0, 1], { extrapolateRight: "clamp" });
  const statTranslateY = interpolate(frame, [30, 60], [50, 0], { extrapolateRight: "clamp" });

  const bigNumberOpacity = interpolate(frame, [60, 90], [0, 1], { extrapolateRight: "clamp" });
  const bigNumberScale = spring({ frame: frame - 60, fps, config: { damping: 12, stiffness: 200 } });

  const lossRateOpacity = interpolate(frame, [120, 150], [0, 1], { extrapolateRight: "clamp" });
  const lossRateScale = spring({ frame: frame - 120, fps, config: { damping: 15 } });

  const glowPulse = Math.sin(frame * 0.05) * 0.2 + 0.8;

  const statReveal = interpolate(frame, [180, 240], [0, 41200], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle at 50% 30%, rgba(239, 68, 68, ${0.3 * glowPulse}) 0%, transparent 50%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" }),
          transform: `scale(${titleScale})`,
        }}
      >
        <p
          style={{
            fontSize: 24,
            color: "#EF4444",
            fontFamily: "Inter, system-ui, sans-serif",
            fontWeight: 600,
            letterSpacing: 4,
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          Abuja, Nigeria
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          top: "20%",
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 60,
          opacity: statOpacity,
          transform: `translateY(${statTranslateY}px)`,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p
            style={{
              fontSize: 120,
              fontWeight: 800,
              color: "white",
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
              textShadow: "0 0 60px rgba(255, 255, 255, 0.3)",
            }}
          >
            43,000
          </p>
          <p
            style={{
              fontSize: 20,
              color: "#9CA3AF",
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
            }}
          >
            Registered Converts
          </p>
        </div>

        <div
          style={{
            fontSize: 48,
            color: "#EF4444",
            opacity: interpolate(frame, [45, 60], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          →
        </div>

        <div style={{ textAlign: "center" }}>
          <p
            style={{
              fontSize: 120,
              fontWeight: 800,
              color: "#10B981",
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
              textShadow: "0 0 60px rgba(16, 185, 129, 0.3)",
            }}
          >
            1,800
          </p>
          <p
            style={{
              fontSize: 20,
              color: "#9CA3AF",
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
            }}
          >
            Established
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "55%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: bigNumberOpacity,
          transform: `scale(${bigNumberScale})`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "linear-gradient(135deg, #EF4444 0%, #DC2626 100%)",
            padding: "16px 48px",
            borderRadius: 16,
          }}
        >
          <p
            style={{
              fontSize: 72,
              fontWeight: 800,
              color: "white",
              margin: 0,
              fontFamily: "Inter, system-ui, sans-serif",
            }}
          >
            95.8% Loss Rate
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "15%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: lossRateOpacity,
          transform: `scale(${lossRateScale})`,
        }}
      >
        <p
          style={{
            fontSize: 32,
            color: "#F87171",
            fontFamily: "Inter, system-ui, sans-serif",
            fontWeight: 600,
            margin: 0,
          }}
        >
          <span style={{ color: "white", fontWeight: 800 }}>{Math.round(statReveal).toLocaleString()}</span> souls never integrated
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [200, 240], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <p
          style={{
            fontSize: 16,
            color: "#6B7280",
            fontFamily: "Inter, system-ui, sans-serif",
            margin: 0,
          }}
        >
          These are not just numbers. These are eternal destinies.
        </p>
      </div>
    </AbsoluteFill>
  );
};
