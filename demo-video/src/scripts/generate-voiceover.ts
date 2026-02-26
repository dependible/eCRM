// ============================================
// ElevenLabs Voiceover Generator
// Generates Nigerian-accented voiceover for each scene
// ============================================
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const API_KEY = process.env.ELEVENLABS_API_KEY!;
const BASE_URL = 'https://api.elevenlabs.io/v1';
const OUTPUT_DIR = join(import.meta.dir, '../../public/audio');

// Voiceover scripts per scene
const SCENES = [
  {
    id: 'scene1-problem',
    text: `Every week, thousands answer the altar call across Nigerian churches. But what happens after they leave? What happens when the excitement fades?`,
  },
  {
    id: 'scene2-stats',
    text: `One of the biggest churches in Abuja recently came out with a sobering statistic. Out of about forty-three thousand people that were registered as new converts and members-to-be, only one thousand eight hundred were established. That is a staggering ninety-six percent dropout rate. A pastor shared his own experience. After a programme, he had over four thousand names. He formed a follow-up team. But after some time, he found himself following up the follow-up team. Today, when he sends messages, no one responds.`,
  },
  {
    id: 'scene3-cost',
    text: `Think about the resources invested in those programmes. The crusade venues. The media campaigns. The logistics. Millions of naira poured out to bring people through the door, and the vast majority walk away. This is not just a management problem. This is a stewardship crisis. Are we fulfilling God's divine instruction to go and make disciples? Or are we just making converts and losing them?`,
  },
  {
    id: 'scene4-solution',
    text: `This is why we built Dependify. An AI-powered Convert Retention Management System, designed specifically for churches. Because every soul matters.`,
  },
  {
    id: 'scene5-dashboard',
    text: `See every convert's journey at a glance. Real-time health scores. Attendance tracking. Follow-up status. Nothing falls through the cracks.`,
  },
  {
    id: 'scene6-convert',
    text: `Track every convert through eight stages of spiritual growth. From the moment they say yes at the altar, through follow-up, classes, departmental placement, fellowship, until they are fully established. Every stage, every milestone, accounted for.`,
  },
  {
    id: 'scene7-ai',
    text: `Let artificial intelligence predict which converts are at risk of dropping off before it happens. Automate your follow-up sequences with SMS, WhatsApp, and email. Match each convert with the right follow-up worker. Dependify does the heavy lifting so your team can focus on what truly matters, building genuine relationships.`,
  },
  {
    id: 'scene8-analytics',
    text: `Measure what truly matters. See your retention funnel at a glance. Track performance by department, by zone, by worker. Identify the gaps before they become losses.`,
  },
  {
    id: 'scene9-cta',
    text: `Don't let another soul slip through the cracks. Dependify. Every Soul Matters.`,
  },
];

async function listVoices() {
  console.log('Fetching available voices...');
  const res = await fetch(`${BASE_URL}/voices`, {
    headers: { 'xi-api-key': API_KEY },
  });
  if (!res.ok) throw new Error(`Failed to list voices: ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.voices as Array<{
    voice_id: string;
    name: string;
    labels?: Record<string, string>;
    preview_url?: string;
  }>;
}

async function findNigerianVoice(voices: Awaited<ReturnType<typeof listVoices>>) {
  // Look for voices with Nigerian/African accent labels
  const nigerianVoices = voices.filter((v) => {
    const accent = v.labels?.accent?.toLowerCase() || '';
    const desc = v.labels?.description?.toLowerCase() || '';
    const name = v.name.toLowerCase();
    return (
      accent.includes('nigerian') ||
      accent.includes('african') ||
      desc.includes('nigerian') ||
      desc.includes('african') ||
      name.includes('nigeria') ||
      name.includes('african')
    );
  });

  if (nigerianVoices.length > 0) {
    console.log(`Found ${nigerianVoices.length} Nigerian/African voice(s):`);
    nigerianVoices.forEach((v) =>
      console.log(`  - ${v.name} (${v.voice_id}) - ${JSON.stringify(v.labels)}`),
    );
    return nigerianVoices[0];
  }

  // Fallback: look for any male voice with a warm/deep quality
  const maleVoices = voices.filter((v) => {
    const gender = v.labels?.gender?.toLowerCase() || '';
    return gender === 'male';
  });

  if (maleVoices.length > 0) {
    console.log(`No Nigerian voice found. Using male voice: ${maleVoices[0].name}`);
    return maleVoices[0];
  }

  // Last fallback: use first voice
  console.log(`Using default voice: ${voices[0].name}`);
  return voices[0];
}

async function generateSpeech(voiceId: string, text: string, outputPath: string) {
  const res = await fetch(`${BASE_URL}/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.6,
        similarity_boost: 0.75,
        style: 0.4,
        use_speaker_boost: true,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`TTS failed: ${res.status} ${err}`);
  }

  const buffer = await res.arrayBuffer();
  writeFileSync(outputPath, Buffer.from(buffer));
  const sizeKB = Math.round(buffer.byteLength / 1024);
  console.log(`  Saved: ${outputPath} (${sizeKB} KB)`);
}

async function main() {
  if (!API_KEY) {
    console.error('ELEVENLABS_API_KEY not set in .env');
    process.exit(1);
  }

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Step 1: List and find Nigerian voice
  const voices = await listVoices();
  console.log(`Total voices available: ${voices.length}`);

  // Print all voices with their accents for debugging
  console.log('\nAll voices with accents:');
  voices.slice(0, 30).forEach((v) => {
    const accent = v.labels?.accent || 'unknown';
    const gender = v.labels?.gender || 'unknown';
    console.log(`  ${v.name} (${v.voice_id}) - accent: ${accent}, gender: ${gender}`);
  });

  const voice = await findNigerianVoice(voices);
  console.log(`\nSelected voice: ${voice.name} (${voice.voice_id})`);

  // Step 2: Generate voiceover for each scene
  console.log('\nGenerating voiceover segments...\n');

  for (const scene of SCENES) {
    const outputPath = join(OUTPUT_DIR, `${scene.id}.mp3`);
    console.log(`Generating: ${scene.id}...`);
    try {
      await generateSpeech(voice.voice_id, scene.text, outputPath);
    } catch (err) {
      console.error(`  ERROR for ${scene.id}:`, err);
    }
    // Small delay to avoid rate limits
    await new Promise((r) => setTimeout(r, 500));
  }

  console.log('\nVoiceover generation complete!');
  console.log(`Files saved to: ${OUTPUT_DIR}`);
}

main().catch(console.error);
