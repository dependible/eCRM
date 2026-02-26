// ============================================
// Dependify Demo Video - Constants & Config
// ============================================

export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

// Brand Colors
export const COLORS = {
  // Primary
  brandPurple: '#7C3AED',
  brandPurpleLight: '#A78BFA',
  brandPurpleDark: '#5B21B6',
  brandPurpleGlow: 'rgba(124, 58, 237, 0.3)',

  // Backgrounds
  bgDark: '#0A0A0F',
  bgDarker: '#050508',
  bgCard: 'rgba(255,255,255,0.05)',
  bgCardHover: 'rgba(255,255,255,0.08)',

  // Borders
  borderSubtle: 'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.15)',

  // Text
  textWhite: '#FFFFFF',
  textLight: '#E5E7EB',
  textGray: '#9CA3AF',
  textMuted: '#6B7280',

  // Semantic
  success: '#10B981',
  successLight: '#34D399',
  warning: '#F59E0B',
  warningLight: '#FBBF24',
  danger: '#EF4444',
  dangerLight: '#F87171',
  info: '#3B82F6',

  // Stats
  statRed: '#EF4444',
  statGreen: '#10B981',
  statAmber: '#F59E0B',
  statBlue: '#3B82F6',
} as const;

// Scene timing (frames at 30fps) - will be overridden by audio durations
export const SCENE_TIMING = {
  scene1Problem: { start: 0, duration: 480 },       // 16s
  scene2Stats: { start: 480, duration: 1380 },      // 46s
  scene3Cost: { start: 1860, duration: 960 },       // 32s
  scene4Solution: { start: 2820, duration: 360 },   // 12s
  scene5Dashboard: { start: 3180, duration: 300 },  // 10s
  scene6Convert: { start: 3480, duration: 540 },    // 18s
  scene7AI: { start: 4020, duration: 660 },         // 22s
  scene8Analytics: { start: 4680, duration: 300 },   // 10s
  scene9CTA: { start: 4980, duration: 240 },        // 8s
} as const;

export const TOTAL_FRAMES = 5220; // ~174 seconds

// Voiceover scripts per scene
export const VOICEOVER_SCRIPTS = [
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
    text: `This is why we built Dependify. An A.I.-powered Convert Retention Management System, designed specifically for churches. Because every soul matters.`,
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
] as const;

// Image generation prompts for Runware
export const IMAGE_PROMPTS = [
  {
    id: 'church-congregation',
    prompt: 'A vibrant Nigerian church congregation during an altar call, hundreds of people with raised hands, warm lighting, emotional atmosphere, African church interior, realistic photography style, 8k quality',
    width: 1920,
    height: 1080,
  },
  {
    id: 'empty-chairs',
    prompt: 'Rows of empty church chairs in a large Nigerian church auditorium, morning light streaming through windows, sense of emptiness and loss, melancholic mood, cinematic photography, 8k quality',
    width: 1920,
    height: 1080,
  },
  {
    id: 'pastor-worried',
    prompt: 'A Nigerian pastor sitting alone in his office looking at papers and a phone with concern, modern church office, warm ambient lighting, thoughtful expression, realistic portrait photography, 8k quality',
    width: 1920,
    height: 1080,
  },
  {
    id: 'follow-up-team',
    prompt: 'A small team of young Nigerian church workers gathered around a table with laptops and phones doing follow-up calls, modern church office, warm lighting, realistic photography, 8k quality',
    width: 1920,
    height: 1080,
  },
  {
    id: 'church-celebration',
    prompt: 'A joyful Nigerian church service with diverse congregation celebrating, colorful attire, modern church building, uplifting atmosphere, vibrant warm lighting, realistic photography, 8k quality',
    width: 1920,
    height: 1080,
  },
  {
    id: 'mentor-convert',
    prompt: 'A Nigerian church mentor sitting with a young new convert in a one-on-one discipleship session, Bible open on the table, warm church environment, genuine connection, realistic photography, 8k quality',
    width: 1920,
    height: 1080,
  },
] as const;
