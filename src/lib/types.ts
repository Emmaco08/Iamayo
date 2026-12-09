import { z } from "zod";

export interface SiteSettings {
  id: number;
  displayName: string;
  handle: string;
  signatureText: string;
  roleTitle: string;
  location: string;
  sinceYear: string;
  heroLine1: string;
  heroLine2: string;
  heroIntro: string;
  heroCtaLabel: string;
  portraitUrl: string;
  aboutHeading: string;
  aboutPullQuote: string;
  aboutBio: string;
  projectsHeading: string;
  experienceHeading: string;
  reviewsHeading: string;
  contactHeading: string;
  contactPrompt: string;
  contactEmail: string;
  xUrl: string;
  telegramUrl: string;
  discordUrl: string;
  marqueeWords: string[];
  accentLight: string;
  accentDark: string;
  defaultTheme: "light" | "dark";
  showProjects: boolean;
  showExperience: boolean;
  showMetrics: boolean;
  showMarquee: boolean;
  showReviews: boolean;
  showContactForm: boolean;
  availabilityText: string;
  updatedAt: string;
}

export interface SkillItem {
  id: number;
  title: string;
  description: string;
  percentage: number;
  sortOrder: number;
  visible: boolean;
}

export interface ProjectItem {
  id: number;
  name: string;
  role: string;
  category: string;
  url: string;
  imageUrl: string;
  accentColor: string;
  sortOrder: number;
  visible: boolean;
}

export interface ExperienceItem {
  id: number;
  role: string;
  company: string;
  companyUrl: string;
  period: string;
  description: string;
  sortOrder: number;
  visible: boolean;
}

export interface MetricItem {
  id: number;
  value: string;
  label: string;
  sortOrder: number;
  visible: boolean;
}

export interface TestimonialItem {
  id: number;
  authorName: string;
  authorRole: string;
  authorUrl: string;
  quote: string;
  sortOrder: number;
  visible: boolean;
}

export interface InquiryItem {
  id: number;
  name: string;
  contact: string;
  projectName: string;
  message: string;
  status: "new" | "read" | "archived";
  createdAt: string;
}

export interface PortfolioData {
  settings: SiteSettings;
  skills: SkillItem[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  metrics: MetricItem[];
  testimonials: TestimonialItem[];
}

const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const settingsUpdateSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  handle: z.string().trim().min(1).max(60),
  signatureText: z.string().trim().min(1).max(40),
  roleTitle: z.string().trim().min(1).max(120),
  location: z.string().trim().max(80),
  sinceYear: z.string().trim().max(20),
  heroLine1: z.string().trim().min(1).max(30),
  heroLine2: z.string().trim().min(1).max(30),
  heroIntro: z.string().trim().min(1).max(400),
  heroCtaLabel: z.string().trim().min(1).max(50),
  portraitUrl: z.string().trim().min(1),
  aboutHeading: z.string().trim().min(1).max(40),
  aboutPullQuote: z.string().trim().min(1).max(500),
  aboutBio: z.string().trim().min(1).max(2000),
  projectsHeading: z.string().trim().min(1).max(40),
  experienceHeading: z.string().trim().min(1).max(40),
  reviewsHeading: z.string().trim().min(1).max(40),
  contactHeading: z.string().trim().min(1).max(40),
  contactPrompt: z.string().trim().min(1).max(300),
  contactEmail: z.string().trim().email().or(z.literal("")),
  xUrl: z.string().trim().max(300),
  telegramUrl: z.string().trim().max(300),
  discordUrl: z.string().trim().max(300),
  marqueeWords: z.array(z.string().trim().min(1).max(30)).min(2).max(12),
  accentLight: z.string().regex(hexColorRegex),
  accentDark: z.string().regex(hexColorRegex),
  defaultTheme: z.enum(["light", "dark"]),
  showProjects: z.boolean(),
  showExperience: z.boolean(),
  showMetrics: z.boolean(),
  showMarquee: z.boolean(),
  showReviews: z.boolean(),
  showContactForm: z.boolean(),
  availabilityText: z.string().trim().max(120),
});

export const skillInputSchema = z.object({
  id: z.number().int().positive().optional(),
  title: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(300),
  percentage: z.number().int().min(1).max(100),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
});

export const projectInputSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(80),
  role: z.string().trim().max(80).default("Community Moderator"),
  category: z.string().trim().max(60).default("Web3"),
  url: z.string().trim().max(300).default(""),
  imageUrl: z.string().trim().min(1),
  accentColor: z.string().regex(hexColorRegex).default("#1F67F1"),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
});

export const experienceInputSchema = z.object({
  id: z.number().int().positive().optional(),
  role: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(100),
  companyUrl: z.string().trim().max(300).default(""),
  period: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1200),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
});

export const metricInputSchema = z.object({
  id: z.number().int().positive().optional(),
  value: z.string().trim().min(1).max(30),
  label: z.string().trim().min(1).max(80),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
});

export const testimonialInputSchema = z.object({
  id: z.number().int().positive().optional(),
  authorName: z.string().trim().min(1).max(80),
  authorRole: z.string().trim().min(1).max(100),
  authorUrl: z.string().trim().max(300).default(""),
  quote: z.string().trim().min(1).max(1200),
  sortOrder: z.number().int().min(0).optional(),
  visible: z.boolean().optional(),
});

export const inquiryInputSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  contact: z.string().trim().min(3, "Please provide an email, X handle, or Telegram").max(160),
  projectName: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(10, "Please share a few details about your community").max(2000),
});

export const portfolioImportSchema = z.object({
  settings: settingsUpdateSchema,
  skills: z.array(skillInputSchema).max(30).default([]),
  projects: z.array(projectInputSchema).max(40).default([]),
  experiences: z.array(experienceInputSchema).max(40).default([]),
  metrics: z.array(metricInputSchema).max(12).default([]),
  testimonials: z.array(testimonialInputSchema).max(40).default([]),
});

