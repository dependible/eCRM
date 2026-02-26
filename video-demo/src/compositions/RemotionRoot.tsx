import { Composition } from "remotion";
import { Scene01Problem } from "./scenes/Scene01Problem";
import { Scene02Tragedy } from "./scenes/Scene02Tragedy";
import { Scene03FOMO } from "./scenes/Scene03FOMO";
import { Scene04Divine } from "./scenes/Scene04Divine";
import { Scene05Solution } from "./scenes/Scene05Solution";
import { Scene06Features } from "./scenes/Scene06Features";
import { Scene07CTA } from "./scenes/Scene07CTA";

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="scene-01-problem"
        component={Scene01Problem}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={720}
      />
      <Composition
        id="scene-02-tragedy"
        component={Scene02Tragedy}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={630}
      />
      <Composition
        id="scene-03-fomo"
        component={Scene03FOMO}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={660}
      />
      <Composition
        id="scene-04-divine"
        component={Scene04Divine}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={570}
      />
      <Composition
        id="scene-05-solution"
        component={Scene05Solution}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={660}
      />
      <Composition
        id="scene-06-features"
        component={Scene06Features}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={750}
      />
      <Composition
        id="scene-07-cta"
        component={Scene07CTA}
        fps={FPS}
        width={1920}
        height={1080}
        durationInFrames={750}
      />
    </>
  );
};