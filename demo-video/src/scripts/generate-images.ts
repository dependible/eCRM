// ============================================
// Runware AI Image Generator
// Generates cinematic images for demo video scenes
// ============================================
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const API_KEY = process.env.RUNWARE_API_KEY!;
const OUTPUT_DIR = join(import.meta.dir, '../../public/images');

// Image prompts for each scene
const IMAGE_REQUESTS = [
  {
    id: 'church-congregation',
    prompt:
      'A vibrant Nigerian Pentecostal church congregation during an emotional altar call, hundreds of people with raised hands, dramatic warm stage lighting, modern megachurch interior with contemporary worship setup, realistic cinematic photography, 8k ultra quality, shallow depth of field',
    negativePrompt: 'cartoon, anime, illustration, painting, blurry, low quality, watermark, text',
  },
  {
    id: 'empty-chairs',
    prompt:
      'Rows of empty modern church chairs in a large Nigerian church auditorium, soft golden morning light streaming through tall windows, atmosphere of absence and abandonment, dust particles in light beams, wide angle cinematic photography, melancholic mood, 8k quality',
    negativePrompt: 'people, cartoon, anime, illustration, blurry, low quality, watermark',
  },
  {
    id: 'pastor-worried',
    prompt:
      'A distinguished Nigerian pastor in his fifties sitting alone at his desk in a modern church office, looking at scattered papers and a phone with deep concern and frustration, warm ambient office lighting, realistic portrait photography, emotional expression, 8k quality, bokeh background',
    negativePrompt: 'cartoon, anime, illustration, blurry, low quality, watermark, smiling',
  },
  {
    id: 'follow-up-team',
    prompt:
      'A diverse group of young Nigerian church volunteers sitting around a conference table with laptops and smartphones doing follow-up calls, some looking tired and discouraged, modern church office, warm lighting, candid realistic photography, 8k quality',
    negativePrompt: 'cartoon, anime, illustration, blurry, low quality, watermark',
  },
  {
    id: 'celebration',
    prompt:
      'A joyful diverse Nigerian church congregation celebrating with raised hands and bright smiles, colorful traditional and modern attire, vibrant worship atmosphere, confetti and stage lights, energetic and uplifting mood, cinematic photography, 8k quality',
    negativePrompt: 'cartoon, anime, illustration, blurry, low quality, watermark, sad',
  },
  {
    id: 'mentor-session',
    prompt:
      'A warm one-on-one discipleship session between a Nigerian church mentor and a young new convert, both sitting with open Bibles, genuine connection and care visible, cozy church fellowship room, soft natural lighting, intimate realistic photography, 8k quality',
    negativePrompt: 'cartoon, anime, illustration, blurry, low quality, watermark',
  },
];

async function generateImage(prompt: string, negativePrompt: string): Promise<Buffer> {
  // Runware REST API
  const res = await fetch('https://api.runware.ai/v1', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify([
      {
        taskType: 'imageInference',
        taskUUID: crypto.randomUUID(),
        positivePrompt: prompt,
        negativePrompt: negativePrompt,
        width: 1920,
        height: 1024,
        model: 'runware:100@1',
        numberResults: 1,
        outputFormat: 'PNG',
        steps: 30,
        CFGScale: 7,
      },
    ]),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Runware API error: ${res.status} ${errText}`);
  }

  const data = await res.json();
  const result = data?.data?.[0];

  if (!result?.imageURL) {
    throw new Error(`No image URL in response: ${JSON.stringify(data)}`);
  }

  // Download the generated image
  const imgRes = await fetch(result.imageURL);
  if (!imgRes.ok) throw new Error(`Failed to download image: ${imgRes.status}`);

  const buffer = await imgRes.arrayBuffer();
  return Buffer.from(buffer);
}

async function main() {
  if (!API_KEY) {
    console.error('RUNWARE_API_KEY not set in .env');
    process.exit(1);
  }

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('Generating AI images for demo video...\n');

  for (const req of IMAGE_REQUESTS) {
    const outputPath = join(OUTPUT_DIR, `${req.id}.png`);
    console.log(`Generating: ${req.id}...`);

    try {
      const buffer = await generateImage(req.prompt, req.negativePrompt);
      writeFileSync(outputPath, buffer);
      const sizeKB = Math.round(buffer.byteLength / 1024);
      console.log(`  Saved: ${outputPath} (${sizeKB} KB)`);
    } catch (err) {
      console.error(`  ERROR for ${req.id}:`, err);
    }

    // Small delay between requests
    await new Promise((r) => setTimeout(r, 1000));
  }

  console.log('\nImage generation complete!');
  console.log(`Files saved to: ${OUTPUT_DIR}`);
}

main().catch(console.error);
