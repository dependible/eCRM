import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export const Scene05Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const logoRotate = interpolate(frame, [0, 30], [-10, 0], { extrapolateRight: "clamp" });

  const titleOpacity = interpolate(frame, [30, 60], [0, 1], { extrapolateRight: "clamp" });
  const titleTranslateY = interpolate(frame, [30, 60], [30, 0], { extrapolateRight: "clamp" });

  const taglineOpacity = interpolate(frame, [60, 100], [0, 1], { extrapolateRight: "clamp" });

  const stagesOpacity = interpolate(frame, [100, 140], [0, 1], { extrapolateRight: "clamp" });

  const stages = [
    { name: "New", color: "#10B981" },
    { name: "Follow-up", color: "#3B82F6" },
    { name: "Classes", color: "#8B5CF6" },
    { name: "Department", color: "#06B6D4" },
    { name: "Fellowship", color: "#EC4899" },
    { name: "Established", color: "#F59E0B" },
  ];

  const glowPulse = Math.sin(frame * 0.05) * 0.2 + 0.8;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f0a1a 0%, #1a1a2e 50%, #0f0f0f 100%)",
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
          background: `radial-gradient(circle at 50% 40%, rgba(124, 58, 237, ${0.4 * glowPulse}) 0%, transparent 50%)`,
        }}
      />

      <div
        style={{
          transform: `scale(${logoScale}) rotate(${logoRotate}deg)`,
          marginBottom: 40,
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 32,
            background: "linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            boxShadow: `0 30px 80px rgba(124, 58, 237, ${0.5 * glowPulse})`,
          }}
        >
          <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "45%",
          textAlign: "center",
          opacity: titleOpacity,
          transform: `translateY(${titleTranslateY}px)`,
        }}
      >
        <h1
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: "white",
            margin: 0,
            letterSpacing: -4,
            textShadow: "0 0 80px rgba(124, 58, 237, 0.5)",
          }}
        >
          Dependify
        </h1>
      </div>

      <div
        style={{
          position: "absolute",
          top: "58%",
          textAlign: "center",
          opacity: taglineOpacity,
        }}
      >
        <p
          style={{
            fontSize: 28,
            color: "#A78BFA",
            margin: 0,
            fontWeight: 500,
          }}
        >
          AI-Enhanced Evangelism CRM for Churches
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "18%",
          left: 80,
          right: 80,
          opacity: stagesOpacity,
        }}
      >
        <p
          style={{
            fontSize: 14,
            color: "#6B7280",
            margin: "0 0 16px 0",
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          8 Spiritual Growth Stages
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 12,
          }}
        >
          {stages.map((stage, i) => (
            <div
              key={i}
              style={{
                background: `${stage.color}20`,
                border: `1px solid ${stage.color}40`,
                borderRadius: 8,
                padding: "8px 16px",
                opacity: interpolate(
                  frame,
                  [140 + i * 10, 160 + i * 10],
                  [0, 1],
                  { extrapolateRight: "clamp" }
                ),
                transform: `translateY(${interpolate(
                  frame,
                  [140 + i * 10, 160 + i * 10],
                  [20, 0],
                  { extrapolateRight: "clamp" }
                )}px)`,
              }}
            >
              <span style={{ color: stage.color, fontSize: 14, fontWeight: 600 }}>{stage.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [200, 240], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <p style={{ fontSize: 16, color: "#4B5563", margin: 0 }}>
          Never lose a soul in the system again
        </p>
      </div>
    </AbsoluteFill>
  );
};