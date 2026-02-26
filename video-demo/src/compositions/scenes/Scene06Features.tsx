import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

const FeatureCard: React.FC<{
  icon: string;
  title: string;
  description: string;
  color: string;
  delay: number;
  frame: number;
}> = ({ icon, title, description, color, delay, frame }) => {
  const opacity = interpolate(frame, [delay, delay + 30], [0, 1], { extrapolateRight: "clamp" });
  const scale = spring({ frame: frame - delay, fps: 30, config: { damping: 15 } });
  const translateY = interpolate(frame, [delay, delay + 30], [40, 0], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.03)",
        borderRadius: 20,
        padding: 28,
        border: "1px solid rgba(255, 255, 255, 0.1)",
        opacity,
        transform: `scale(${scale}) translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          background: `${color}20`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 16,
          fontSize: 28,
        }}
      >
        {icon}
      </div>
      <h3 style={{ color: "white", fontSize: 18, fontWeight: 600, margin: "0 0 8px 0" }}>{title}</h3>
      <p style={{ color: "#9CA3AF", fontSize: 14, margin: 0, lineHeight: 1.6 }}>{description}</p>
    </div>
  );
};

export const Scene06Features: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });

  const features = [
    {
      icon: "📊",
      title: "Dynamic Health Score",
      description: "6-factor algorithm tracking attendance, communication, progress, fellowship, milestones, and follow-up",
      color: "#10B981",
    },
    {
      icon: "🤖",
      title: "AI Churn Prediction",
      description: "XGBoost models predict which converts are at risk before they drop off",
      color: "#EF4444",
    },
    {
      icon: "⚡",
      title: "Smart Automation",
      description: "Visual sequence builder with triggers for stage changes, health drops, and dates",
      color: "#F59E0B",
    },
    {
      icon: "💬",
      title: "Multi-Channel Messaging",
      description: "WhatsApp, SMS, Email integrations with personalized AI-generated messages",
      color: "#3B82F6",
    },
    {
      icon: "📈",
      title: "Analytics Dashboard",
      description: "Retention funnel, source effectiveness, and worker performance metrics",
      color: "#8B5CF6",
    },
    {
      icon: "🎯",
      title: "Worker Matching",
      description: "AI-powered matching between converts and workers based on personality compatibility",
      color: "#EC4899",
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: "#0a0a0a",
        padding: 60,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          background: "radial-gradient(circle at 50% 0%, rgba(124, 58, 237, 0.1) 0%, transparent 50%)",
        }}
      />

      <div
        style={{
          textAlign: "center",
          marginBottom: 48,
          opacity: titleOpacity,
        }}
      >
        <h2
          style={{
            fontSize: 48,
            fontWeight: 800,
            color: "white",
            margin: "0 0 16px 0",
          }}
        >
          Powerful Features
        </h2>
        <p
          style={{
            fontSize: 18,
            color: "#9CA3AF",
            margin: 0,
          }}
        >
          Everything you need to track, engage, and retain every soul
        </p>
      </div>

      <div
        style={{
          position: "absolute",
          top: 180,
          left: 60,
          right: 60,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 24,
        }}
      >
        {features.map((feature, i) => (
          <FeatureCard key={i} {...feature} delay={60 + i * 30} frame={frame} />
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: interpolate(frame, [250, 290], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            background: "rgba(139, 92, 246, 0.1)",
            border: "1px solid rgba(139, 92, 246, 0.3)",
            borderRadius: 12,
            padding: "12px 24px",
          }}
        >
          <span style={{ fontSize: 24 }}>🤖</span>
          <span style={{ color: "white", fontSize: 16 }}>Ask AI: "Show me all converts at risk this week"</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};