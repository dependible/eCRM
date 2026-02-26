// ============================================
// MAIN COMPOSITION: DependifyDemo
// Sequences all scenes together with voiceover
// ============================================
import React from 'react';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { Audio } from '@remotion/media';
import { COLORS } from '../lib/constants';
import { Scene1Problem } from './Scene1Problem';
import { Scene2Stats } from './Scene2Stats';
import { Scene3Cost } from './Scene3Cost';
import { Scene4Solution } from './Scene4Solution';
import { Scene5Dashboard } from './Scene5Dashboard';
import { Scene6ConvertMgmt } from './Scene6ConvertMgmt';
import { Scene7AI } from './Scene7AI';
import { Scene8Analytics } from './Scene8Analytics';
import { Scene9CTA } from './Scene9CTA';

// Scene durations in frames at 30fps — v3 tuned to match ElevenLabs audio (192kbps)
// scene1: 328KB / 24KBps ≈ 14s → 420 frames
// scene2: 324KB / 24KBps ≈ 14s → 1200 frames (visual needs time; audio plays first 14s)
// scene3: 284KB / 24KBps ≈ 12s → 870 frames (visual needs time)
// scene4: 298KB / 24KBps ≈ 12s → 390 frames
// scene5: 246KB / 24KBps ≈ 10s → 330 frames
// scene6: 238KB / 24KBps ≈ 10s → 600 frames (visual needs time)
// scene7: 768KB / 24KBps ≈ 32s → 960 frames — AI calls HERO feature (extended)
// scene8: 345KB / 24KBps ≈ 14s → 450 frames
// scene9: 264KB / 24KBps ≈ 11s → 360 frames

const SCENES = [
  { id: 'scene1', Component: Scene1Problem, durationInFrames: 420, audio: 'scene1-problem.mp3' },
  { id: 'scene2', Component: Scene2Stats, durationInFrames: 1200, audio: 'scene2-stats.mp3' },
  { id: 'scene3', Component: Scene3Cost, durationInFrames: 870, audio: 'scene3-cost.mp3' },
  { id: 'scene4', Component: Scene4Solution, durationInFrames: 390, audio: 'scene4-solution.mp3' },
  { id: 'scene5', Component: Scene5Dashboard, durationInFrames: 330, audio: 'scene5-dashboard.mp3' },
  { id: 'scene6', Component: Scene6ConvertMgmt, durationInFrames: 600, audio: 'scene6-convert.mp3' },
  { id: 'scene7', Component: Scene7AI, durationInFrames: 960, audio: 'scene7-ai.mp3' },
  { id: 'scene8', Component: Scene8Analytics, durationInFrames: 450, audio: 'scene8-analytics.mp3' },
  { id: 'scene9', Component: Scene9CTA, durationInFrames: 360, audio: 'scene9-cta.mp3' },
] as const;

// Pre-calculate offsets
function getSceneOffsets() {
  const offsets: number[] = [];
  let current = 0;
  for (const scene of SCENES) {
    offsets.push(current);
    current += scene.durationInFrames;
  }
  return offsets;
}

const OFFSETS = getSceneOffsets();
export const TOTAL_DURATION = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0);

export const DependifyDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgDarker }}>
      {/* Visual scenes */}
      {SCENES.map((scene, i) => {
        const { Component, durationInFrames } = scene;
        return (
          <Sequence
            key={scene.id}
            from={OFFSETS[i]}
            durationInFrames={durationInFrames}
            name={scene.id}
          >
            <Component />
          </Sequence>
        );
      })}

      {/* Audio voiceover for each scene */}
      {SCENES.map((scene, i) => (
        <Sequence
          key={`audio-${scene.id}`}
          from={OFFSETS[i]}
          durationInFrames={scene.durationInFrames}
          name={`audio-${scene.id}`}
        >
          <Audio src={staticFile(`audio/${scene.audio}`)} volume={1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
