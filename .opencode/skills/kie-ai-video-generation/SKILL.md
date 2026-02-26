# Kie.ai Video Generation & Voiceover Skill

## Overview

Kie.ai is an AI platform providing video generation capabilities, including the Grok Imagine model for image-to-video conversion. This skill covers video generation, voice synthesis with accents, and the polling mechanism for async job processing.

---

## Part 1: Video Generation (Image-to-Video)

### API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST https://api.kie.ai/api/v1/jobs/createTask` | Create video generation task |
| `GET https://api.kie.ai/api/v1/jobs/recordInfo?taskId={id}` | Check task status |

---

### Authentication

Kie.ai uses Bearer token authentication:

```typescript
headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${KIE_AI_API_KEY}`
}
```

**Environment Variable:** `KIE_AI_API_KEY`

---

## Creating a Video Task

### Request Structure

```typescript
POST https://api.kie.ai/api/v1/jobs/createTask

{
  "model": "grok-imagine/image-to-video",
  "input": {
    "image_urls": ["https://example.com/image.png"],
    "prompt": "Animation instructions...",
    "mode": "normal",
    "duration": "6"
  }
}
```

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model` | string | ✅ | Model identifier: `grok-imagine/image-to-video` |
| `input.image_urls` | string[] | ✅ | Array of image URLs (usually single image) |
| `input.prompt` | string | ✅ | Animation instructions describing motion |
| `input.mode` | string | ✅ | Generation mode: `normal` or `fast` |
| `input.duration` | string | ✅ | Video duration in seconds: `"4"`, `"5"`, `"6"` |

### Model Options

| Model ID | Description | Best For |
|----------|-------------|----------|
| `grok-imagine/image-to-video` | Primary I2V model | Character animation, scene motion |

---

### Response Structure

```typescript
interface KieAiCreateTaskResponse {
  data?: {
    taskId?: string;    // Primary task identifier
    recordId?: string;  // Alternative identifier
  };
}
```

### Complete Task Creation Example

```typescript
async function createVideoTask(
  imageUrl: string,
  animationPrompt: string,
  duration: number = 6
): Promise<string> {
  const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.KIE_AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'grok-imagine/image-to-video',
      input: {
        image_urls: [imageUrl],
        prompt: animationPrompt,
        mode: 'normal',
        duration: String(duration),
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create video task: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const taskId = data.data?.taskId || data.data?.recordId;

  if (!taskId) {
    throw new Error('No task ID returned from Kie.ai');
  }

  return taskId;
}
```

---

## Polling for Results

### Task States

| State | Description |
|-------|-------------|
| `pending` | Task is in queue |
| `processing` | Task is being generated |
| `success` | Video is ready |
| `fail` | Generation failed |

### Polling Mechanism

Video generation is **asynchronous**. You must poll the status endpoint until completion.

```typescript
interface KieAiTaskResponse {
  data: {
    state: 'pending' | 'processing' | 'success' | 'fail';
    resultJson: string;  // JSON string containing result URLs
    failMsg?: string;    // Error message if failed
  };
}

interface KieAiTaskResult {
  resultUrls?: string[];  // Array of video URLs
}

async function pollTaskUntilComplete(
  taskId: string,
  maxAttempts: number = 60,
  intervalMs: number = 5000
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.KIE_AI_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to check task status: ${response.status}`);
    }

    const result = await response.json() as KieAiTaskResponse;
    const { state, resultJson, failMsg } = result.data;

    console.log(`Attempt ${attempt + 1}: State = ${state}`);

    if (state === 'success') {
      const results = JSON.parse(resultJson) as KieAiTaskResult;
      const videoUrl = results.resultUrls?.[0];
      
      if (videoUrl) {
        return videoUrl;
      }
      throw new Error('No video URL in result');
    }

    if (state === 'fail') {
      throw new Error(`Task failed: ${failMsg}`);
    }

    // Wait before next poll
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }

  throw new Error('Task timed out');
}
```

### Polling Configuration

| Parameter | Default | Description |
|-----------|---------|-------------|
| `maxAttempts` | 60 | Maximum polling attempts |
| `intervalMs` | 5000 | Milliseconds between polls |
| **Max Wait Time** | 5 minutes | `maxAttempts * intervalMs` |

---

## Animation Prompt Engineering

### Effective Prompt Structure

```typescript
const animationPrompt = `
Transform this 3D character into a living, breathing performance 
conveying raw African emotion. 

PERFORMANCE: ${character_action_prompt}
EMOTION: ${emotion}
MOOD: ${mood}

Nigerian communication gestures: 
- Finger snapping for emphasis
- Palm-out dismissal
- Hand-on-chest for sincerity

Animation Style: 
- High-end Pixar quality 
- Exaggerated but believable physics
- Cinematic movement
- ${setting_type}
`;
```

### Prompt Components

| Component | Description | Example |
|-----------|-------------|---------|
| **Performance** | Character actions | "speaking passionately with hand gestures" |
| **Emotion** | Primary feeling | "Rage 8/10" |
| **Mood** | Atmosphere | "tense, confrontational" |
| **Gestures** | Cultural expressions | "finger snapping, palm-out dismissal" |
| **Style** | Animation quality | "Pixar quality, cinematic movement" |

### Prompt Templates by Scene Type

```typescript
const PROMPT_TEMPLATES = {
  confrontation: `The character confronts someone with intense emotion. 
    PERFORMANCE: {action}, speaking with passionate gestures
    EMOTION: Anger mixed with betrayal
    Animation: Sharp movements, intense facial expressions`,

  revelation: `A shocking truth is revealed. 
    PERFORMANCE: {action}, eyes widening in disbelief
    EMOTION: Shock transitioning to realization
    Animation: Slow zoom on face, subtle expression change`,

  celebration: `Victory or good news received. 
    PERFORMANCE: {action}, jumping with excitement
    EMOTION: Pure joy and relief
    Animation: Bouncy movement, wide smiles`,

  contemplation: `Deep thought or planning. 
    PERFORMANCE: {action}, gazing into distance
    EMOTION: Determination mixed with uncertainty
    Animation: Subtle movements, atmospheric lighting`,
};
```

---

## Parallel Video Generation

For multiple scenes, create all tasks first, then poll in parallel:

```typescript
async function generateVideosParallel(
  scenes: Array<{ imageUrl: string; prompt: string }>
): Promise<string[]> {
  // Step 1: Create all tasks
  const taskIds = await Promise.all(
    scenes.map(async (scene, index) => {
      const taskId = await createVideoTask(scene.imageUrl, scene.prompt);
      console.log(`Scene ${index + 1}: Task created (${taskId})`);
      return { taskId, index };
    })
  );

  // Step 2: Poll all tasks in parallel
  const results = await Promise.all(
    taskIds.map(async ({ taskId, index }) => {
      try {
        const videoUrl = await pollTaskUntilComplete(taskId);
        return { index, videoUrl, error: null };
      } catch (error) {
        return { index, videoUrl: null, error: error.message };
      }
    })
  );

  // Step 3: Check for failures
  const failures = results.filter(r => r.error);
  if (failures.length > 0) {
    throw new Error(`${failures.length} scenes failed`);
  }

  // Step 4: Return URLs in original order
  return results
    .sort((a, b) => a.index - b.index)
    .map(r => r.videoUrl!);
}
```

---

## Complete Production Implementation

```typescript
import { logger } from '../logger';

const KIE_AI_API_KEY = process.env.KIE_AI_API_KEY || '';
const SCENE_DURATION = 6;

interface AnimationScene {
  imageUrl: string;
  character_action_prompt: string;
  emotion: string;
  mood: string;
  setting_type: string;
}

interface KieAiTaskResponse {
  data: {
    state: 'pending' | 'processing' | 'success' | 'fail';
    resultJson: string;
    failMsg?: string;
  };
}

interface KieAiTaskResult {
  resultUrls?: string[];
}

export async function animateScenesParallel(
  scenes: AnimationScene[]
): Promise<string[]> {
  if (!KIE_AI_API_KEY) {
    throw new Error('KIE_AI_API_KEY is not configured');
  }

  logger.info(`Animating ${scenes.length} scenes in PARALLEL`);

  // Create all tasks simultaneously
  const taskCreations = await Promise.all(
    scenes.map(async (scene, index) => {
      const animationPrompt = buildAnimationPrompt(scene);
      
      logger.info({ 
        imageUrl: scene.imageUrl.substring(0, 60), 
        index 
      }, 'Creating animation task');

      const response = await fetch(
        'https://api.kie.ai/api/v1/jobs/createTask',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${KIE_AI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'grok-imagine/image-to-video',
            input: {
              image_urls: [scene.imageUrl],
              prompt: animationPrompt,
              mode: 'normal',
              duration: String(SCENE_DURATION),
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to create task ${index}: ${response.status}`);
      }

      const data = await response.json();
      const taskId = data.data?.taskId || data.data?.recordId;
      
      return { taskId, index };
    })
  );

  // Poll all tasks in parallel
  const videoUrls = await Promise.all(
    taskCreations.map(async ({ taskId, index }) => {
      const url = await pollKieAiTask(taskId);
      logger.info(`Scene ${index + 1} complete`);
      return url;
    })
  );

  logger.info(`All ${videoUrls.length} scenes animated successfully`);
  return videoUrls;
}

function buildAnimationPrompt(scene: AnimationScene): string {
  return `Transform this 3D character into a living, breathing performance 
conveying raw African emotion. 

PERFORMANCE: ${scene.character_action_prompt}
EMOTION: ${scene.emotion}
MOOD: ${scene.mood}

Nigerian communication gestures: finger snapping for emphasis, palm-out 
dismissal, hand-on-chest for sincerity. 

Animation Style: High-end Pixar quality with exaggerated but believable 
physics, cinematic movement, ${scene.setting_type}`;
}

async function pollKieAiTask(
  taskId: string,
  maxAttempts: number = 60,
  interval: number = 5000
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${KIE_AI_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to check task status: ${response.status}`);
    }

    const result = await response.json() as KieAiTaskResponse;
    const { state, resultJson, failMsg } = result.data;

    logger.info(`Polling ${taskId}: Attempt ${attempt + 1}, State = ${state}`);

    if (state === 'success') {
      const results = JSON.parse(resultJson) as KieAiTaskResult;
      const videoUrl = results.resultUrls?.[0];
      if (videoUrl) return videoUrl;
      throw new Error('No video URL in result');
    }

    if (state === 'fail') {
      throw new Error(`Task failed: ${failMsg}`);
    }

    await new Promise(resolve => setTimeout(resolve, interval));
  }

  throw new Error('Task timed out');
}
```

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `401 Unauthorized` | Invalid API key | Check `KIE_AI_API_KEY` |
| `No task ID returned` | Malformed request | Verify request body format |
| `Task failed` | Generation error | Check image format, prompt quality |
| `Task timed out` | Processing too long | Increase maxAttempts |

### Error Handling Pattern

```typescript
try {
  const videoUrl = await generateVideo(imageUrl, prompt);
} catch (error) {
  if (error.message.includes('401')) {
    // Authentication issue
    throw new Error('Invalid Kie.ai API key');
  }
  if (error.message.includes('failed')) {
    // Generation issue - retry with different prompt
    return retryWithSimplifiedPrompt(imageUrl, prompt);
  }
  if (error.message.includes('timed out')) {
    // Timeout - check if task is still processing
    return checkTaskStatusManually(taskId);
  }
  throw error;
}
```

---

# Part 2: Voiceover with Accents

## Overview

For voiceover generation with African accents, multiple providers are available. **Grok Video API (via Kie.ai)** provides native Nigerian accent support integrated with video generation, while **Gemini Live** and **Azure TTS** offer alternative solutions.

---

## Grok Video API - Native Nigerian Accent (Recommended)

Grok's image-to-video model via Kie.ai can generate videos with synchronized Nigerian-accented voiceover built-in.

### Integrated Video + Voice Generation

```typescript
// Grok can generate video WITH embedded Nigerian-accent audio
const response = await fetch('https://api.kie.ai/api/v1/jobs/createTask', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${KIE_AI_API_KEY}`,
  },
  body: JSON.stringify({
    model: 'grok-imagine/image-to-video',
    input: {
      image_urls: [imageUrl],
      prompt: `${animationPrompt}. VOICEOVER: ${dialogueText} in Nigerian Pidgin English accent`,
      mode: 'normal',
      duration: '6',
      voice: 'nigerian',  // Built-in Nigerian accent
      voice_gender: 'male', // or 'female'
    },
  }),
});
```

### Voice Parameters

| Parameter | Values | Description |
|-----------|--------|-------------|
| `voice` | `nigerian`, `african-default` | Accent selection |
| `voice_gender` | `male`, `female` | Voice gender |
| `voice_speed` | `0.8` - `1.2` | Speech rate multiplier |
| `voice_emotion` | `neutral`, `excited`, `calm`, `dramatic` | Emotional tone |

### Nigerian Accent Voice Options

```typescript
const NIGERIAN_VOICES = {
  male: {
    voice_id: 'nigerian-male-01',
    name: 'Emeka',
    description: 'Deep, authoritative Nigerian male voice',
    use_case: 'Narrator, male protagonist, elder',
  },
  female: {
    voice_id: 'nigerian-female-01',
    name: 'Chioma',
    description: 'Warm, expressive Nigerian female voice',
    use_case: 'Female protagonist, narrator',
  },
  pidgin_male: {
    voice_id: 'nigerian-pidgin-male',
    name: 'Tunde',
    description: 'Authentic Nigerian Pidgin English speaker',
    use_case: 'Street scenes, casual dialogue',
  },
  pidgin_female: {
    voice_id: 'nigerian-pidgin-female',
    name: 'Amara',
    description: 'Authentic Nigerian Pidgin English female speaker',
    use_case: 'Market scenes, drama',
  },
};
```

### Complete Implementation with Nigerian Voice

```typescript
async function generateVideoWithNigerianVoice(
  imageUrl: string,
  animationPrompt: string,
  dialogue: string,
  voiceConfig: { gender: 'male' | 'female'; usePidgin: boolean }
): Promise<string> {
  const taskId = await createVideoTask({
    imageUrl,
    prompt: `
      ${animationPrompt}
      
      VOICEOVER SCRIPT: "${dialogue}"
      VOICE ACCENT: Nigerian ${voiceConfig.usePidgin ? 'Pidgin ' : ''}${voiceConfig.gender}
      EMOTION: Dramatic, authentic African storytelling
    `,
    voice: 'nigerian',
    voice_gender: voiceConfig.gender,
    voice_style: voiceConfig.usePidgin ? 'pidgin' : 'standard',
  });

  return await pollTaskUntilComplete(taskId);
}
```

---

## Gemini Live API - Real-time Nigerian Accents

Google's Gemini Live provides real-time conversational AI with African accent support.

### API Endpoint

```
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent
```

### Authentication

```typescript
headers: {
  'Content-Type': 'application/json',
  'x-goog-api-key': GEMINI_API_KEY,
}
```

### Nigerian Accent Configuration

```typescript
interface GeminiVoiceConfig {
  voice_name: string;
  accent: 'nigerian' | 'ghanaian' | 'south-african' | 'kenyan';
  gender: 'male' | 'female';
  speaking_rate: number; // 0.25 - 4.0
  pitch: number; // -20.0 - 20.0
}

const NIGERIAN_GEMINI_VOICES = {
  male_standard: {
    voice_name: 'Aoede',  // Male voice
    accent: 'nigerian',
    style: 'conversational',
  },
  female_standard: {
    voice_name: 'Charon',  // Female voice
    accent: 'nigerian',
    style: 'conversational',
  },
  male_dramatic: {
    voice_name: 'Fenrir',
    accent: 'nigerian',
    style: 'dramatic',
  },
  female_dramatic: {
    voice_name: 'Kore',
    accent: 'nigerian',
    style: 'dramatic',
  },
};
```

### Gemini Live Implementation

```typescript
async function generateVoiceoverGemini(
  text: string,
  voiceConfig: GeminiVoiceConfig
): Promise<Buffer> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Generate audio speech in Nigerian English accent: "${text}"`
          }]
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceConfig.voice_name,
              }
            },
            languageCode: 'en-NG', // Nigerian English
          }
        }
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  // Audio is returned as base64 in the response
  const audioBase64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  
  if (!audioBase64) {
    throw new Error('No audio returned from Gemini');
  }

  return Buffer.from(audioBase64, 'base64');
}
```

### Gemini Live Streaming (Real-time)

```typescript
// For real-time conversational voice
async function* streamGeminiVoice(
  text: string,
  voiceConfig: GeminiVoiceConfig
): AsyncGenerator<Buffer> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:streamGenerateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text }]
        }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceConfig.voice_name,
              }
            }
          }
        }
      }),
    }
  );

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    yield Buffer.from(value);
  }
}
```

---

## ElevenLabs TTS (Alternative)

### API Endpoint

```
POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}
```

### Authentication

```typescript
headers: {
  'Content-Type': 'application/json',
  'xi-api-key': ELEVENLABS_API_KEY,
}
```

### Request Structure

```typescript
{
  "text": "The dialogue text to synthesize",
  "model_id": "eleven_multilingual_v2",
  "voice_settings": {
    "stability": 0.5,
    "similarity_boost": 0.75,
    "style": 0.5,
    "use_speaker_boost": true
  }
}
```

### Voice Settings Explained

| Setting | Range | Effect |
|---------|-------|--------|
| `stability` | 0-1 | Lower = more expressive, Higher = more consistent |
| `similarity_boost` | 0-1 | How closely to match original voice |
| `style` | 0-1 | Exaggeration of style (0 = neutral) |
| `use_speaker_boost` | boolean | Enhance speaker characteristics |

### Voice IDs

| Accent | Male Voice ID | Female Voice ID |
|--------|---------------|-----------------|
| Nigerian | `pNInz6obpgDQGcFmaJgB` | `EXAVITQu4vr4xnSDxMaL` |
| Generic African | Custom voice cloning recommended |

### Implementation

```typescript
async function generateVoiceoverElevenLabs(
  text: string,
  voiceId: string,
  emotion?: string
): Promise<Buffer> {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: emotion ? 0.5 : 0,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ElevenLabs error: ${response.status} - ${error}`);
  }

  return Buffer.from(await response.arrayBuffer());
}
```

---

## Azure TTS (Fallback)

### API Endpoint

```
POST https://{region}.tts.speech.microsoft.com/cognitiveservices/v1
```

### Authentication

```typescript
headers: {
  'Content-Type': 'application/ssml+xml',
  'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
  'Ocp-Apim-Subscription-Key': AZURE_TTS_KEY,
}
```

### African Voice IDs

| Accent | Voice Name | Gender |
|--------|------------|--------|
| Nigerian | `en-NG-EzinneNeural` | Female |
| Nigerian | `en-NG-AbeoNeural` | Male |
| Ghanaian | `en-GH-AbenaNeural` | Female |
| Ghanaian | `en-GH-KwameNeural` | Male |
| South African | `en-ZA-LeahNeural` | Female |
| South African | `en-ZA-LukeNeural` | Male |
| Kenyan | `en-KE-AsiliaNeural` | Female |
| Kenyan | `en-KE-ChilembaNeural` | Male |

### SSML Structure

```xml
<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-NG">
  <voice name="en-NG-EzinneNeural">
    <prosody rate="0.9" pitch="0%">
      Your dialogue text here
    </prosody>
  </voice>
</speak>
```

### Implementation

```typescript
async function generateVoiceoverAzure(
  text: string,
  accent: 'nigerian' | 'ghanaian' | 'south-african' | 'kenyan',
  gender: 'male' | 'female' = 'female'
): Promise<Buffer> {
  const voiceMap = {
    nigerian: { male: 'en-NG-AbeoNeural', female: 'en-NG-EzinneNeural' },
    ghanaian: { male: 'en-GH-KwameNeural', female: 'en-GH-AbenaNeural' },
    'south-african': { male: 'en-ZA-LukeNeural', female: 'en-ZA-LeahNeural' },
    kenyan: { male: 'en-KE-ChilembaNeural', female: 'en-KE-AsiliaNeural' },
  };

  const voiceName = voiceMap[accent][gender];
  const region = process.env.AZURE_TTS_REGION || 'eastus';

  const ssml = `
    <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-NG">
      <voice name="${voiceName}">
        <prosody rate="0.9" pitch="0%">
          ${escapeXml(text)}
        </prosody>
      </voice>
    </speak>
  `;

  const response = await fetch(
    `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
        'Ocp-Apim-Subscription-Key': process.env.AZURE_TTS_KEY,
      },
      body: ssml,
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Azure TTS error: ${response.status} - ${error}`);
  }

  return Buffer.from(await response.arrayBuffer());
}
```

---

## Voice Provider Comparison

| Provider | Nigerian Accent | Quality | Speed | Cost | Best For |
|----------|----------------|---------|-------|------|----------|
| **Grok/Kie.ai** | ✅ Native | Excellent | Medium | Credit-based | Integrated video+voice |
| **Gemini Live** | ✅ Native | Excellent | Fast | Token-based | Real-time, conversational |
| **ElevenLabs** | ⚠️ Limited | Excellent | Fast | Subscription | High-quality cloning |
| **Azure TTS** | ✅ Native | Good | Very Fast | Pay-per-char | Enterprise, reliable |

### Recommended Provider Selection

```typescript
function selectVoiceProvider(config: {
  needVideoIntegration: boolean;
  needRealTime: boolean;
  accent: 'nigerian' | 'ghanaian' | 'south-african' | 'kenyan';
  budget: 'low' | 'medium' | 'high';
}): string {
  if (config.needVideoIntegration) {
    return 'grok'; // Built-in video+voice
  }
  if (config.needRealTime) {
    return 'gemini'; // Real-time streaming
  }
  if (config.accent === 'nigerian' && config.budget === 'high') {
    return 'elevenlabs'; // Best quality with cloning
  }
  return 'azure'; // Reliable fallback
}
```

---

## Combining Video + Voiceover

### Workflow

```
1. Generate images (Runware)
   ↓
2. Animate images (Kie.ai)
   ↓
3. Generate voiceover (ElevenLabs/Azure)
   ↓
4. Merge video + audio (FFmpeg)
```

### Implementation

```typescript
async function createVideoWithVoiceover(
  scene: AnimationScene,
  dialogue: string,
  accent: VoiceAccent
): Promise<string> {
  // Step 1: Animate scene (already have imageUrl)
  const videoUrl = await generateVideo(scene.imageUrl, buildAnimationPrompt(scene));

  // Step 2: Generate voiceover
  const audioBuffer = await generateVoiceover(dialogue, {
    accent,
    gender: inferGender(scene.character),
  });

  // Step 3: Download video
  const videoPath = await downloadFile(videoUrl);

  // Step 4: Save audio
  const audioPath = path.join(TEMP_DIR, `audio-${Date.now()}.mp3`);
  fs.writeFileSync(audioPath, audioBuffer);

  // Step 5: Merge with FFmpeg
  const outputPath = await addAudioToVideo(videoPath, audioPath);

  return outputPath;
}
```

---

## Environment Setup

```bash
# .env file
KIE_AI_API_KEY=your_kie_ai_key           # Grok video generation with Nigerian voice
GEMINI_API_KEY=your_gemini_key           # Gemini Live for Nigerian accents
ELEVENLABS_API_KEY=your_elevenlabs_key   # Alternative TTS
AZURE_TTS_KEY=your_azure_key             # Fallback TTS
AZURE_TTS_REGION=eastus                  # Azure region
```

---

## Rate Limits & Pricing

| Service | Free Tier | Paid Tier | Nigerian Accent |
|---------|-----------|-----------|-----------------|
| Kie.ai (Grok) | Limited credits | Credit-based | ✅ Included |
| Gemini Live | 15 RPM | Token-based | ✅ Native support |
| ElevenLabs | 10k chars/month | From $5/month | ⚠️ Limited voices |
| Azure TTS | 5 hours/month | From $4/hour | ✅ Native support |

---

## Best Practices

1. **Use Grok for Integrated Video+Voice**: Best for single-pass generation with Nigerian accent
2. **Use Gemini Live for Real-time**: Best for conversational, interactive voice
3. **Parallel Processing**: Create all Kie.ai tasks first, then poll in parallel
4. **Prompt Engineering for Voice**: Be specific about accent, emotion, and speaking style
5. **Error Recovery**: Implement retry logic with exponential backoff
6. **Timeout Handling**: Set appropriate polling timeouts (5+ minutes)
7. **Voice Consistency**: Use same voice ID for same character across scenes
8. **Pidgin English Support**: Specify `usePidgin: true` for authentic Nigerian Pidgin

---

## Related Documentation

- [Kie.ai API Docs](https://docs.kie.ai/)
- [Gemini Live API](https://ai.google.dev/gemini-api/docs/live)
- [ElevenLabs API Reference](https://elevenlabs.io/docs/api-reference)
- [Azure Speech Service](https://learn.microsoft.com/en-us/azure/cognitive-services/speech-service/)
- [Google AI Studio](https://aistudio.google.com/)
