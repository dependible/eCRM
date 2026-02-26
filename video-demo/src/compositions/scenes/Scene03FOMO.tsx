import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export const Scene03FOMO: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });
  const titleScale = spring({ frame, fps, config: { damping: 15 } });

  const questionOpacity = interpolate(frame, [60, 100], [0, 1], { extrapolateRight: "clamp" });
  const questionTranslateX = interpolate(frame, [60, 100], [-30, 0], { extrapolateRight: "clamp" });

  const costReveal = interpolate(frame, [100, 160], [0, 50000000], { extrapolateRight: "clamp" });
  const costOpacity = interpolate(frame, [100, 130], [0, 1], { extrapolateRight: "clamp" });

  const returnOpacity = interpolate(frame, [180, 220], [0, 1], { extrapolateRight: "clamp" });
  const returnScale = spring({ frame: frame - 180, fps, config: { damping: 12, stiffness: 200 } });

  const accountabilityOpacity = interpolate(frame, [240, 280], [0, 1], { extrapolateRight: "clamp" });

  const glowIntensity = Math.sin(frame * 0.03) * 0.3 + 0.5;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, #1a0a0a 0%, #0a0a0a 100%)`,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle at 70% 30%, rgba(245, 158, 11, ${glowIntensity * 0.2}) 0%, transparent 50%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 80,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
        }}
      >
        <h2
          style={{
            fontSize: 52,
            fontWeight: 800,
            color: "white",
            margin: 0,
          }}
        >
          The Hard Questions
        </h2>
      </div>

      <div
        style={{
          position: "absolute",
          top: "22%",
          left: 80,
          right: 80,
          opacity: questionOpacity,
          transform: `translateX(${questionTranslateX}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 40,
          }}
        >
          <div
            style={{
              flex: 1,
              background: "rgba(255, 255, 255, 0.03)",
              borderRadius: 20,
              padding: 32,
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <p
              style={{
                fontSize: 16,
                color: "#F59E0B",
                margin: "0 0 12px 0",
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              Programme Cost
            </p>
            <p
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: "white",
                margin: 0,
                opacity: costOpacity,
              }}
            >
              ₦{Math.round(costReveal).toLocaleString()}
            </p>
            <p
              style={{
                fontSize: 14,
                color: "#6B7280",
                margin: "8px 0 0 0",
              }}
            >
              Crusades, Outreaches, Events
            </p>
          </div>

          <div
            style={{
              flex: 1,
              background: "rgba(255, 255, 255, 0.03)",
              borderRadius: 20,
              padding: 32,
              border: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <p
              style={{
                fontSize: 16,
                color: "#10B981",
                margin: "0 0 12px 0",
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              Retention Rate
            </p>
            <p
              style={{
                fontSize: 48,
                fontWeight: 700,
                color: "white",
                margin: 0,
                opacity: interpolate(frame, [130, 160], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              ???
            </p>
            <p
              style={{
                fontSize: 14,
                color: "#6B7280",
                margin: "8px 0 0 0",
              }}
            >
              Do you even know?
            </p>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "55%",
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: returnOpacity,
          transform: `scale(${returnScale})`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "linear-gradient(135deg, #DC2626 0%, #991B1B 100%)",
            padding: "20px 48px",
            borderRadius: 16,
          }}
        >
          <p
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "white",
              margin: 0,
            }}
          >
            Zero Returns on Eternal Investment
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 100,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: accountabilityOpacity,
        }}
      >
        <p
          style={{
            fontSize: 24,
            color: "#F87171",
            fontWeight: 500,
            margin: 0,
            lineHeight: 1.6,
          }}
        >
          Every untracked convert is a person God may hold you accountable for.
        </p>
      </div>
    </AbsoluteFill>
  );
};