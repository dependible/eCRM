// ============================================
// Remotion Root - Composition Registration
// ============================================
import React from 'react';
import { Composition, Folder } from 'remotion';
import { DependifyDemo, TOTAL_DURATION } from './compositions/DependifyDemo';
import { Scene1Problem } from './compositions/Scene1Problem';
import { Scene2Stats } from './compositions/Scene2Stats';
import { Scene3Cost } from './compositions/Scene3Cost';
import { Scene4Solution } from './compositions/Scene4Solution';
import { Scene5Dashboard } from './compositions/Scene5Dashboard';
import { Scene6ConvertMgmt } from './compositions/Scene6ConvertMgmt';
import { Scene7AI } from './compositions/Scene7AI';
import { Scene8Analytics } from './compositions/Scene8Analytics';
import { Scene9CTA } from './compositions/Scene9CTA';

const VIDEO_WIDTH = 1920;
const VIDEO_HEIGHT = 1080;
const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Main full demo video */}
      <Composition
        id="DependifyDemo"
        component={DependifyDemo}
        durationInFrames={TOTAL_DURATION}
        fps={FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />

      {/* Individual scenes for preview/editing */}
      <Folder name="Scenes">
        <Composition
          id="Scene1-Problem"
          component={Scene1Problem}
          durationInFrames={300}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene2-Statistics"
          component={Scene2Stats}
          durationInFrames={1200}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene3-Cost"
          component={Scene3Cost}
          durationInFrames={870}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene4-Solution"
          component={Scene4Solution}
          durationInFrames={360}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene5-Dashboard"
          component={Scene5Dashboard}
          durationInFrames={330}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene6-ConvertMgmt"
          component={Scene6ConvertMgmt}
          durationInFrames={600}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene7-AI"
          component={Scene7AI}
          durationInFrames={690}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene8-Analytics"
          component={Scene8Analytics}
          durationInFrames={360}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
        <Composition
          id="Scene9-CTA"
          component={Scene9CTA}
          durationInFrames={210}
          fps={FPS}
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
        />
      </Folder>
    </>
  );
};
