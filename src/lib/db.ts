import { neon } from "@neondatabase/serverless";
import { hashPassword, verifyPassword } from "./auth";
import {
  DEFAULT_EXPERIENCES,
  DEFAULT_METRICS,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_TESTIMONIALS,
} from "./defaults";
import type {
  ExperienceItem,
  InquiryItem,
  MetricItem,
  PortfolioData,
  ProjectItem,
  SiteSettings,
  SkillItem,
  TestimonialItem,
} from "./types";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(url);
}

let initPromise: Promise<void> | null = null;

export async function ensureDatabaseInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const sql = getSql();

      await sql`
        CREATE TABLE IF NOT EXISTS site_settings (
          id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
          display_name TEXT NOT NULL,
          handle TEXT NOT NULL,
          signature_text TEXT NOT NULL,
          role_title TEXT NOT NULL,
          location TEXT NOT NULL DEFAULT '',
          since_year TEXT NOT NULL DEFAULT '2022',
          hero_line_1 TEXT NOT NULL,
          hero_line_2 TEXT NOT NULL,
          hero_intro TEXT NOT NULL,
          hero_cta_label TEXT NOT NULL DEFAULT 'Hire Ayo',
          portrait_url TEXT NOT NULL,
          about_heading TEXT NOT NULL DEFAULT 'ABOUT',
          about_pull_quote TEXT NOT NULL,
          about_bio TEXT NOT NULL,
          projects_heading TEXT NOT NULL DEFAULT 'COMMUNITIES',
          experience_heading TEXT NOT NULL DEFAULT 'EXPERIENCE',
          reviews_heading TEXT NOT NULL DEFAULT 'REVIEWS',
          contact_heading TEXT NOT NULL DEFAULT 'CONTACT',
          contact_prompt TEXT NOT NULL,
          contact_email TEXT NOT NULL DEFAULT '',
          x_url TEXT NOT NULL DEFAULT '',
          telegram_url TEXT NOT NULL DEFAULT '',
          discord_url TEXT NOT NULL DEFAULT '',
          marquee_words JSONB NOT NULL DEFAULT '["MODERATION","ENGAGEMENT","SECURITY","GROWTH"]'::jsonb,
          accent_light TEXT NOT NULL DEFAULT '#1F67F1',
          accent_dark TEXT NOT NULL DEFAULT '#E0F11F',
          default_theme TEXT NOT NULL DEFAULT 'light',
          show_projects BOOLEAN NOT NULL DEFAULT TRUE,
          show_experience BOOLEAN NOT NULL DEFAULT TRUE,
          show_metrics BOOLEAN NOT NULL DEFAULT TRUE,
          show_marquee BOOLEAN NOT NULL DEFAULT TRUE,
          show_reviews BOOLEAN NOT NULL DEFAULT TRUE,
          show_contact_form BOOLEAN NOT NULL DEFAULT TRUE,
          availability_text TEXT NOT NULL DEFAULT 'Open for Web3 community roles',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS skills (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          percentage INTEGER NOT NULL DEFAULT 90,
          sort_order INTEGER NOT NULL DEFAULT 0,
          visible BOOLEAN NOT NULL DEFAULT TRUE
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'Community Moderator',
          category TEXT NOT NULL DEFAULT 'Web3',
          url TEXT NOT NULL DEFAULT '',
          image_url TEXT NOT NULL,
          accent_color TEXT NOT NULL DEFAULT '#1F67F1',
          sort_order INTEGER NOT NULL DEFAULT 0,
          visible BOOLEAN NOT NULL DEFAULT TRUE
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS experiences (
          id SERIAL PRIMARY KEY,
          role TEXT NOT NULL,
          company TEXT NOT NULL,
          company_url TEXT NOT NULL DEFAULT '',
          period TEXT NOT NULL,
          description TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          visible BOOLEAN NOT NULL DEFAULT TRUE
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS metrics (
          id SERIAL PRIMARY KEY,
          value TEXT NOT NULL,
          label TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          visible BOOLEAN NOT NULL DEFAULT TRUE
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS testimonials (
          id SERIAL PRIMARY KEY,
          author_name TEXT NOT NULL,
          author_role TEXT NOT NULL,
          author_url TEXT NOT NULL DEFAULT '',
          quote TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          visible BOOLEAN NOT NULL DEFAULT TRUE
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS inquiries (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          contact TEXT NOT NULL,
          project_name TEXT NOT NULL DEFAULT '',
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS admin_users (
          id SERIAL PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      // Seed settings if empty
      const existingSettings = await sql`SELECT id FROM site_settings WHERE id = 1`;
      if (existingSettings.length === 0) {
        const s = DEFAULT_SETTINGS;
        await sql`
          INSERT INTO site_settings (
            id, display_name, handle, signature_text, role_title, location, since_year,
            hero_line_1, hero_line_2, hero_intro, hero_cta_label, portrait_url,
            about_heading, about_pull_quote, about_bio,
            projects_heading, experience_heading, reviews_heading, contact_heading,
            contact_prompt, contact_email, x_url, telegram_url, discord_url,
            marquee_words, accent_light, accent_dark, default_theme,
            show_projects, show_experience, show_metrics, show_marquee, show_reviews,
            show_contact_form, availability_text
          ) VALUES (
            1, ${s.displayName}, ${s.handle}, ${s.signatureText}, ${s.roleTitle}, ${s.location}, ${s.sinceYear},
            ${s.heroLine1}, ${s.heroLine2}, ${s.heroIntro}, ${s.heroCtaLabel}, ${s.portraitUrl},
            ${s.aboutHeading}, ${s.aboutPullQuote}, ${s.aboutBio},
            ${s.projectsHeading}, ${s.experienceHeading}, ${s.reviewsHeading}, ${s.contactHeading},
            ${s.contactPrompt}, ${s.contactEmail}, ${s.xUrl}, ${s.telegramUrl}, ${s.discordUrl},
            ${JSON.stringify(s.marqueeWords)}::jsonb, ${s.accentLight}, ${s.accentDark}, ${s.defaultTheme},
            ${s.showProjects}, ${s.showExperience}, ${s.showMetrics}, ${s.showMarquee}, ${s.showReviews},
            ${s.showContactForm}, ${s.availabilityText}
          )
        `;

        for (const item of DEFAULT_SKILLS) {
          await sql`
            INSERT INTO skills (title, description, percentage, sort_order, visible)
            VALUES (${item.title}, ${item.description}, ${item.percentage}, ${item.sortOrder}, ${item.visible})
          `;
        }
        for (const item of DEFAULT_PROJECTS) {
          await sql`
            INSERT INTO projects (name, role, category, url, image_url, accent_color, sort_order, visible)
            VALUES (${item.name}, ${item.role}, ${item.category}, ${item.url}, ${item.imageUrl}, ${item.accentColor}, ${item.sortOrder}, ${item.visible})
          `;
        }
        for (const item of DEFAULT_EXPERIENCES) {
          await sql`
            INSERT INTO experiences (role, company, company_url, period, description, sort_order, visible)
            VALUES (${item.role}, ${item.company}, ${item.companyUrl}, ${item.period}, ${item.description}, ${item.sortOrder}, ${item.visible})
          `;
        }
        for (const item of DEFAULT_METRICS) {
          await sql`
            INSERT INTO metrics (value, label, sort_order, visible)
            VALUES (${item.value}, ${item.label}, ${item.sortOrder}, ${item.visible})
          `;
        }
        for (const item of DEFAULT_TESTIMONIALS) {
          await sql`
            INSERT INTO testimonials (author_name, author_role, author_url, quote, sort_order, visible)
            VALUES (${item.authorName}, ${item.authorRole}, ${item.authorUrl}, ${item.quote}, ${item.sortOrder}, ${item.visible})
          `;
        }
      }

      // Seed default admin user if none exist
      const existingAdmins = await sql`SELECT id FROM admin_users LIMIT 1`;
      if (existingAdmins.length === 0) {
        const username = process.env.ADMIN_USERNAME || "ayo";
        const password = process.env.ADMIN_PASSWORD || "ayoonchain-admin";
        await sql`
          INSERT INTO admin_users (username, password_hash)
          VALUES (${username}, ${hashPassword(password)})
          ON CONFLICT (username) DO NOTHING
        `;
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

function mapSettings(row: Record<string, unknown>): SiteSettings {
  const words = Array.isArray(row.marquee_words)
    ? (row.marquee_words as string[])
    : DEFAULT_SETTINGS.marqueeWords;
  return {
    id: Number(row.id),
    displayName: String(row.display_name),
    handle: String(row.handle),
    signatureText: String(row.signature_text),
    roleTitle: String(row.role_title),
    location: String(row.location ?? ""),
    sinceYear: String(row.since_year ?? "2022"),
    heroLine1: String(row.hero_line_1),
    heroLine2: String(row.hero_line_2),
    heroIntro: String(row.hero_intro),
    heroCtaLabel: String(row.hero_cta_label),
    portraitUrl: String(row.portrait_url),
    aboutHeading: String(row.about_heading),
    aboutPullQuote: String(row.about_pull_quote),
    aboutBio: String(row.about_bio),
    projectsHeading: String(row.projects_heading),
    experienceHeading: String(row.experience_heading),
    reviewsHeading: String(row.reviews_heading),
    contactHeading: String(row.contact_heading),
    contactPrompt: String(row.contact_prompt),
    contactEmail: String(row.contact_email ?? ""),
    xUrl: String(row.x_url ?? ""),
    telegramUrl: String(row.telegram_url ?? ""),
    discordUrl: String(row.discord_url ?? ""),
    marqueeWords: words,
    accentLight: String(row.accent_light ?? "#1F67F1"),
    accentDark: String(row.accent_dark ?? "#E0F11F"),
    defaultTheme: row.default_theme === "dark" ? "dark" : "light",
    showProjects: Boolean(row.show_projects),
    showExperience: Boolean(row.show_experience),
    showMetrics: Boolean(row.show_metrics),
    showMarquee: Boolean(row.show_marquee),
    showReviews: Boolean(row.show_reviews),
    showContactForm: Boolean(row.show_contact_form),
    availabilityText: String(row.availability_text ?? ""),
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : new Date().toISOString(),
  };
}

export async function getPortfolioData(includeHidden = false): Promise<PortfolioData> {
  await ensureDatabaseInitialized();
  const sql = getSql();

  const [settingsRows, skillRows, projectRows, expRows, metricRows, reviewRows] =
    await Promise.all([
      sql`SELECT * FROM site_settings WHERE id = 1`,
      includeHidden
        ? sql`SELECT * FROM skills ORDER BY sort_order ASC, id ASC`
        : sql`SELECT * FROM skills WHERE visible = TRUE ORDER BY sort_order ASC, id ASC`,
      includeHidden
        ? sql`SELECT * FROM projects ORDER BY sort_order ASC, id ASC`
        : sql`SELECT * FROM projects WHERE visible = TRUE ORDER BY sort_order ASC, id ASC`,
      includeHidden
        ? sql`SELECT * FROM experiences ORDER BY sort_order ASC, id ASC`
        : sql`SELECT * FROM experiences WHERE visible = TRUE ORDER BY sort_order ASC, id ASC`,
      includeHidden
        ? sql`SELECT * FROM metrics ORDER BY sort_order ASC, id ASC`
        : sql`SELECT * FROM metrics WHERE visible = TRUE ORDER BY sort_order ASC, id ASC`,
      includeHidden
        ? sql`SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC`
        : sql`SELECT * FROM testimonials WHERE visible = TRUE ORDER BY sort_order ASC, id ASC`,
    ]);

  const settings = mapSettings(settingsRows[0] as Record<string, unknown>);

  const skills: SkillItem[] = skillRows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    percentage: Number(r.percentage),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  }));

  const projects: ProjectItem[] = projectRows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    role: String(r.role),
    category: String(r.category),
    url: String(r.url),
    imageUrl: String(r.image_url),
    accentColor: String(r.accent_color),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  }));

  const experiences: ExperienceItem[] = expRows.map((r) => ({
    id: Number(r.id),
    role: String(r.role),
    company: String(r.company),
    companyUrl: String(r.company_url),
    period: String(r.period),
    description: String(r.description),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  }));

  const metrics: MetricItem[] = metricRows.map((r) => ({
    id: Number(r.id),
    value: String(r.value),
    label: String(r.label),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  }));

  const testimonials: TestimonialItem[] = reviewRows.map((r) => ({
    id: Number(r.id),
    authorName: String(r.author_name),
    authorRole: String(r.author_role),
    authorUrl: String(r.author_url),
    quote: String(r.quote),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  }));

  return { settings, skills, projects, experiences, metrics, testimonials };
}

export async function updateSiteSettings(
  s: Omit<SiteSettings, "id" | "updatedAt">
): Promise<SiteSettings> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE site_settings SET
      display_name = ${s.displayName},
      handle = ${s.handle},
      signature_text = ${s.signatureText},
      role_title = ${s.roleTitle},
      location = ${s.location},
      since_year = ${s.sinceYear},
      hero_line_1 = ${s.heroLine1},
      hero_line_2 = ${s.heroLine2},
      hero_intro = ${s.heroIntro},
      hero_cta_label = ${s.heroCtaLabel},
      portrait_url = ${s.portraitUrl},
      about_heading = ${s.aboutHeading},
      about_pull_quote = ${s.aboutPullQuote},
      about_bio = ${s.aboutBio},
      projects_heading = ${s.projectsHeading},
      experience_heading = ${s.experienceHeading},
      reviews_heading = ${s.reviewsHeading},
      contact_heading = ${s.contactHeading},
      contact_prompt = ${s.contactPrompt},
      contact_email = ${s.contactEmail},
      x_url = ${s.xUrl},
      telegram_url = ${s.telegramUrl},
      discord_url = ${s.discordUrl},
      marquee_words = ${JSON.stringify(s.marqueeWords)}::jsonb,
      accent_light = ${s.accentLight},
      accent_dark = ${s.accentDark},
      default_theme = ${s.defaultTheme},
      show_projects = ${s.showProjects},
      show_experience = ${s.showExperience},
      show_metrics = ${s.showMetrics},
      show_marquee = ${s.showMarquee},
      show_reviews = ${s.showReviews},
      show_contact_form = ${s.showContactForm},
      availability_text = ${s.availabilityText},
      updated_at = NOW()
    WHERE id = 1
    RETURNING *
  `;
  return mapSettings(rows[0] as Record<string, unknown>);
}

// ==================== SKILLS CRUD ====================

export async function createSkill(input: Omit<SkillItem, "id">): Promise<SkillItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO skills (title, description, percentage, sort_order, visible)
    VALUES (${input.title}, ${input.description}, ${input.percentage}, ${input.sortOrder}, ${input.visible})
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    percentage: Number(r.percentage),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function updateSkill(id: number, input: Omit<SkillItem, "id">): Promise<SkillItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE skills SET
      title = ${input.title},
      description = ${input.description},
      percentage = ${input.percentage},
      sort_order = ${input.sortOrder},
      visible = ${input.visible}
    WHERE id = ${id}
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    percentage: Number(r.percentage),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function deleteSkill(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM skills WHERE id = ${id}`;
}

export async function reorderTable(
  table: "skills" | "projects" | "experiences" | "metrics" | "testimonials",
  orderedIds: number[]
): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  for (let i = 0; i < orderedIds.length; i++) {
    const id = orderedIds[i];
    if (table === "skills") {
      await sql`UPDATE skills SET sort_order = ${i} WHERE id = ${id}`;
    } else if (table === "projects") {
      await sql`UPDATE projects SET sort_order = ${i} WHERE id = ${id}`;
    } else if (table === "experiences") {
      await sql`UPDATE experiences SET sort_order = ${i} WHERE id = ${id}`;
    } else if (table === "metrics") {
      await sql`UPDATE metrics SET sort_order = ${i} WHERE id = ${id}`;
    } else if (table === "testimonials") {
      await sql`UPDATE testimonials SET sort_order = ${i} WHERE id = ${id}`;
    }
  }
}

// ==================== PROJECTS CRUD ====================

export async function createProject(input: Omit<ProjectItem, "id">): Promise<ProjectItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO projects (name, role, category, url, image_url, accent_color, sort_order, visible)
    VALUES (${input.name}, ${input.role}, ${input.category}, ${input.url}, ${input.imageUrl}, ${input.accentColor}, ${input.sortOrder}, ${input.visible})
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    role: String(r.role),
    category: String(r.category),
    url: String(r.url),
    imageUrl: String(r.image_url),
    accentColor: String(r.accent_color),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function updateProject(id: number, input: Omit<ProjectItem, "id">): Promise<ProjectItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE projects SET
      name = ${input.name},
      role = ${input.role},
      category = ${input.category},
      url = ${input.url},
      image_url = ${input.imageUrl},
      accent_color = ${input.accentColor},
      sort_order = ${input.sortOrder},
      visible = ${input.visible}
    WHERE id = ${id}
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    role: String(r.role),
    category: String(r.category),
    url: String(r.url),
    imageUrl: String(r.image_url),
    accentColor: String(r.accent_color),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function deleteProject(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM projects WHERE id = ${id}`;
}

// ==================== EXPERIENCES CRUD ====================

export async function createExperience(input: Omit<ExperienceItem, "id">): Promise<ExperienceItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO experiences (role, company, company_url, period, description, sort_order, visible)
    VALUES (${input.role}, ${input.company}, ${input.companyUrl}, ${input.period}, ${input.description}, ${input.sortOrder}, ${input.visible})
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    role: String(r.role),
    company: String(r.company),
    companyUrl: String(r.company_url),
    period: String(r.period),
    description: String(r.description),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function updateExperience(id: number, input: Omit<ExperienceItem, "id">): Promise<ExperienceItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE experiences SET
      role = ${input.role},
      company = ${input.company},
      company_url = ${input.companyUrl},
      period = ${input.period},
      description = ${input.description},
      sort_order = ${input.sortOrder},
      visible = ${input.visible}
    WHERE id = ${id}
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    role: String(r.role),
    company: String(r.company),
    companyUrl: String(r.company_url),
    period: String(r.period),
    description: String(r.description),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function deleteExperience(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM experiences WHERE id = ${id}`;
}

// ==================== METRICS CRUD ====================

export async function createMetric(input: Omit<MetricItem, "id">): Promise<MetricItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO metrics (value, label, sort_order, visible)
    VALUES (${input.value}, ${input.label}, ${input.sortOrder}, ${input.visible})
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    value: String(r.value),
    label: String(r.label),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function updateMetric(id: number, input: Omit<MetricItem, "id">): Promise<MetricItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE metrics SET
      value = ${input.value},
      label = ${input.label},
      sort_order = ${input.sortOrder},
      visible = ${input.visible}
    WHERE id = ${id}
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    value: String(r.value),
    label: String(r.label),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function deleteMetric(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM metrics WHERE id = ${id}`;
}

// ==================== TESTIMONIALS CRUD ====================

export async function createTestimonial(input: Omit<TestimonialItem, "id">): Promise<TestimonialItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO testimonials (author_name, author_role, author_url, quote, sort_order, visible)
    VALUES (${input.authorName}, ${input.authorRole}, ${input.authorUrl}, ${input.quote}, ${input.sortOrder}, ${input.visible})
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    authorName: String(r.author_name),
    authorRole: String(r.author_role),
    authorUrl: String(r.author_url),
    quote: String(r.quote),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function updateTestimonial(id: number, input: Omit<TestimonialItem, "id">): Promise<TestimonialItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    UPDATE testimonials SET
      author_name = ${input.authorName},
      author_role = ${input.authorRole},
      author_url = ${input.authorUrl},
      quote = ${input.quote},
      sort_order = ${input.sortOrder},
      visible = ${input.visible}
    WHERE id = ${id}
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    authorName: String(r.author_name),
    authorRole: String(r.author_role),
    authorUrl: String(r.author_url),
    quote: String(r.quote),
    sortOrder: Number(r.sort_order),
    visible: Boolean(r.visible),
  };
}

export async function deleteTestimonial(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM testimonials WHERE id = ${id}`;
}

// ==================== INQUIRIES ====================

export async function createInquiry(input: {
  name: string;
  contact: string;
  projectName: string;
  message: string;
}): Promise<InquiryItem> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    INSERT INTO inquiries (name, contact, project_name, message, status)
    VALUES (${input.name}, ${input.contact}, ${input.projectName}, ${input.message}, 'new')
    RETURNING *
  `;
  const r = rows[0];
  return {
    id: Number(r.id),
    name: String(r.name),
    contact: String(r.contact),
    projectName: String(r.project_name),
    message: String(r.message),
    status: "new",
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function listInquiries(): Promise<InquiryItem[]> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 100`;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    contact: String(r.contact),
    projectName: String(r.project_name),
    message: String(r.message),
    status:
      r.status === "read" || r.status === "archived"
        ? (r.status as "read" | "archived")
        : "new",
    createdAt: new Date(String(r.created_at)).toISOString(),
  }));
}

export async function updateInquiryStatus(
  id: number,
  status: "new" | "read" | "archived"
): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`UPDATE inquiries SET status = ${status} WHERE id = ${id}`;
}

export async function deleteInquiry(id: number): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM inquiries WHERE id = ${id}`;
}

// ==================== ADMIN AUTH ====================

export async function authenticateAdmin(
  username: string,
  password: string
): Promise<boolean> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  const rows = await sql`
    SELECT username, password_hash FROM admin_users WHERE LOWER(username) = LOWER(${username}) LIMIT 1
  `;
  if (rows.length === 0) return false;
  return verifyPassword(password, String(rows[0].password_hash));
}

export async function updateAdminPassword(
  username: string,
  newPassword: string
): Promise<void> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`
    UPDATE admin_users
    SET password_hash = ${hashPassword(newPassword)}, updated_at = NOW()
    WHERE LOWER(username) = LOWER(${username})
  `;
}

// ==================== RESET TO DEFAULTS ====================

export async function resetPortfolioToDefaults(): Promise<PortfolioData> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM skills`;
  await sql`DELETE FROM projects`;
  await sql`DELETE FROM experiences`;
  await sql`DELETE FROM metrics`;
  await sql`DELETE FROM testimonials`;
  await updateSiteSettings(DEFAULT_SETTINGS);

  for (const item of DEFAULT_SKILLS) {
    await createSkill(item);
  }
  for (const item of DEFAULT_PROJECTS) {
    await createProject(item);
  }
  for (const item of DEFAULT_EXPERIENCES) {
    await createExperience(item);
  }
  for (const item of DEFAULT_METRICS) {
    await createMetric(item);
  }
  for (const item of DEFAULT_TESTIMONIALS) {
    await createTestimonial(item);
  }

  return getPortfolioData(true);
}

export async function importPortfolioData(payload: {
  settings: Omit<SiteSettings, "id" | "updatedAt">;
  skills: Array<{
    title: string;
    description: string;
    percentage: number;
    sortOrder?: number;
    visible?: boolean;
  }>;
  projects: Array<{
    name: string;
    role: string;
    category: string;
    url: string;
    imageUrl: string;
    accentColor: string;
    sortOrder?: number;
    visible?: boolean;
  }>;
  experiences: Array<{
    role: string;
    company: string;
    companyUrl: string;
    period: string;
    description: string;
    sortOrder?: number;
    visible?: boolean;
  }>;
  metrics: Array<{
    value: string;
    label: string;
    sortOrder?: number;
    visible?: boolean;
  }>;
  testimonials: Array<{
    authorName: string;
    authorRole: string;
    authorUrl: string;
    quote: string;
    sortOrder?: number;
    visible?: boolean;
  }>;
}): Promise<PortfolioData> {
  await ensureDatabaseInitialized();
  const sql = getSql();
  await sql`DELETE FROM skills`;
  await sql`DELETE FROM projects`;
  await sql`DELETE FROM experiences`;
  await sql`DELETE FROM metrics`;
  await sql`DELETE FROM testimonials`;

  await updateSiteSettings(payload.settings);

  for (let i = 0; i < payload.skills.length; i++) {
    const item = payload.skills[i];
    await createSkill({
      title: item.title,
      description: item.description,
      percentage: item.percentage,
      sortOrder: item.sortOrder ?? i,
      visible: item.visible ?? true,
    });
  }
  for (let i = 0; i < payload.projects.length; i++) {
    const item = payload.projects[i];
    await createProject({
      name: item.name,
      role: item.role,
      category: item.category,
      url: item.url,
      imageUrl: item.imageUrl,
      accentColor: item.accentColor,
      sortOrder: item.sortOrder ?? i,
      visible: item.visible ?? true,
    });
  }
  for (let i = 0; i < payload.experiences.length; i++) {
    const item = payload.experiences[i];
    await createExperience({
      role: item.role,
      company: item.company,
      companyUrl: item.companyUrl,
      period: item.period,
      description: item.description,
      sortOrder: item.sortOrder ?? i,
      visible: item.visible ?? true,
    });
  }
  for (let i = 0; i < payload.metrics.length; i++) {
    const item = payload.metrics[i];
    await createMetric({
      value: item.value,
      label: item.label,
      sortOrder: item.sortOrder ?? i,
      visible: item.visible ?? true,
    });
  }
  for (let i = 0; i < payload.testimonials.length; i++) {
    const item = payload.testimonials[i];
    await createTestimonial({
      authorName: item.authorName,
      authorRole: item.authorRole,
      authorUrl: item.authorUrl,
      quote: item.quote,
      sortOrder: item.sortOrder ?? i,
      visible: item.visible ?? true,
    });
  }

  return getPortfolioData(true);
}

