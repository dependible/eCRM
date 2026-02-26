import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Scene01Problem } from "./scenes/Scene01Problem";
import { Scene02Tragedy } from "./scenes/Scene02Tragedy";
import { Scene03FOMO } from "./scenes/Scene03FOMO";
import { Scene04Divine } from "./scenes/Scene04Divine";
import { Scene05Solution } from "./scenes/Scene05Solution";
import { Scene06Features } from "./scenes/Scene06Features";
import { Scene07CTA } from "./scenes/Scene07CTA";

interface Props {
  sceneDurations: number[];
}

export const DependifyDemo: React.FC<Props> = ({ sceneDurations }) => {
  const { fps } = useVideoConfig();

  const scene1Duration = sceneDurations[0] || 300;
  const scene2Duration = sceneDurations[1] || 300;
  const scene3Duration = sceneDurations[2] || 300;
  const scene4Duration = sceneDurations[3] || 300;
  const scene5Duration = sceneDurations[4] || 300;
  const scene6Duration = sceneDurations[5] || 300;
  const scene7Duration = sceneDurations[6] || 300;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <Sequence from={0} durationInFrames={scene1Duration}>
        <Scene01Problem />
        <Audio src={staticFile("audio/scene-01-problem.mp3")} volume={1} />
      </Sequence>

      <Sequence from={scene1Duration} durationInFrames={scene2Duration}>
        <Scene02Tragedy />
        <Audio src={staticFile("audio/scene-02-tragedy.mp3")} volume={1} />
      </Sequence>

      <Sequence from={scene1Duration + scene2Duration} durationInFrames={scene3Duration}>
        <Scene03FOMO />
        <Audio src={staticFile("audio/scene-03-fomo.mp3")} volume={1} />
      </Sequence>

      <Sequence from={scene1Duration + scene2Duration + scene3Duration} durationInFrames={scene4Duration}>
        <Scene04Divine />
        <Audio src={staticFile("audio/scene-04-divine.mp3")} volume={1} />
      </Sequence>

      <Sequence 
        from={scene1Duration + scene2Duration + scene3Duration + scene4Duration} 
        durationInFrames={scene5Duration}
      >
        <Scene05Solution />
        <Audio src={staticFile("audio/scene-05-solution.mp3")} volume={1} />
      </Sequence>

      <Sequence 
        from={scene1Duration + scene2Duration + scene3Duration + scene4Duration + scene5Duration} 
        durationInFrames={scene6Duration}
      >
        <Scene06Features />
        <Audio src={staticFile("audio/scene-06-features.mp3")} volume={1} />
      </Sequence>

      <Sequence 
        from={scene1Duration + scene2Duration + scene3Duration + scene4Duration + scene5Duration + scene6Duration} 
        durationInFrames={scene7Duration + fps}
      >
        <Scene07CTA />
        <Audio src={staticFile("audio/scene-07-cta.mp3")} volume={1} />
      </Sequence>
    </AbsoluteFill>
  );
};
