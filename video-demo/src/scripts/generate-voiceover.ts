import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY!;
const OUTPUT_DIR = join(process.cwd(), "public", "audio");

const NIGERIAN_VOICE_ID = "s2fH3npO5HyoVpalFy6U";

interface VoiceoverScene {
  id: string;
  text: string;
}

const VOICEOVER_SCENES: VoiceoverScene[] = [
  {
    id: "scene-01-problem",
    text: `A megachurch in Abuja, Nigeria released alarming statistics. Out of 43,000 people registered as new converts, only 1,800 became established members. That's a 95.8% loss rate. Think about it. 43,000 souls touched by ministry. 41,200 never integrated into the body. This is not just a number. These are eternal destinies.`,
  },
  {
    id: "scene-02-tragedy",
    text: `A pastor shared his painful story. After a powerful crusade, he had 4,000 names on his follow-up list. He formed a follow-up team. But after some time, he found himself following up on the follow-up team. Today, when he sends messages, no one responds. The names became just names. The souls became statistics.`,
  },
  {
    id: "scene-03-fomo",
    text: `How much does your church spend on crusades? On programmes? On outreaches? Now ask yourself. What is your retention rate? How many of those precious souls are still walking with Christ after six months? Every soul won but not kept is an eternal investment with zero returns. Every untracked convert is a person God may hold you accountable for.`,
  },
  {
    id: "scene-04-divine",
    text: `The Bible says in Hebrews 13:17, leaders will give an account for the souls under their care. Ezekiel 34 speaks of shepherds who failed to strengthen the weak, heal the sick, or bind up the injured. The question is not whether you can afford a system. The question is whether you can afford to stand before God without one.`,
  },
  {
    id: "scene-05-solution",
    text: `Introducing Dependify. An AI-enhanced Evangelism CRM built specifically for churches. Track every convert through 8 spiritual growth stages. From New, to Follow-up, Classes, Department, Fellowship, all the way to Established. Never lose a soul in the system again.`,
  },
  {
    id: "scene-06-features",
    text: `Dependify gives you a dynamic health score for every convert, based on attendance, communication, class progress, fellowship participation, milestones, and follow-up recency. Our AI predicts which converts are at risk before they drop off. Automated sequences ensure no one falls through the cracks. WhatsApp, SMS, and Email integrations keep communication seamless.`,
  },
  {
    id: "scene-07-cta",
    text: `Don't let another soul slip away. Don't let another programme become just numbers on a paper. Dependify is built with love for the Church, by the Church. Because every soul matters. Every convert deserves to be established. Visit dependify.com today. Transform your disciple-making. Fulfill your divine assignment.`,
  },
];

async function generateVoiceover(scene: VoiceoverScene): Promise<void> {
  console.log(`\n🎤 Generating voiceover for: ${scene.id}`);

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${NIGERIAN_VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: scene.text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.4,
          similarity_boost: 0.8,
          style: 0.6,
          use_speaker_boost: true,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`ElevenLabs API error (${response.status}): ${error}`);
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());
  const outputPath = join(OUTPUT_DIR, `${scene.id}.mp3`);

  writeFileSync(outputPath, audioBuffer);
  console.log(`✅ Saved: ${outputPath}`);
}

async function main() {
  console.log("🎙️ Dependify Demo Voiceover Generator");
  console.log("=====================================\n");

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  for (const scene of VOICEOVER_SCENES) {
    try {
      await generateVoiceover(scene);
    } catch (error) {
      console.error(`❌ Failed to generate ${scene.id}:`, error);
      throw error;
    }
  }

  console.log("\n✨ All voiceovers generated successfully!");
}

main().catch(console.error);
