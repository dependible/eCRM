import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export const Scene04Divine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const verseOpacity = interpolate(frame, [0, 40], [0, 1], { extrapolateRight: "clamp" });
  const verseScale = spring({ frame, fps, config: { damping: 15 } });

  const hebrewsOpacity = interpolate(frame, [60, 100], [0, 1], { extrapolateRight: "clamp" });

  const ezekielOpacity = interpolate(frame, [120, 160], [0, 1], { extrapolateRight: "clamp" });

  const questionOpacity = interpolate(frame, [200, 250], [0, 1], { extrapolateRight: "clamp" });
  const questionScale = spring({ frame: frame - 200, fps, config: { damping: 12, stiffness: 150 } });

  const glowPulse = Math.sin(frame * 0.04) * 0.15 + 0.85;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, #0f0a1a 0%, #0a0a0a 100%)`,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(ellipse at 50% 30%, rgba(139, 92, 246, ${0.3 * glowPulse}) 0%, transparent 60%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: "15%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: verseOpacity,
          transform: `scale(${verseScale})`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "rgba(139, 92, 246, 0.1)",
            border: "1px solid rgba(139, 92, 246, 0.3)",
            borderRadius: 12,
            padding: "8px 24px",
            marginBottom: 20,
          }}
        >
          <span style={{ color: "#A78BFA", fontSize: 14, fontWeight: 500, letterSpacing: 2 }}>
            DIVINE MANDATE
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "25%",
          left: 80,
          right: 80,
          opacity: hebrewsOpacity,
        }}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: 20,
            padding: 40,
            border: "1px solid rgba(255, 255, 255, 0.1)",
            marginBottom: 32,
          }}
        >
          <p
            style={{
              fontSize: 16,
              color: "#8B5CF6",
              margin: "0 0 16px 0",
              fontWeight: 600,
            }}
          >
            Hebrews 13:17
          </p>
          <p
            style={{
              fontSize: 28,
              color: "white",
              margin: 0,
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            "Leaders will give an account for the souls under their care."
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 80,
          right: 80,
          opacity: ezekielOpacity,
        }}
      >
        <div
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            borderRadius: 20,
            padding: 40,
            border: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          <p
            style={{
              fontSize: 16,
              color: "#8B5CF6",
              margin: "0 0 16px 0",
              fontWeight: 600,
            }}
          >
            Ezekiel 34
          </p>
          <p
            style={{
              fontSize: 28,
              color: "white",
              margin: 0,
              lineHeight: 1.5,
              fontStyle: "italic",
            }}
          >
            "Shepherds who failed to strengthen the weak, heal the sick, or bind up the injured."
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "12%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: questionOpacity,
          transform: `scale(${questionScale})`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(59, 130, 246, 0.2) 100%)",
            border: "1px solid rgba(139, 92, 246, 0.4)",
            borderRadius: 16,
            padding: "24px 48px",
          }}
        >
          <p
            style={{
              fontSize: 24,
              color: "white",
              fontWeight: 600,
              margin: 0,
            }}
          >
            Can you afford to stand before God without a system?
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};