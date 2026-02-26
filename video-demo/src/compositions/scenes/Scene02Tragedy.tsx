import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

export const Scene02Tragedy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });

  const namesOpacity = interpolate(frame, [60, 100], [0, 1], { extrapolateRight: "clamp" });
  const namesScale = spring({ frame: frame - 60, fps, config: { damping: 15 } });

  const fadeOut = interpolate(frame, [120, 180], [1, 0.3], { extrapolateRight: "clamp" });

  const messageOpacity = interpolate(frame, [100, 140], [0, 1], { extrapolateRight: "clamp" });

  const shakeX = Math.sin(frame * 0.3) * (frame > 150 ? 3 : 0);

  const names = [
    "Adeola Johnson", "Blessing Okoro", "Chukwuemeka Eze", "Damola Adeyemi",
    "Emeka Obi", "Fatima Ibrahim", "Grace Okafor", "Henry Peters",
    "Ifeoma Nwachukwu", "John Ade", "Kemi Adeleke", "Luke Okonkwo",
    "Mary Eze", "Ngozi Okafor", "Peter Ade", "Ruth Ibrahim",
  ];

  const visibleNames = Math.floor(interpolate(frame, [60, 200], [0, names.length], { extrapolateRight: "clamp" }));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0a",
        padding: 60,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "radial-gradient(circle at 50% 50%, rgba(30, 30, 30, 0.8) 0%, #0a0a0a 70%)",
          opacity: fadeOut,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 60,
          opacity: titleOpacity,
        }}
      >
        <p
          style={{
            fontSize: 20,
            color: "#9CA3AF",
            margin: 0,
            textTransform: "uppercase",
            letterSpacing: 3,
          }}
        >
          A Pastor's Story
        </p>
        <h2
          style={{
            fontSize: 48,
            fontWeight: 700,
            color: "white",
            margin: "8px 0 0 0",
          }}
        >
          4,000 Names on a List
        </h2>
      </div>

      <div
        style={{
          position: "absolute",
          top: "25%",
          left: 60,
          right: 60,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 16,
          opacity: namesOpacity,
          transform: `scale(${namesScale})`,
        }}
      >
        {names.slice(0, visibleNames).map((name, i) => (
          <div
            key={i}
            style={{
              background: "rgba(255, 255, 255, 0.05)",
              borderRadius: 8,
              padding: "12px 16px",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              opacity: interpolate(
                frame,
                [60 + i * 5, 80 + i * 5],
                [0, 1],
                { extrapolateRight: "clamp" }
              ),
            }}
          >
            <p style={{ color: "white", fontSize: 14, margin: 0 }}>{name}</p>
          </div>
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: "20%",
          left: 60,
          right: 60,
          textAlign: "center",
          opacity: messageOpacity,
          transform: `translateX(${shakeX}px)`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: "rgba(239, 68, 68, 0.2)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: 12,
            padding: "20px 32px",
          }}
        >
          <p
            style={{
              fontSize: 28,
              color: "#F87171",
              fontFamily: "Inter, system-ui, sans-serif",
              fontWeight: 500,
              margin: 0,
            }}
          >
            "When he sends messages, no one responds."
          </p>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [150, 200], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <p
          style={{
            fontSize: 18,
            color: "#6B7280",
            margin: 0,
          }}
        >
          The names became just names. The souls became statistics.
        </p>
      </div>
    </AbsoluteFill>
  );
};