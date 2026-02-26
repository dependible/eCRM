// Voiceover Generation v3 — eCRM branding + AI Voice Calls as hero feature
// Run: node generate-voiceover-v3.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = '2vbhUP8zyKg4dEZaTWGn'; // Stella — Nigerian female accent
const MODEL_ID = 'eleven_multilingual_v2';
const OUTPUT_DIR = path.join(__dirname, 'public', 'audio');

if (!ELEVENLABS_API_KEY) {
  console.error('❌  Set ELEVENLABS_API_KEY env var before running');
  process.exit(1);
}

// ── v3 voiceover scripts — eCRM product, Dependify company, AI calls as hero ──
const SCRIPTS = [
  {
    file: 'scene1-problem.mp3',
    text: `Every Sunday, souls give their lives to Christ at the altar call.
But what happens after they leave the building?
Without a system, most of them disappear — silently, slowly, one by one.
The church loses them in the crowd, and nobody even knows who to call.`,
  },
  {
    file: 'scene2-stats.mp3',
    text: `The numbers are devastating.
On average, churches lose thirty-two percent of new converts within just three months.
For every hundred who come forward, thirty-two are gone before they ever settle in.
This is not a spiritual problem — it is a systems problem.`,
  },
  {
    file: 'scene3-cost.mp3',
    text: `Think about what that costs.
Years of outreach, altar calls, and prayer — going to waste.
Workers burn out trying to track everyone manually.
Leaders have no visibility. Follow-up falls through the cracks.
But it does not have to be this way.`,
  },
  {
    file: 'scene4-solution.mp3',
    text: `Introducing eCRM by Dependify — the AI-powered Evangelism Convert Retention Management system,
built exclusively for churches.
eCRM tracks every convert, automates follow-up, and uses artificial intelligence
to ensure no soul is ever left behind.`,
  },
  {
    file: 'scene5-dashboard.mp3',
    text: `The eCRM dashboard gives your entire team complete visibility.
See every convert's health score, their stage in the discipleship journey,
and what needs immediate attention — all in one place, in real time.`,
  },
  {
    file: 'scene6-convert.mp3',
    text: `Track each convert through eight discipleship stages —
from new believer all the way to established member.
Assign mentors, log attendance, monitor class progress,
and receive automatic alerts the moment someone needs attention.`,
  },
  {
    file: 'scene7-ai.mp3',
    text: `Here is the truth about church follow-up: the weakest link is the phone call.
Nobody actually picks up the phone and calls new converts.
Messages get ignored. Visits get rescheduled. But a real voice? It breaks through every time.
eCRM changes everything.
The system makes automatic AI voice calls to converts — at exactly the right time,
in a warm, natural, caring voice.
After every call, the transcript is analysed for sentiment. If a convert is struggling,
a worker is alerted immediately. A visit is scheduled. A mentor is assigned.
One call triggers a full chain of care — completely automatic.
No soul ever slips through the cracks again.`,
  },
  {
    file: 'scene8-analytics.mp3',
    text: `Powerful analytics give you complete insight.
Track communication performance across every channel — SMS, WhatsApp, email, and voice.
Understand which sources bring converts who actually stay.
eCRM shows you exactly what is working and where to focus,
so you can keep more souls growing in the kingdom.`,
  },
  {
    file: 'scene9-cta.mp3',
    text: `Join churches already using eCRM by Dependify to transform their follow-up culture.
Every soul matters — and now you have the tools to prove it.
Visit dependifyllc dot com dot ng to get started today.`,
  },
];

async function generateVoice(script) {
  console.log(`\n🎙  Generating: ${script.file}`);

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
    method: 'POST',
    headers: {
      'xi-api-key': ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: script.text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.82,
        style: 0.35,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`ElevenLabs error ${response.status}: ${err}`);
  }

  const buffer = await response.arrayBuffer();
  const outputPath = path.join(OUTPUT_DIR, script.file);
  fs.writeFileSync(outputPath, Buffer.from(buffer));

  const kb = Math.round(buffer.byteLength / 1024);
  console.log(`   ✅ Saved ${script.file} (${kb} KB)`);
}

async function main() {
  console.log('🚀 eCRM Voiceover Generator v3');
  console.log(`   Voice: Stella (${VOICE_ID})`);
  console.log(`   Model: ${MODEL_ID}`);
  console.log(`   Output: ${OUTPUT_DIR}\n`);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  for (const script of SCRIPTS) {
    await generateVoice(script);
    // Small delay to avoid rate-limiting
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('\n✅  All v3 voiceovers generated successfully!');
}

main().catch(err => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
