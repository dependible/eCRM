import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const RUNWARE_API_KEY = process.env.RUNWARE_API_KEY!;
const OUTPUT_DIR = join(process.cwd(), "public", "images");

const BG_POSITIVE_PREFIX = `
  (Empty environment:1.6), 
  (no people:1.5), 
  Authentic African church setting, 
  Nigerian worship atmosphere, 
  cultural authenticity, 
  Cinematic composition, 
  atmospheric depth, 
  volumetric lighting with purpose, 
  moody color grading, 
  film grain texture, 
  8K resolution, 
  Unreal Engine 5 render quality, 
  physically based rendering, 
  raytraced global illumination, 
  Style: Disney Pixar 3D meets Nollywood realism, 
  exaggerated but authentic, 
  emotionally evocative environment, 
  Redshift render, 
  depth of field with narrative focus, 
  dramatic shadow play, 
`;

interface ImagePrompt {
  id: string;
  prompt: string;
  width: number;
  height: number;
}

const IMAGE_PROMPTS: ImagePrompt[] = [
  {
    id: "bg-church-empty",
    prompt: `
      A beautiful Nigerian megachurch auditorium completely empty before service,
      rows of wooden pews, stained glass windows with African patterns,
      golden morning light streaming through windows, dust particles in light beams,
      huge projector screens, modern worship stage with drums and keyboards,
      African-patterned carpet, ceiling fans, warm color palette,
      sense of anticipation and sacred space
    `,
    width: 2560,
    height: 1440,
  },
  {
    id: "bg-sad-statistics",
    prompt: `
      A dark, moody African church office at night,
      desk covered in papers and name tags spilling onto the floor,
      dim desk lamp creating harsh shadows,
      a wall filled with photos of people with many crossed out,
      rain drops on window, single abandoned Bible open,
      atmosphere of spiritual burden and divine accountability,
      dramatic noir lighting, blue and purple undertones,
      emotional weight visible in environment
    `,
    width: 2560,
    height: 1440,
  },
  {
    id: "bg-divine-call",
    prompt: `
      Dramatic African sky at dawn over a Nigerian city skyline,
      golden rays of sunlight breaking through dark storm clouds,
      a single church building silhouette in the foreground,
      divine light beam from heaven touching the church,
      atmosphere of spiritual awakening and divine mandate,
      birds flying toward the light, clouds forming angelic shapes,
      hopeful yet solemn mood, god rays, volumetric lighting
    `,
    width: 2560,
    height: 1440,
  },
  {
    id: "bg-hope-solution",
    prompt: `
      Modern African church community center with technology,
      large screens displaying dashboards and analytics,
      warm inviting atmosphere, clean modern design,
      people silhouettes looking at data visualization,
      African patterns integrated into modern architecture,
      sense of progress and innovation,
      bright hopeful lighting, green and purple accents,
      represents technology meeting ministry
    `,
    width: 2560,
    height: 1440,
  },
  {
    id: "bg-cta-final",
    prompt: `
      Stunning African sunset over a massive church gathering,
      thousands of silhouettes with hands raised in worship,
      golden hour lighting creating heavenly atmosphere,
      church building in background with cross highlighted,
      sense of revival and spiritual harvest,
      birds flying in formation, god rays through clouds,
      emotional, uplifting, divine presence,
      warm orange and purple gradient sky
    `,
    width: 2560,
    height: 1440,
  },
];

interface RunwareResponse {
  data?: Array<{
    url?: string;
    imageURL?: string;
    taskUUID?: string;
  }>;
}

async function generateImage(params: ImagePrompt): Promise<string> {
  const { id, prompt, width, height } = params;
  const taskUUID = uuidv4();

  console.log(`\n🖼️ Generating: ${id}`);
  console.log(`   UUID: ${taskUUID}`);

  const enrichedPrompt = BG_POSITIVE_PREFIX + prompt;

  const response = await fetch("https://api.runware.ai/v1/images/generation", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RUNWARE_API_KEY}`,
    },
    body: JSON.stringify([
      {
        taskType: "imageInference",
        taskUUID,
        model: "bytedance:seedream@4.5",
        positivePrompt: enrichedPrompt,
        width,
        height,
        numberResults: 1,
        outputType: "URL",
        outputFormat: "png",
      },
    ]),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Runware API error (${response.status}): ${error}`);
  }

  const data = (await response.json()) as RunwareResponse;
  const imageUrl = data.data?.[0]?.imageURL || data.data?.[0]?.url;

  if (!imageUrl) {
    throw new Error("No image URL returned from Runware");
  }

  console.log(`   ✅ Image generated: ${imageUrl}`);

  const imageResponse = await fetch(imageUrl);
  const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
  const outputPath = join(OUTPUT_DIR, `${id}.png`);

  writeFileSync(outputPath, imageBuffer);
  console.log(`   💾 Saved: ${outputPath}`);

  return outputPath;
}

async function main() {
  console.log("🎨 Dependify Demo Image Generator");
  console.log("==================================\n");

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  for (const prompt of IMAGE_PROMPTS) {
    try {
      await generateImage(prompt);
    } catch (error) {
      console.error(`❌ Failed to generate ${prompt.id}:`, error);
      throw error;
    }
  }

  console.log("\n✨ All images generated successfully!");
}

main().catch(console.error);
