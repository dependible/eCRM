# Dependify Demo Video

Professional demo video for Dependify Evangelism CRM using Remotion, with AI-generated voiceover and images.

## Quick Start

```bash
# Install dependencies
cd video-demo
npm install

# Run Remotion Studio (preview)
npm run dev
```

## Full Workflow

### Step 1: Generate Assets

```bash
# Generate background images with Runware AI
npm run generate:images

# Capture app screenshots with Browserless
npm run generate:screenshots

# Generate Nigerian-accent voiceover with ElevenLabs
npm run generate:voiceover

# Or run all at once
npm run generate:all
```

### Step 2: Preview in Studio

```bash
npm run dev
```

Open http://localhost:3000 to preview the video in Remotion Studio.

### Step 3: Render Final Video

```bash
# Render full video
npm run render

# Output: out/dependify-demo.mp4
```

## Video Structure

| Scene | Duration | Content |
|-------|----------|---------|
| 1 | ~20s | Problem: 43,000 → 1,800 statistic |
| 2 | ~25s | Tragedy: 4,000 names story |
| 3 | ~25s | FOMO: Cost vs retention |
| 4 | ~25s | Divine: Scriptural accountability |
| 5 | ~15s | Solution: Dependify intro |
| 6 | ~30s | Features: 6 key capabilities |
| 7 | ~20s | CTA: Call to action |

## Environment Variables

Create `.env` file with:

```env
RUNWARE_API_KEY=your_runware_key
ELEVENLABS_API_KEY=your_elevenlabs_key
BROWSERLESS_TOKEN=your_browserless_token
BROWSERLESS_URL=http://browserless.example.com
APP_URL=http://localhost:3000
```

## Statistics Used (Facts Only)

1. **Abuja Megachurch**: 43,000 registered converts → 1,800 established (95.8% loss)
2. **Pastor's Story**: 4,000 names after programme, follow-up team stopped responding

## Voiceover

Generated with ElevenLabs using Nigerian English accent for authentic delivery.

## Tech Stack

- **Remotion** - React-based video creation
- **Runware** - AI image generation
- **ElevenLabs** - Text-to-speech
- **Browserless** - Screenshot capture

## File Structure

```
video-demo/
├── public/
│   ├── audio/           # Generated voiceover MP3s
│   ├── images/          # Generated background images
│   └── screenshots/     # App screenshots
├── src/
│   ├── compositions/
│   │   ├── scenes/      # Scene components
│   │   ├── DependifyDemo.tsx
│   │   └── RemotionRoot.tsx
│   ├── lib/
│   │   └── get-audio-duration.ts
│   ├── scripts/
│   │   ├── generate-images.ts
│   │   ├── generate-screenshots.ts
│   │   └── generate-voiceover.ts
│   └── index.ts
├── .env
├── package.json
└── tsconfig.json
```
