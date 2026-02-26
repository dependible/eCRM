# FFmpeg Video & Audio Processing Skill

## Overview

FFmpeg is the industry-standard command-line tool for video and audio processing. This skill covers essential operations for the Story Weaver AI pipeline: image composition, video merging, audio mixing, format conversion, and more.

---

## Installation

### Windows
```bash
# Using winget
winget install ffmpeg

# Using Chocolatey
choco install ffmpeg

# Using Scoop
scoop install ffmpeg
```

### macOS
```bash
# Using Homebrew
brew install ffmpeg
```

### Linux
```bash
# Ubuntu/Debian
sudo apt update && sudo apt install ffmpeg

# CentOS/RHEL
sudo yum install ffmpeg

# Arch Linux
sudo pacman -S ffmpeg
```

### Verify Installation
```bash
ffmpeg -version
ffprobe -version
```

---

## Node.js Integration

### Using execFile (Recommended)

```typescript
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

async function runFFmpeg(args: string[]): Promise<string> {
  const { stdout, stderr } = await execFileAsync('ffmpeg', args);
  return stdout || stderr;
}
```

### Using spawn (For Progress Tracking)

```typescript
import { spawn } from 'child_process';

function runFFmpegWithProgress(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const process = spawn('ffmpeg', args);
    
    process.stderr.on('data', (data) => {
      // Parse progress from stderr
      const match = data.toString().match(/time=(\d+:\d+:\d+\.\d+)/);
      if (match) {
        console.log(`Progress: ${match[1]}`);
      }
    });
    
    process.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited with code ${code}`));
    });
  });
}
```

---

## Part 1: Image Composition

### Basic Overlay

Overlay an image on top of another (character on background):

```bash
ffmpeg -i background.png -i character.png \
  -filter_complex "[0:v][1:v]overlay=(W-w)/2:(H-h)/2" \
  -frames:v 1 \
  -y output.png
```

### Overlay with Positioning

```typescript
async function composeImages(
  backgroundPath: string,
  overlayPath: string,
  outputPath: string,
  position: { x: number; y: number } = { x: 0.5, y: 0.5 }
): Promise<string> {
  // Get background dimensions first
  const { width, height } = await getVideoInfo(backgroundPath);
  
  // Calculate pixel positions (position is 0-1 normalized)
  const overlayX = Math.round(width * position.x);
  const overlayY = Math.round(height * position.y);
  
  await execFileAsync('ffmpeg', [
    '-i', backgroundPath,
    '-i', overlayPath,
    '-filter_complex', `[0:v][1:v]overlay=${overlayX}:${overlayY}:format=auto`,
    '-frames:v', '1',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Overlay with Scaling

```bash
ffmpeg -i background.png -i character.png \
  -filter_complex "[1:v]scale=500:500[scaled];[0:v][scaled]overlay=(W-w)/2:(H-h)/2" \
  -frames:v 1 \
  -y output.png
```

### Overlay with Blur Effect

```typescript
async function composeWithBlur(
  backgroundPath: string,
  overlayPath: string,
  outputPath: string,
  blurAmount: number = 5
): Promise<string> {
  const filterComplex = `[1:v]boxblur=${blurAmount}:${blurAmount}[blurred];[0:v][blurred]overlay=(W-w)/2:(H-h)/2`;
  
  await execFileAsync('ffmpeg', [
    '-i', backgroundPath,
    '-i', overlayPath,
    '-filter_complex', filterComplex,
    '-frames:v', '1',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Overlay with Shadow

```typescript
async function composeWithShadow(
  backgroundPath: string,
  overlayPath: string,
  outputPath: string
): Promise<string> {
  // Create shadow by duplicating overlay, coloring black, blurring, and offsetting
  const filterComplex = `
    [1:v]format=rgba,
    split[original][shadow];
    [shadow]geq=r='0':g='0':b='0':a='0.5':c=black,
    boxblur=10:10[sh];
    [sh][original]overlay=5:5[withShadow];
    [0:v][withShadow]overlay=(W-w)/2:(H-h)/2
  `;
  
  await execFileAsync('ffmpeg', [
    '-i', backgroundPath,
    '-i', overlayPath,
    '-filter_complex', filterComplex.replace(/\n/g, '').replace(/\s+/g, ' '),
    '-frames:v', '1',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

---

## Part 2: Video Merging (Concatenation)

### Method 1: Concat Demuxer (Fastest)

Best for videos with same codec. No re-encoding needed.

```bash
# Create a list file
echo "file 'video1.mp4'" > list.txt
echo "file 'video2.mp4'" >> list.txt
echo "file 'video3.mp4'" >> list.txt

# Concatenate
ffmpeg -f concat -safe 0 -i list.txt -c copy output.mp4
```

```typescript
async function concatVideos(videoPaths: string[], outputPath: string): Promise<string> {
  const listPath = path.join(TEMP_DIR, `concat-${Date.now()}.txt`);
  
  // Create list file
  const listContent = videoPaths
    .map(p => `file '${p.replace(/'/g, "'\\''")}'`)
    .join('\n');
  fs.writeFileSync(listPath, listContent);
  
  await execFileAsync('ffmpeg', [
    '-f', 'concat',
    '-safe', '0',
    '-i', listPath,
    '-c', 'copy',
    '-y', outputPath,
  ]);
  
  // Cleanup
  fs.unlinkSync(listPath);
  
  return outputPath;
}
```

### Method 2: Filter Complex (With Transitions)

Use when videos have different codecs or need transitions:

```bash
ffmpeg -i video1.mp4 -i video2.mp4 -i video3.mp4 \
  -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[outv]" \
  -map "[outv]" \
  -c:v libx264 \
  -y output.mp4
```

### Method 3: XFade Transitions

```typescript
async function mergeWithTransitions(
  videoPaths: string[],
  transitions: Array<{ type: string; duration: number }>,
  outputPath: string
): Promise<string> {
  // Build input arguments
  const inputs: string[] = [];
  videoPaths.forEach(p => {
    inputs.push('-i', p);
  });
  
  // Build xfade chain
  const xfadeFilters: string[] = [];
  let currentOutput = '[0:v]';
  const sceneDuration = 6; // seconds per scene
  
  for (let i = 0; i < videoPaths.length - 1; i++) {
    const trans = transitions[i] || { type: 'fade', duration: 0.5 };
    const offset = (i + 1) * sceneDuration - trans.duration;
    const outputLabel = `[v${i}]`;
    
    xfadeFilters.push(
      `${currentOutput}[${i + 1}:v]xfade=transition=${trans.type}:duration=${trans.duration}:offset=${offset}${outputLabel}`
    );
    
    currentOutput = outputLabel;
  }
  
  await execFileAsync('ffmpeg', [
    ...inputs,
    '-filter_complex', xfadeFilters.join(';'),
    '-map', currentOutput,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Available XFade Transitions

| Transition | Description |
|------------|-------------|
| `fade` | Crossfade between clips |
| `wipeleft` | Wipe from left |
| `wiperight` | Wipe from right |
| `wipeup` | Wipe from bottom |
| `wipedown` | Wipe from top |
| `slideleft` | Slide from left |
| `slideright` | Slide from right |
| `circleopen` | Circle open/close |
| `circleclose` | Circle close/open |
| `rectcrop` | Rectangle crop |
| `distance` | Distance dissolve |
| `pixelize` | Pixel transition |
| `diagtl` | Diagonal top-left |
| `diagtr` | Diagonal top-right |
| `diagbl` | Diagonal bottom-left |
| `diagbr` | Diagonal bottom-right |
| `hlslice` | Horizontal slice |
| `vrslice` | Vertical slice |
| `dissolve` | Dissolve blend |
| `radial` | Radial wipe |
| `smoothleft` | Smooth left |
| `smoothright` | Smooth right |
| `smoothup` | Smooth up |
| `smoothdown` | Smooth down |

---

## Part 3: Audio Processing

### Add Audio to Video

```typescript
async function addAudioToVideo(
  videoPath: string,
  audioPath: string,
  outputPath: string,
  audioVolume: number = 1.0
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', videoPath,
    '-i', audioPath,
    '-filter_complex', `[1:a]volume=${audioVolume}[a1];[0:a][a1]amix=inputs=2:duration=first[aout]`,
    '-map', '0:v',
    '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Replace Video Audio

```bash
ffmpeg -i video.mp4 -i audio.mp3 \
  -c:v copy \
  -c:a aac \
  -map 0:v:0 \
  -map 1:a:0 \
  -y output.mp4
```

### Mix Multiple Audio Tracks

```typescript
async function mixAudioTracks(
  audioPaths: string[],
  outputPath: string,
  volumes: number[] = []
): Promise<string> {
  const inputs: string[] = [];
  const filterParts: string[] = [];
  
  audioPaths.forEach((path, i) => {
    inputs.push('-i', path);
    const vol = volumes[i] || 1.0;
    filterParts.push(`[${i}:a]volume=${vol}[a${i}]`);
  });
  
  const mixInputs = audioPaths.map((_, i) => `[a${i}]`).join('');
  filterParts.push(`${mixInputs}amix=inputs=${audioPaths.length}:duration=longest[aout]`);
  
  await execFileAsync('ffmpeg', [
    ...inputs,
    '-filter_complex', filterParts.join(';'),
    '-map', '[aout]',
    '-c:a', 'aac',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Audio Ducking (Background Music)

```typescript
async function addBackgroundMusic(
  videoPath: string,
  musicPath: string,
  outputPath: string,
  musicVolume: number = 0.3
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', videoPath,
    '-i', musicPath,
    '-filter_complex', `
      [1:a]volume=${musicVolume},aloop=loop=-1:size=2e+09[music];
      [0:a][music]amix=inputs=2:duration=first:dropout_transition=2[aout]
    `.replace(/\n/g, '').replace(/\s+/g, ' '),
    '-map', '0:v',
    '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-shortest',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Generate Silence

```bash
# 5 seconds of silence
ffmpeg -f lavfi -i anullsrc=r=44100:cl=stereo -t 5 -y silence.mp3
```

---

## Part 4: Video Transformations

### Resize/Scale Video

```bash
# Simple scale
ffmpeg -i input.mp4 -vf scale=1280:720 output.mp4

# Scale maintaining aspect ratio
ffmpeg -i input.mp4 -vf scale=1280:-1 output.mp4

# Scale with padding (letterbox)
ffmpeg -i input.mp4 -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2" output.mp4
```

```typescript
async function resizeVideo(
  inputPath: string,
  outputPath: string,
  width: number,
  height: number
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', inputPath,
    '-vf', `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2`,
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-c:a', 'copy',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Common Aspect Ratio Resolutions

| Aspect Ratio | Resolution (1080p) | Use Case |
|--------------|-------------------|----------|
| 16:9 | 1920×1080 | YouTube, Desktop |
| 9:16 | 1080×1920 | TikTok, Reels, Shorts |
| 1:1 | 1080×1080 | Instagram Feed |
| 4:5 | 1080×1350 | Instagram Portrait |
| 2.35:1 | 1920×817 | Cinematic Wide |

### Crop Video

```bash
# Crop to 16:9 from center
ffmpeg -i input.mp4 -vf "crop=1920:1080:(iw-1920)/2:(ih-1080)/2" output.mp4

# Crop specific region
ffmpeg -i input.mp4 -vf "crop=w:h:x:y" output.mp4
```

### Trim Video

```bash
# Trim from 00:01:00 to 00:02:00
ffmpeg -i input.mp4 -ss 00:01:00 -to 00:02:00 -c copy output.mp4

# Trim using duration
ffmpeg -i input.mp4 -ss 00:01:00 -t 60 -c copy output.mp4
```

```typescript
async function trimVideo(
  inputPath: string,
  outputPath: string,
  startTime: string,  // "00:01:30"
  duration: string    // "00:00:30"
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', inputPath,
    '-ss', startTime,
    '-t', duration,
    '-c', 'copy',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

---

## Part 5: Format Conversion

### Video to GIF

```bash
ffmpeg -i input.mp4 -vf "fps=15,scale=480:-1:flags=lanczos" -c:v gif output.gif
```

### Extract Frames

```bash
# Extract frame at specific time
ffmpeg -i input.mp4 -ss 00:01:00 -frames:v 1 output.png

# Extract all frames
ffmpeg -i input.mp4 -vf fps=30 frame_%04d.png
```

### Convert Formats

```bash
# MP4 to WebM
ffmpeg -i input.mp4 -c:v libvpx-vp9 -crf 30 -b:v 0 -c:a libopus output.webm

# MP4 to MOV
ffmpeg -i input.mp4 -c:v prores -c:a pcm_s16le output.mov

# MP4 to AVI
ffmpeg -i input.mp4 -c:v mpeg4 -q:v 5 -c:a mp3 output.avi
```

---

## Part 6: FFprobe (Media Analysis)

### Get Video Information

```typescript
interface VideoInfo {
  duration: number;
  width: number;
  height: number;
  fps: number;
  codec: string;
  bitrate: number;
}

async function getVideoInfo(filePath: string): Promise<VideoInfo> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height,r_frame_rate,codec_name,bit_rate:format=duration',
    '-of', 'json',
    filePath,
  ]);
  
  const data = JSON.parse(stdout);
  const stream = data.streams[0];
  const [num, den] = (stream.r_frame_rate || '30/1').split('/');
  
  return {
    duration: parseFloat(data.format?.duration || stream.duration || '0'),
    width: stream.width,
    height: stream.height,
    fps: Math.round(parseInt(num) / parseInt(den)),
    codec: stream.codec_name,
    bitrate: parseInt(stream.bit_rate || '0'),
  };
}
```

### Get Audio Information

```bash
ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of json input.mp4
```

### Check if File is Valid Video

```typescript
async function isValidVideo(filePath: string): Promise<boolean> {
  try {
    const { stderr } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=codec_name',
      '-of', 'csv=p=0',
      filePath,
    ]);
    return stderr.trim() === '';
  } catch {
    return false;
  }
}
```

---

## Part 7: Text & Watermarks

### Add Text Overlay

```bash
ffmpeg -i input.mp4 -vf "drawtext=text='Hello World':fontsize=48:fontcolor=white:x=(w-text_w)/2:y=h-th-50" output.mp4
```

```typescript
async function addTextOverlay(
  inputPath: string,
  outputPath: string,
  text: string,
  options: {
    fontSize?: number;
    fontColor?: string;
    position?: 'top' | 'center' | 'bottom';
  } = {}
): Promise<string> {
  const {
    fontSize = 48,
    fontColor = 'white',
    position = 'bottom'
  } = options;
  
  const yPosition = {
    top: '50',
    center: '(h-text_h)/2',
    bottom: 'h-text_h-50',
  }[position];
  
  await execFileAsync('ffmpeg', [
    '-i', inputPath,
    '-vf', `drawtext=text='${text}':fontsize=${fontSize}:fontcolor=${fontColor}:x=(w-text_w)/2:y=${yPosition}:shadowcolor=black:shadowx=2:shadowy=2`,
    '-c:a', 'copy',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

### Add Image Watermark

```typescript
async function addWatermark(
  inputPath: string,
  watermarkPath: string,
  outputPath: string,
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'bottom-right',
  opacity: number = 0.7
): Promise<string> {
  const positions = {
    'top-left': '10:10',
    'top-right': 'W-w-10:10',
    'bottom-left': '10:H-h-10',
    'bottom-right': 'W-w-10:H-h-10',
  };
  
  await execFileAsync('ffmpeg', [
    '-i', inputPath,
    '-i', watermarkPath,
    '-filter_complex', `[1:v]format=rgba,colorchannelmixer=aa=${opacity}[wm];[0:v][wm]overlay=${positions[position]}`,
    '-c:a', 'copy',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

---

## Part 8: Advanced Filters

### Speed Adjustment

```bash
# 2x faster
ffmpeg -i input.mp4 -vf "setpts=0.5*PTS" -af "atempo=2.0" output.mp4

# 0.5x slower
ffmpeg -i input.mp4 -vf "setpts=2.0*PTS" -af "atempo=0.5" output.mp4
```

### Reverse Video

```bash
ffmpeg -i input.mp4 -vf reverse -af areverse output.mp4
```

### Fade In/Out

```bash
# 1 second fade in
ffmpeg -i input.mp4 -vf "fade=t=in:st=0:d=1" -af "afade=t=in:st=0:d=1" output.mp4

# 1 second fade out at end
ffmpeg -i input.mp4 -vf "fade=t=out:st=9:d=1" -af "afade=t=out:st=9:d=1" output.mp4
```

### Color Grading

```bash
# Increase contrast
ffmpeg -i input.mp4 -vf "eq=contrast=1.2:brightness=0.1" output.mp4

# Saturation boost
ffmpeg -i input.mp4 -vf "eq=saturation=1.3" output.mp4
```

---

## Part 9: Encoding Settings

### Presets

| Preset | Speed | Quality | Use Case |
|--------|-------|---------|----------|
| `ultrafast` | Fastest | Lowest | Real-time streaming |
| `fast` | Fast | Good | Quick processing |
| `medium` | Medium | Better | Default |
| `slow` | Slow | High | Archival |
| `veryslow` | Slowest | Best | Final export |

### CRF (Constant Rate Factor)

| CRF | Quality | Use Case |
|-----|---------|----------|
| 18-22 | High | Professional |
| 23 | Default | General use |
| 24-28 | Medium | Web delivery |
| 28+ | Low | Bandwidth limited |

### Recommended Encoding

```typescript
async function encodeForWeb(
  inputPath: string,
  outputPath: string,
  quality: 'high' | 'medium' | 'low' = 'medium'
): Promise<string> {
  const crfMap = { high: 20, medium: 23, low: 28 };
  const presetMap = { high: 'slow', medium: 'fast', low: 'veryfast' };
  
  await execFileAsync('ffmpeg', [
    '-i', inputPath,
    '-c:v', 'libx264',
    '-preset', presetMap[quality],
    '-crf', String(crfMap[quality]),
    '-c:a', 'aac',
    '-b:a', '128k',
    '-movflags', '+faststart',
    '-y', outputPath,
  ]);
  
  return outputPath;
}
```

---

## Part 10: Complete Production Implementation

This is the actual implementation used in Story Weaver AI:

```typescript
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { logger } from '../logger';

const execFileAsync = promisify(execFile);
export const TEMP_DIR = process.env.TEMP_DIR || path.join(os.tmpdir(), 'story-weaver');

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

export interface CompositionOptions {
  positionX?: number;  // 0-1 normalized
  positionY?: number;  // 0-1 normalized
  scale?: number;      // 0-1 of background
  blur?: number;       // Blur amount
  shadowOpacity?: number;
}

const DEFAULT_OPTIONS: CompositionOptions = {
  positionX: 0.5,
  positionY: 0.5,
  scale: 0.5,
  blur: 0,
  shadowOpacity: 0.3,
};

export async function composeImagesLocal(
  backgroundUrl: string,
  characterUrl: string,
  options: CompositionOptions = {}
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const timestamp = Date.now();
  const bgPath = path.join(TEMP_DIR, `bg-${timestamp}.png`);
  const charPath = path.join(TEMP_DIR, `char-${timestamp}.png`);
  const outputPath = path.join(TEMP_DIR, `composed-${timestamp}.png`);

  try {
    // Download images
    await Promise.all([
      downloadFile(backgroundUrl, bgPath),
      downloadFile(characterUrl, charPath),
    ]);

    // Get background dimensions
    const { stdout: bgInfo } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height',
      '-of', 'csv=p=0',
      bgPath,
    ]);
    
    const [bgWidth, bgHeight] = bgInfo.trim().split(',').map(Number);
    
    // Build filter chain
    const filterChain = buildOverlayFilter(opts, bgWidth, bgHeight);

    // Execute composition
    await execFileAsync('ffmpeg', [
      '-i', bgPath,
      '-i', charPath,
      '-filter_complex', filterChain,
      '-frames:v', '1',
      '-y', outputPath,
    ]);

    // Cleanup inputs
    try { fs.unlinkSync(bgPath); } catch {}
    try { fs.unlinkSync(charPath); } catch {}

    return outputPath;
  } catch (error) {
    try { if (fs.existsSync(bgPath)) fs.unlinkSync(bgPath); } catch {}
    try { if (fs.existsSync(charPath)) fs.unlinkSync(charPath); } catch {}
    throw error;
  }
}

function buildOverlayFilter(
  options: CompositionOptions,
  bgWidth: number,
  bgHeight: number
): string {
  const { positionX = 0.5, positionY = 0.5, scale = 0.5, blur = 0 } = options;
  
  const scaledWidth = Math.round(bgWidth * scale);
  const scaledHeight = Math.round(bgHeight * scale);
  
  const overlayX = Math.round((bgWidth - scaledWidth) * positionX);
  const overlayY = Math.round((bgHeight - scaledHeight) * positionY);
  
  let filterChain = '[1:v]';
  
  if (blur > 0) {
    filterChain += `boxblur=${blur}:${blur},`;
  }
  
  filterChain += `scale=${scaledWidth}:${scaledHeight}`;
  
  return `${filterChain}[0:v]overlay=${overlayX}:${overlayY}:format=auto`;
}

export interface TransitionConfig {
  type: 'fade' | 'crossfade' | 'swipe-left' | 'swipe-right' | 'zoom';
  duration: number;
}

export async function mergeVideosLocal(videoUrls: string[]): Promise<string> {
  const timestamp = Date.now();
  const outputPath = path.join(TEMP_DIR, `merged-${timestamp}.mp4`);

  if (videoUrls.length === 0) {
    throw new Error('No video URLs to merge');
  }

  if (videoUrls.length === 1) {
    const localPath = await downloadFile(videoUrls[0], path.join(TEMP_DIR, `single-${timestamp}.mp4`));
    return localPath;
  }

  // Download all videos
  const videoPaths: string[] = [];
  for (let i = 0; i < videoUrls.length; i++) {
    const videoPath = path.join(TEMP_DIR, `segment-${timestamp}-${i}.mp4`);
    await downloadFile(videoUrls[i], videoPath);
    videoPaths.push(videoPath);
  }

  // Create concat list
  const listPath = path.join(TEMP_DIR, `list-${timestamp}.txt`);
  const listContent = videoPaths.map(p => `file '${p}'`).join('\n');
  fs.writeFileSync(listPath, listContent);

  // Merge videos
  await execFileAsync('ffmpeg', [
    '-f', 'concat',
    '-safe', '0',
    '-i', listPath,
    '-c', 'copy',
    '-y', outputPath,
  ]);

  // Cleanup
  try { fs.unlinkSync(listPath); } catch {}
  videoPaths.forEach(p => { try { fs.unlinkSync(p); } catch {} });

  return outputPath;
}

export async function addAudioToVideo(
  videoPath: string,
  audioPath: string,
  outputPath: string,
  volume: number = 1.0
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', videoPath,
    '-i', audioPath,
    '-filter_complex', `[1:a]volume=${volume}[a1];[0:a][a1]amix=inputs=2:duration=first[aout]`,
    '-map', '0:v',
    '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-y', outputPath,
  ]);

  return outputPath;
}

export async function generateThumbnail(
  videoPath: string,
  timestamp: number = 0,
  outputPath: string
): Promise<string> {
  await execFileAsync('ffmpeg', [
    '-i', videoPath,
    '-ss', String(timestamp),
    '-vframes', '1',
    '-q:v', '2',
    '-y', outputPath,
  ]);

  return outputPath;
}

export function cleanupOldFiles(maxAgeMs: number = 3600000): void {
  const now = Date.now();
  try {
    const files = fs.readdirSync(TEMP_DIR);
    let cleaned = 0;
    for (const file of files) {
      const filePath = path.join(TEMP_DIR, file);
      try {
        const stats = fs.statSync(filePath);
        if (now - stats.mtimeMs > maxAgeMs) {
          fs.unlinkSync(filePath);
          cleaned++;
        }
      } catch {}
    }
    if (cleaned > 0) {
      logger.info({ cleaned }, 'Cleaned up old temp files');
    }
  } catch (err) {
    logger.error(err, 'Error cleaning up temp files');
  }
}

// Run cleanup every 10 minutes
setInterval(() => cleanupOldFiles(), 600000);
```

---

## Error Handling

### Common FFmpeg Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `Invalid data found` | Corrupt input | Validate file with ffprobe |
| `No such file or directory` | Missing input | Check file paths |
| `Output file is empty` | Filter error | Check filter syntax |
| `Codec not supported` | Missing encoder | Install full ffmpeg |

### Error Handling Pattern

```typescript
async function safeFFmpeg(args: string[]): Promise<string> {
  try {
    const { stdout, stderr } = await execFileAsync('ffmpeg', args);
    
    // Check for errors in stderr
    if (stderr.includes('Error') || stderr.includes('failed')) {
      logger.warn({ stderr }, 'FFmpeg warning');
    }
    
    return stdout;
  } catch (error) {
    // Parse error message
    const message = error.message || String(error);
    
    if (message.includes('Invalid data')) {
      throw new Error('Input file is corrupt or unsupported');
    }
    if (message.includes('No such file')) {
      throw new Error('Input file not found');
    }
    if (message.includes('Output file')) {
      throw new Error('Failed to write output file');
    }
    
    throw new Error(`FFmpeg error: ${message}`);
  }
}
```

---

## Performance Tips

1. **Use `-c copy`** when possible (no re-encoding)
2. **Place `-ss` before `-i`** for fast seeking
3. **Use `-preset fast`** for quick processing
4. **Set `-threads`** based on CPU cores
5. **Use `-movflags +faststart`** for web videos
6. **Batch operations** with filter_complex

---

## Security Considerations

### Sanitize File Paths

```typescript
function sanitizePath(input: string): string {
  return input
    .replace(/\.\./g, '')           // Remove path traversal
    .replace(/[<>:"|?*]/g, '')      // Remove invalid chars
    .replace(/\\/g, '/')            // Normalize separators
    .replace(/\/+/g, '/');          // Remove duplicate slashes
}
```

### Sanitize for Filter Strings

```typescript
function sanitizeForFFmpeg(input: string): string {
  return input
    .replace(/'/g, "'\\''")   // Escape single quotes
    .replace(/;/g, '')        // Remove command separators
    .replace(/\|/g, '')       // Remove pipes
    .replace(/`/g, '')        // Remove backticks
    .replace(/\$/g, '')       // Remove variable references
    .replace(/\n/g, '')       // Remove newlines
    .replace(/\r/g, '');      // Remove carriage returns
}
```

---

## Related Documentation

- [FFmpeg Official Documentation](https://ffmpeg.org/documentation.html)
- [FFmpeg Wiki](https://trac.ffmpeg.org/wiki)
- [FFmpeg Filters Documentation](https://ffmpeg.org/ffmpeg-filters.html)
- [FFprobe Documentation](https://ffmpeg.org/ffprobe.html)