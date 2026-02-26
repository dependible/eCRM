# Runware API Image Generation Skill

## Overview

Runware is a serverless GPU platform for AI image generation. This skill covers using Runware's Image Inference API to generate high-quality 3D animated images for the Story Weaver AI application.

---

## API Endpoint

```
POST https://api.runware.ai/v1/images/generation
```

---

## Authentication

Runware uses Bearer token authentication in the request header:

```typescript
headers: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${RUNWARE_API_KEY}`
}
```

**Environment Variable:** `RUNWARE_API_KEY`

---

## Required Parameters

### Core Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `taskType` | string | ✅ | Always `"imageInference"` for image generation |
| `taskUUID` | string (UUID v4) | ✅ | Unique identifier for tracking the task |
| `model` | string | ✅ | Model identifier (e.g., `bytedance:seedream@4.5`) |
| `positivePrompt` | string | ✅ | Text description of desired image |
| `width` | number | ✅ | Output image width in pixels |
| `height` | number | ✅ | Output image height in pixels |

### Optional Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `numberResults` | number | 1 | Number of images to generate (1-4) |
| `outputType` | string | "URL" | Output format: "URL" or "base64Data" |
| `outputFormat` | string | "png" | Image format: "png", "jpg", "webp" |
| `negativePrompt` | string | - | Elements to avoid (model-dependent support) |
| `seed` | number | random | Reproducibility seed |
| `steps` | number | model default | Inference steps |
| `CFGScale` | number | model default | Classifier-free guidance scale |
| `scheduler` | string | model default | Sampling scheduler |

---

## taskUUID - Critical Implementation Detail

### What is taskUUID?

The `taskUUID` is a **unique identifier** (UUID v4 format) that you generate for each image generation request. It serves multiple purposes:

1. **Request Tracking**: Identifies each generation request uniquely
2. **Idempotency**: Prevents duplicate processing if requests are retried
3. **Debugging**: Allows correlation between request and response
4. **Logging**: Essential for troubleshooting failed generations

### Generation Pattern

```typescript
import { v4 as uuidv4 } from 'uuid';

const taskUUID = uuidv4();
// Example: "550e8400-e29b-41d4-a716-446655440000"
```

### Important Rules

1. **Always generate a new UUID** for each image generation request
2. **Never reuse UUIDs** across different requests
3. **Log the UUID** for debugging and tracking
4. **Format**: Standard UUID v4 (36 characters with hyphens)

---

## Request Body Structure

Runware expects an **array** of task objects (batch processing supported):

```typescript
const requestBody = [{
  taskType: 'imageInference',
  taskUUID: '550e8400-e29b-41d4-a716-446655440000',
  model: 'bytedance:seedream@4.5',
  positivePrompt: 'Your enriched prompt here...',
  width: 2560,
  height: 1440,
  numberResults: 1,
  outputType: 'URL',
  outputFormat: 'png',
}];
```

---

## Available Models

### Recommended: ByteDance Seedream

```typescript
model: 'bytedance:seedream@4.5'
```

**Strengths:**
- Excellent 3D animated style
- Good at stylized characters
- Strong cultural accuracy
- Consistent output quality

**Best For:**
- 3D animated characters (Pixar style)
- African character generation
- Environmental backgrounds
- Consistent art style

### Other Available Models

| Model ID | Best For |
|----------|----------|
| `civitai:101055@128713` | Photorealistic portraits |
| `civitai:4384@128713` | Anime style |
| `stabilityai:sdxl-base-1.0` | General purpose |
| `runware:100@1` | Fast generation |

---

## Response Format

### Success Response

```typescript
interface RunwareResponse {
  data?: Array<{
    url?: string;       // Primary URL field
    imageURL?: string;  // Alternative URL field
    taskUUID?: string;  // Echo of request taskUUID
  }>;
}
```

### Response Example

```json
{
  "data": [
    {
      "url": "https://runware-results.s3.amazonaws.com/abc123.png",
      "imageURL": "https://runware-results.s3.amazonaws.com/abc123.png",
      "taskUUID": "550e8400-e29b-41d4-a716-446655440000"
    }
  ]
}
```

### URL Extraction Pattern

```typescript
const data = await response.json() as RunwareResponse;
const imageUrl = data.data?.[0]?.imageURL || data.data?.[0]?.url;
if (!imageUrl) throw new Error('No image URL returned from Runware');
```

---

## Prompt Engineering

### Background Prompts

Background prompts describe **environments only** - no people or characters.

#### Positive Prefix Template

```typescript
const BG_POSITIVE_PREFIX = `
  (Empty environment:1.6), 
  (no people:1.5), 
  Authentic African interior/exterior design, 
  cultural authenticity, 
  specific to Nigerian/West African aesthetic, 
  Cinematic composition, 
  atmospheric depth, 
  volumetric lighting with purpose, 
  moody color grading, 
  film grain texture, 
  8K resolution, 
  Unreal Engine 5 render quality, 
  physically based rendering, 
  raytraced global illumination, 
  subsurface scattering on surfaces, 
  micro-detail textures, 
  environmental storytelling through props, 
  Style: Disney Pixar 3D meets Nollywood realism, 
  exaggerated but authentic, 
  emotionally evocative environment, 
  Redshift render, 
  depth of field with narrative focus, 
  dramatic shadow play, 
`;
```

#### Negative Prompt (for unsupported models)

```typescript
const BG_NEGATIVE = `
  people, humans, characters, person, man, woman, child, 
  crowd, figure, silhouette, body parts, faces, hands, feet, 
  animals, pets, Generic Western interiors, sterile minimalism, 
  IKEA furniture, pristine conditions, overly perfect symmetry, 
  cold corporate aesthetic, Low quality, blurry, out of focus, 
  distorted geometry, warped perspective, noise, overexposed, 
  underexposed, flat lighting, sketch, drawing, painting, 
  2D illustration, cartoon render, pixelated, compression artifacts, 
  watermarks, text overlays, logos
`;
```

### Character Prompts

Character prompts describe **specific characters** with consistent visual details.

#### Positive Prefix Template

```typescript
const CHAR_POSITIVE_PREFIX = `
  A photorealistic 3D animated character with hyper-expressive African features, 
  CULTURAL AUTHENTICITY: Natural African hair texture with individual strand definition, 
  skin undertones with subsurface scattering, 
  culturally appropriate clothing with fabric physics, 
  TECHNICAL EXCELLENCE: Disney Pixar character design language, 
  exaggerated features that enhance emotion while maintaining dignity, 
  NOT caricature or stereotype, 
  detailed pore-level skin texturing, 
  Unreal Engine 5 character render, 
  Redshift shader quality, 
  8K texture resolution, 
  masterpiece quality, 
`;
```

### Prompt Enrichment Function

```typescript
function enrichPrompt(
  prompt: string, 
  type: 'background' | 'character'
): string {
  const prefix = type === 'background' 
    ? BG_POSITIVE_PREFIX 
    : CHAR_POSITIVE_PREFIX;
  
  return prefix + prompt;
}
```

---

## Complete Implementation Example

```typescript
import { v4 as uuidv4 } from 'uuid';

interface GenerateImageParams {
  prompt: string;
  type: 'background' | 'character';
  width?: number;
  height?: number;
}

interface RunwareResponse {
  data?: Array<{
    url?: string;
    imageURL?: string;
  }>;
}

async function generateImage(params: GenerateImageParams): Promise<string> {
  const { prompt, type, width = 2560, height = 1440 } = params;
  
  // 1. Generate unique task UUID
  const taskUUID = uuidv4();
  
  // 2. Enrich the prompt
  const enrichedPrompt = enrichPrompt(prompt, type);
  
  // 3. Build request body (must be an array)
  const requestBody = [{
    taskType: 'imageInference',
    taskUUID,
    model: 'bytedance:seedream@4.5',
    positivePrompt: enrichedPrompt,
    width,
    height,
    numberResults: 1,
    outputType: 'URL',
    outputFormat: 'png',
  }];
  
  // 4. Make API call
  const response = await fetch('https://api.runware.ai/v1/images/generation', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.RUNWARE_API_KEY}`,
    },
    body: JSON.stringify(requestBody),
  });
  
  // 5. Handle errors
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Runware API error: ${response.status} - ${error}`);
  }
  
  // 6. Parse response
  const data = await response.json() as RunwareResponse;
  
  // 7. Extract URL (check both fields)
  const imageUrl = data.data?.[0]?.imageURL || data.data?.[0]?.url;
  
  if (!imageUrl) {
    throw new Error('No image URL returned from Runware');
  }
  
  return imageUrl;
}
```

---

## Parallel Generation

For generating multiple images efficiently:

```typescript
async function generateImagesParallel(
  prompts: string[],
  type: 'background' | 'character'
): Promise<string[]> {
  // Create all tasks simultaneously
  const tasks = prompts.map(async (prompt, index) => {
    const taskUUID = uuidv4();
    
    console.log(`[${index + 1}/${prompts.length}] Generating with UUID: ${taskUUID}`);
    
    const response = await fetch('https://api.runware.ai/v1/images/generation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RUNWARE_API_KEY}`,
      },
      body: JSON.stringify([{
        taskType: 'imageInference',
        taskUUID,
        model: 'bytedance:seedream@4.5',
        positivePrompt: enrichPrompt(prompt, type),
        width: 2560,
        height: 1440,
        numberResults: 1,
        outputType: 'URL',
        outputFormat: 'png',
      }]),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to generate image ${index + 1}`);
    }
    
    const data = await response.json() as RunwareResponse;
    const url = data.data?.[0]?.imageURL || data.data?.[0]?.url;
    
    if (!url) {
      throw new Error(`No URL returned for image ${index + 1}`);
    }
    
    return url;
  });
  
  // Execute all tasks in parallel
  return Promise.all(tasks);
}
```

---

## Error Handling

### Common Errors

| HTTP Status | Error | Solution |
|-------------|-------|----------|
| 401 | Unauthorized | Check API key is valid and set |
| 400 | Bad Request | Validate request body format |
| 429 | Rate Limited | Implement exponential backoff |
| 500 | Server Error | Retry with backoff |
| 503 | Service Unavailable | Wait and retry |

### Error Handling Pattern

```typescript
async function generateWithRetry(
  params: GenerateImageParams,
  maxRetries: number = 3
): Promise<string> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await generateImage(params);
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on client errors
      if (error instanceof Error && error.message.includes('401')) {
        throw error;
      }
      
      // Exponential backoff
      const delay = Math.pow(2, attempt) * 1000;
      console.log(`Retry ${attempt + 1}/${maxRetries} after ${delay}ms`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError || new Error('Max retries exceeded');
}
```

---

## Timeout Configuration

Image generation can take 30-120 seconds. Always use appropriate timeouts:

```typescript
const RUNWARE_TIMEOUT = 120000; // 120 seconds

const response = await fetchWithTimeout(
  'https://api.runware.ai/v1/images/generation',
  {
    method: 'POST',
    headers: { /* ... */ },
    body: JSON.stringify(requestBody),
  },
  RUNWARE_TIMEOUT
);
```

---

## Image Dimensions Guide

### Recommended Sizes

| Use Case | Width | Height | Aspect Ratio |
|----------|-------|--------|--------------|
| 16:9 Video Frame | 2560 | 1440 | 16:9 |
| 9:16 (TikTok/Reels) | 1440 | 2560 | 9:16 |
| 1:1 (Instagram) | 2048 | 2048 | 1:1 |
| 4:5 (Instagram Portrait) | 1536 | 1920 | 4:5 |

### Size Limits

- **Minimum:** 512 x 512 pixels
- **Maximum:** 4096 x 4096 pixels (model dependent)
- **Recommended:** 1024-2560 for quality/speed balance

---

## Best Practices

### 1. Always Use Unique taskUUID

```typescript
// ✅ Correct
const taskUUID = uuidv4();

// ❌ Wrong
const taskUUID = 'fixed-id'; // Never use fixed IDs
```

### 2. Enrich Prompts for Consistency

```typescript
// ✅ Correct - enriched prompt
const prompt = CHAR_POSITIVE_PREFIX + userDescription;

// ❌ Wrong - bare prompt
const prompt = 'a man'; // Too vague, inconsistent results
```

### 3. Handle Both URL Fields

```typescript
// ✅ Correct
const url = data.data?.[0]?.imageURL || data.data?.[0]?.url;

// ❌ Wrong
const url = data.data[0].imageURL; // May be undefined
```

### 4. Use Parallel Generation for Batches

```typescript
// ✅ Correct - parallel
const images = await Promise.all(prompts.map(p => generateImage(p)));

// ❌ Wrong - sequential
for (const prompt of prompts) {
  await generateImage(prompt); // Slow!
}
```

### 5. Log taskUUID for Debugging

```typescript
console.log({ taskUUID, prompt: prompt.substring(0, 50) }, 'Generating image');
```

---

## Full Production Implementation

This is the actual implementation from Story Weaver AI:

```typescript
import { v4 as uuidv4 } from 'uuid';
import { fetchWithTimeout } from '../utils/fetch';
import { logger } from '../logger';
import { uploadFromUrl } from './uploadthing';

const RUNWARE_API_KEY = process.env.RUNWARE_API_KEY || '';
const RUNWARE_TIMEOUT = 120000;

const BG_POSITIVE_PREFIX = `(Empty environment:1.6), (no people:1.5), Authentic African interior/exterior design, cultural authenticity, specific to Nigerian/West African aesthetic, Cinematic composition, atmospheric depth, volumetric lighting with purpose, moody color grading, film grain texture, 8K resolution, Unreal Engine 5 render quality, physically based rendering, raytraced global illumination, subsurface scattering on surfaces, micro-detail textures, environmental storytelling through props, Style: Disney Pixar 3D meets Nollywood realism, exaggerated but authentic, emotionally evocative environment, Redshift render, depth of field with narrative focus, dramatic shadow play, `;

const CHAR_POSITIVE_PREFIX = `A photorealistic 3D animated character with hyper-expressive African features, CULTURAL AUTHENTICITY: Natural African hair texture with individual strand definition, skin undertones with subsurface scattering, culturally appropriate clothing with fabric physics, TECHNICAL EXCELLENCE: Disney Pixar character design language, exaggerated features that enhance emotion while maintaining dignity, NOT caricature or stereotype, detailed pore-level skin texturing, Unreal Engine 5 character render, Redshift shader quality, 8K texture resolution, masterpiece quality, `;

interface RunwareResponse {
  data?: Array<{
    url?: string;
    imageURL?: string;
  }>;
}

export const generateImages = async (
  prompts: string[],
  type: 'background' | 'character'
): Promise<string[]> => {
  const generateSingle = async (prompt: string, index: number): Promise<string> => {
    // 1. Generate unique task UUID
    const taskUUID = uuidv4();
    
    // 2. Enrich prompt based on type
    const enrichedPrompt = type === 'background' 
      ? BG_POSITIVE_PREFIX + prompt 
      : CHAR_POSITIVE_PREFIX + prompt;
    
    logger.info({ 
      index: index + 1, 
      total: prompts.length, 
      taskUUID, 
      type 
    }, 'Generating image');
    
    // 3. Make API call
    const response = await fetchWithTimeout(
      'https://api.runware.ai/v1/images/generation',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${RUNWARE_API_KEY}`,
        },
        body: JSON.stringify([{
          taskType: 'imageInference',
          taskUUID,
          model: 'bytedance:seedream@4.5',
          positivePrompt: enrichedPrompt,
          width: 2560,
          height: 1440,
          numberResults: 1,
          outputType: 'URL',
          outputFormat: 'png',
        }]),
      },
      RUNWARE_TIMEOUT
    );
    
    // 4. Handle errors
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Image generation failed: ${response.status} - ${error}`);
    }
    
    // 5. Extract URL
    const data = await response.json() as RunwareResponse;
    const runwareUrl = data.data?.[0]?.imageURL || data.data?.[0]?.url;
    
    if (!runwareUrl) {
      throw new Error('No image URL returned from Runware');
    }
    
    // 6. Upload to permanent storage (optional)
    logger.info({ index: index + 1 }, 'Uploading to permanent storage');
    const permanentUrl = await uploadFromUrl(runwareUrl, `${type}-${index}.png`);
    
    return permanentUrl;
  };
  
  // Execute all generations in parallel
  const results = await Promise.allSettled(
    prompts.map((prompt, i) => generateSingle(prompt, i))
  );
  
  // Check for failures
  const images: string[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      images.push(result.value);
    } else {
      logger.error(result.reason, 'Image generation failed');
      throw result.reason;
    }
  }
  
  return images;
};
```

---

## Troubleshooting

### Issue: "No image URL returned"

**Causes:**
1. API key invalid or expired
2. Model not available
3. Request body malformed

**Solution:**
```typescript
// Debug the response
const data = await response.json();
console.log('Runware response:', JSON.stringify(data, null, 2));
```

### Issue: "Request timeout"

**Causes:**
1. Server load high
2. Complex prompt
3. Network issues

**Solution:**
- Increase timeout to 120-180 seconds
- Implement retry logic
- Check Runware status page

### Issue: "Poor quality images"

**Causes:**
1. Weak prompt
2. Wrong model
3. Missing enrichment

**Solution:**
- Use prompt enrichment prefixes
- Try different models
- Increase resolution

---

## Environment Setup

```bash
# .env file
RUNWARE_API_KEY=rw-xxxxxxxxxxxxxxxx
```

**Get API Key:** https://runware.ai/

---

## Rate Limits

Runware uses a credit-based system:

- **Free Tier:** Limited credits per month
- **Pro Tier:** Higher limits, priority queue
- **Enterprise:** Custom limits, dedicated support

Check your usage in the Runware dashboard.

---

## Related Documentation

- [Runware Official Docs](https://docs.runware.ai/)
- [ByteDance Seedream Model](https://huggingface.co/ByteDance/SDXL-Seedream)
- [Prompt Engineering Guide](https://docs.runware.ai/en/guides/prompt-engineering)
