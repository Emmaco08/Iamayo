import type {
  ExperienceItem,
  MetricItem,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
} from "./types";

export const DEFAULT_SETTINGS: Omit<SiteSettings, "id" | "updatedAt"> = {
  displayName: "iamÅyo",
  handle: "@ayoonchain_",
  signatureText: "iamÅyo",
  roleTitle: "Web3 Community Manager & Moderator",
  location: "Solana Blockchain",
  sinceYear: "2022",
  heroLine1: "Community that",
  heroLine2: "scales onchain.",
  heroIntro:
    "Strategic Web3 moderation that drives real retention, not just quiet chats. I build safe, active, high-trust communities across Solana and onchain ecosystems since 2022.",
  heroCtaLabel: "Book a chat with Ayo",
  portraitUrl: "/videos/ayo-hero-reveal.mp4",
  aboutHeading: "About Ayo",
  aboutPullQuote:
    "My focus is turning noisy Web3 channels into trusted, resilient communities where builders and holders actually stay.",
  aboutBio:
    "I manage and moderate Discord and Telegram communities for onchain teams, DeFi protocols, and Solana-native projects. From setting up airtight raid defense and auto-moderation bots to hosting live events, answering product questions, and relaying member sentiment directly to core teams, I keep servers organized, welcoming, and active around the clock.",
  projectsHeading: "Latest Communities",
  experienceHeading: "My work history",
  reviewsHeading: "Client reviews",
  contactHeading: "Get in touch",
  contactPrompt:
    "Need a reliable community moderator or manager for your Web3 project? Send a brief below or DM directly.",
  contactEmail: "hello@ayoonchain.xyz",
  xUrl: "https://x.com/ayoonchain_",
  telegramUrl: "https://t.me/ayoonchain",
  discordUrl: "https://discord.com",
  marqueeWords: ["MODERATION", "ENGAGEMENT", "SECURITY", "GROWTH"],
  accentLight: "#1652F0",
  accentDark: "#07122B",
  defaultTheme: "light",
  showProjects: true,
  showExperience: true,
  showMetrics: true,
  showMarquee: true,
  showReviews: true,
  showContactForm: true,
  availabilityText: "Open for Web3 community roles",
};

export const DEFAULT_SKILLS: Omit<SkillItem, "id">[] = [
  {
    title: "Discord Architecture",
    description:
      "Design roles, permissions, onboarding flows, and ticket systems while keeping every channel scam-free.",
    percentage: 97,
    sortOrder: 0,
    visible: true,
  },
  {
    title: "Community Engagement",
    description:
      "Plan and host AMAs, Spaces, quizzes, and retention campaigns that keep daily activity genuine.",
    percentage: 95,
    sortOrder: 1,
    visible: true,
  },
  {
    title: "Auto-Mod & Security",
    description:
      "Configure Wick, Carl-bot, Dyno, and Telegram Shield for anti-raid filters, verification, and threat response.",
    percentage: 92,
    sortOrder: 2,
    visible: true,
  },
];

export const DEFAULT_PROJECTS: Omit<ProjectItem, "id">[] = [
  {
    name: "Solana DeFi Ecosystem",
    role: "Community Moderator",
    category: "DeFi & Liquidity",
    url: "https://x.com/ayoonchain_",
    imageUrl: "/images/project-solana-defi.jpg",
    accentColor: "#1652F0",
    sortOrder: 0,
    visible: true,
  },
  {
    name: "Onchain Culture Hub",
    role: "Community Manager",
    category: "Social & Community",
    url: "https://x.com/ayoonchain_",
    imageUrl: "/images/project-onchain-hub.jpg",
    accentColor: "#1652F0",
    sortOrder: 1,
    visible: true,
  },
  {
    name: "Decentralized AI Network",
    role: "Lead Moderator",
    category: "AI x Web3",
    url: "https://x.com/ayoonchain_",
    imageUrl: "/images/project-ai-protocol.jpg",
    accentColor: "#1652F0",
    sortOrder: 2,
    visible: true,
  },
  {
    name: "Creator Token Collective",
    role: "Community Strategist",
    category: "Creator Economy",
    url: "https://x.com/ayoonchain_",
    imageUrl: "/images/project-creator-dao.jpg",
    accentColor: "#1652F0",
    sortOrder: 3,
    visible: true,
  },
];

export const DEFAULT_EXPERIENCES: Omit<ExperienceItem, "id">[] = [
  {
    role: "Community Manager & Moderator",
    company: "Solana DeFi Protocol",
    companyUrl: "https://x.com/ayoonchain_",
    period: "2024 - Present",
    description:
      "Lead daily Discord and Telegram moderation, onboard new testnet and mainnet users, simplify tokenomics and reward mechanics, and compile weekly community feedback reports for the core product team.",
    sortOrder: 0,
    visible: true,
  },
  {
    role: "Senior Community Moderator",
    company: "Onchain Rewards & Token Ecosystem",
    companyUrl: "https://x.com/ayoonchain_",
    period: "2023 - Present",
    description:
      "Maintain 24/7 anti-phishing and raid protection across Discord and Telegram, resolve support tickets promptly, and host community quests, trivia nights, and holder updates to sustain organic conversation.",
    sortOrder: 1,
    visible: true,
  },
  {
    role: "Community Moderator",
    company: "Web3 AI & Infrastructure Project",
    companyUrl: "https://x.com/ayoonchain_",
    period: "2023 - 2024",
    description:
      "Built structured onboarding channels and FAQ guides for newcomers, configured automated spam filters with Wick and Carl-bot, and coordinated cross-community AMAs and launch announcements.",
    sortOrder: 2,
    visible: true,
  },
  {
    role: "Community Support & Events Mod",
    company: "Solana NFT & Creator Collective",
    companyUrl: "https://x.com/ayoonchain_",
    period: "2022 - 2023",
    description:
      "Supported mint-day operations and high-volume chat moderation, kept collector sentiment steady during market swings, and organized weekly community games and contributor spotlights.",
    sortOrder: 3,
    visible: true,
  },
];

export const DEFAULT_METRICS: Omit<MetricItem, "id">[] = [
  {
    value: "2022+",
    label: "Active onchain since",
    sortOrder: 0,
    visible: true,
  },
  {
    value: "< 2 min",
    label: "Average response time",
    sortOrder: 1,
    visible: true,
  },
  {
    value: "8+ hrs",
    label: "Daily active moderation",
    sortOrder: 2,
    visible: true,
  },
];

export const DEFAULT_TESTIMONIALS: Omit<TestimonialItem, "id">[] = [
  {
    authorName: "Core Team Lead",
    authorRole: "Solana DeFi Partner",
    authorUrl: "https://x.com/ayoonchain_",
    quote:
      "Ayo is the calm presence every fast-moving Web3 server needs. He catches phishing attempts before members even notice, explains protocol updates clearly, and keeps chat genuinely welcoming.",
    sortOrder: 0,
    visible: true,
  },
  {
    authorName: "Growth & Marketing Lead",
    authorRole: "Onchain Ecosystem",
    authorUrl: "https://x.com/ayoonchain_",
    quote:
      "Beyond keeping Discord and Telegram clean, Ayo understands onchain culture. He turns announcements into real discussions and brings actionable community sentiment straight back to our team.",
    sortOrder: 1,
    visible: true,
  },
];
