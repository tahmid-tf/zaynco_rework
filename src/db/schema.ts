import { mysqlTable, varchar, timestamp, boolean, int, json, text } from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

// Admin Users Table for Authentication
export const adminUsers = mysqlTable('admin_users', {
  id: varchar('id', { length: 36 }).primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('admin'),
  created_at: timestamp('created_at').defaultNow(),
});

// Global Settings (Key-Value)
export const globalSettings = mysqlTable('global_settings', {
  key: varchar('key', { length: 100 }).primaryKey(),
  value: text('value').notNull(),
});

// Dynamic Navigation Links
export const navigationLinks = mysqlTable('navigation_links', {
  id: varchar('id', { length: 36 }).primaryKey(),
  label: varchar('label', { length: 100 }).notNull(),
  url: varchar('url', { length: 255 }).notNull(),
  order_index: int('order_index').notNull().default(0),
  parent_id: varchar('parent_id', { length: 36 }),
  is_active: boolean('is_active').notNull().default(true),
  // 'header' = site header nav, 'footer' = footer columns
  location: varchar('location', { length: 20 }).notNull().default('header'),
  // When location='footer': which column — 'services' or 'company'
  footer_section: varchar('footer_section', { length: 20 }),
});

// CMS Pages – now with content_json for editable sections per page
export const pages = mysqlTable('pages', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  og_image_alt: varchar('og_image_alt', { length: 255 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  schema_json: json('schema_json'),
  content_json: json('content_json'), // editable content sections
  is_published: boolean('is_published').notNull().default(false),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// CMS Page Blocks
export const pageBlocks = mysqlTable('page_blocks', {
  id: varchar('id', { length: 36 }).primaryKey(),
  page_id: varchar('page_id', { length: 36 })
    .notNull()
    .references(() => pages.id, { onDelete: 'cascade' }),
  block_type: varchar('block_type', { length: 100 }).notNull(),
  content_json: json('content_json').notNull(),
  order_index: int('order_index').notNull().default(0),
});

// Services
export const services = mysqlTable('services', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  tagline: varchar('tagline', { length: 500 }).notNull(),
  short_desc: text('short_desc').notNull(),
  accent: varchar('accent', { length: 20 }).notNull().default('#2776ea'),
  hero_img: varchar('hero_img', { length: 500 }).notNull().default(''),
  category: varchar('category', { length: 100 }).notNull().default('Development'),
  features_json: json('features_json').notNull(),
  technologies_json: json('technologies_json').notNull(),
  process_json: json('process_json').notNull(),
  outcomes_json: json('outcomes_json').notNull(),
  related_slugs_json: json('related_slugs_json').notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  og_image_alt: varchar('og_image_alt', { length: 255 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  schema_json: json('schema_json'),
  faqs_json: json('faqs_json'),
  order_index: int('order_index').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// Tech Stack (homepage "Technology Stack" section)
export const techStack = mysqlTable('tech_stack', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  color: varchar('color', { length: 20 }).notNull().default('#2776ea'),
  logo: varchar('logo', { length: 500 }),
  categories: varchar('categories', { length: 255 }).notNull().default(''),
  order_index: int('order_index').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
});

// Works / Case Studies (/works page)
export const works = mysqlTable('works', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  client: varchar('client', { length: 255 }).notNull().default(''),
  category: varchar('category', { length: 50 }).notNull().default('Web'),
  tagline: text('tagline').notNull(),
  image: varchar('image', { length: 500 }).notNull().default(''),
  accent: varchar('accent', { length: 20 }).notNull().default('#2776ea'),
  metrics_json: json('metrics_json').notNull(),
  challenge: text('challenge').notNull(),
  solution: text('solution').notNull(),
  outcomes_json: json('outcomes_json').notNull(),
  tech_used_json: json('tech_used_json').notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  og_image_alt: varchar('og_image_alt', { length: 255 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  order_index: int('order_index').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// Articles (/articles page)
export const articles = mysqlTable('articles', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 140 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 50 }).notNull().default('Technology'),
  excerpt: text('excerpt').notNull(),
  content_json: json('content_json').notNull(),
  date: varchar('date', { length: 50 }).notNull().default(''),
  read_time: varchar('read_time', { length: 50 }).notNull().default(''),
  author_name: varchar('author_name', { length: 150 }).notNull().default(''),
  author_role: varchar('author_role', { length: 150 }).notNull().default(''),
  author_img: varchar('author_img', { length: 500 }).notNull().default(''),
  image: varchar('image', { length: 500 }).notNull().default(''),
  accent: varchar('accent', { length: 20 }).notNull().default('#2776ea'),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  og_image_alt: varchar('og_image_alt', { length: 255 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  show_toc: boolean('show_toc').notNull().default(true),
  order_index: int('order_index').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// Job Roles (/career page)
export const jobs = mysqlTable('jobs', {
  id: varchar('id', { length: 36 }).primaryKey(),
  slug: varchar('slug', { length: 140 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  department: varchar('department', { length: 100 }).notNull().default(''),
  location: varchar('location', { length: 150 }).notNull().default(''),
  salary: varchar('salary', { length: 150 }).notNull().default(''),
  summary: text('summary').notNull(),
  responsibilities_json: json('responsibilities_json').notNull(),
  requirements_json: json('requirements_json').notNull(),
  accent: varchar('accent', { length: 20 }).notNull().default('#2776ea'),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  og_image_alt: varchar('og_image_alt', { length: 255 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  order_index: int('order_index').notNull().default(0),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

export const media = mysqlTable('media', {
  id: varchar('id', { length: 36 }).primaryKey(),
  file_name: varchar('file_name', { length: 255 }).notNull(),
  seo_slug: varchar('seo_slug', { length: 300 }).notNull().default(''),
  alt_text: varchar('alt_text', { length: 500 }).notNull().default(''),
  title: varchar('title', { length: 500 }).notNull().default(''),
  caption: text('caption'),
  url: varchar('url', { length: 500 }).notNull(),
  file_type: varchar('file_type', { length: 50 }).notNull(),
  size_bytes: int('size_bytes').notNull(),
  width: int('width'),
  height: int('height'),
  uploaded_at: timestamp('uploaded_at').defaultNow(),
});

// Inquiries & Onboarding
export const inquiries = mysqlTable('inquiries', {
  id: varchar('id', { length: 36 }).primaryKey(),
  type: varchar('type', { length: 50 }).notNull(),
  payload_json: json('payload_json').notNull(),
  status: varchar('status', { length: 50 }).notNull().default('new'),
  created_at: timestamp('created_at').defaultNow(),
});

// Package/Products
export const products = mysqlTable('products', {
  id: varchar('id', { length: 36 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: int('price').notNull(),
  accent: varchar('accent', { length: 20 }).notNull().default('#00E8FF'),
  features_json: json('features_json').notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  schema_json: json('schema_json'),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  is_active: boolean('is_active').notNull().default(true),
});

// 301/302 Redirects
export const redirects = mysqlTable('redirects', {
  id: varchar('id', { length: 36 }).primaryKey(),
  from_path: varchar('from_path', { length: 500 }).notNull(),
  to_path: varchar('to_path', { length: 500 }).notNull(),
  status_code: int('status_code').notNull().default(301),
  is_active: boolean('is_active').notNull().default(true),
  hits: int('hits').notNull().default(0),
  created_at: timestamp('created_at').defaultNow(),
});

// Page View Analytics
export const pageViews = mysqlTable('page_views', {
  id: varchar('id', { length: 36 }).primaryKey(),
  path: varchar('path', { length: 500 }).notNull(),
  referrer: varchar('referrer', { length: 500 }),
  session_id: varchar('session_id', { length: 64 }),
  user_agent: varchar('user_agent', { length: 500 }),
  country: varchar('country', { length: 100 }),
  created_at: timestamp('created_at').defaultNow(),
});

// Activity Logs
export const activityLogs = mysqlTable('activity_logs', {
  id: varchar('id', { length: 36 }).primaryKey(),
  user_id: varchar('user_id', { length: 36 }).references(() => adminUsers.id),
  action: varchar('action', { length: 255 }).notNull(),
  entity: varchar('entity', { length: 100 }).notNull(),
  details_json: json('details_json'),
  created_at: timestamp('created_at').defaultNow(),
});

// Broken-link / missing-image monitor
// kind: 'image' | 'link'; source: where it was found (e.g. 'pages:home', 'media', 'runtime');
// hits: bumped on repeated runtime reports so the table doesn't flood.
export const linkIssues = mysqlTable('link_issues', {
  id: varchar('id', { length: 36 }).primaryKey(),
  kind: varchar('kind', { length: 20 }).notNull(),
  url: varchar('url', { length: 500 }).notNull(),
  source: varchar('source', { length: 500 }).notNull().default(''),
  status_code: int('status_code'),
  hits: int('hits').notNull().default(1),
  found_on: varchar('found_on', { length: 500 }),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});

// Article Comments
export const articleComments = mysqlTable('article_comments', {
  id: varchar('id', { length: 36 }).primaryKey(),
  articleSlug: varchar('article_slug', { length: 140 }).notNull(),
  authorName: varchar('author_name', { length: 255 }).notNull(),
  authorEmail: varchar('author_email', { length: 255 }).notNull(),
  commentText: text('comment_text').notNull(),
  ipAddress: varchar('ip_address', { length: 50 }).notNull(),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // 'pending', 'approved', 'rejected', 'spam'
  parentId: varchar('parent_id', { length: 36 }),
  isAdminReply: boolean('is_admin_reply').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// Blocked Commenters (IPs or Emails)
export const blockedCommenters = mysqlTable('blocked_commenters', {
  id: varchar('id', { length: 36 }).primaryKey(),
  type: varchar('type', { length: 10 }).notNull(), // 'ip' | 'email'
  value: varchar('value', { length: 255 }).notNull().unique(),
  reason: text('reason'),
  createdAt: timestamp('created_at').defaultNow(),
});

// CMS Dynamic Categories
export const cmsCategories = mysqlTable('cms_categories', {
  id: varchar('id', { length: 36 }).primaryKey(),
  section: varchar('section', { length: 50 }).notNull(), // 'services' | 'articles' | 'works' | 'tech_stacks'
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Testimonials
export const testimonials = mysqlTable('testimonials', {
  id: varchar('id', { length: 36 }).primaryKey(),
  author: varchar('author', { length: 255 }).notNull(),
  role: varchar('role', { length: 255 }).notNull().default(''),
  company: varchar('company', { length: 255 }).notNull().default(''),
  avatar: varchar('avatar', { length: 500 }).notNull().default(''),
  body: text('body').notNull(),
  rating: int('rating').notNull().default(5),
  accent: varchar('accent', { length: 20 }).notNull().default('#2776ea'),
  is_active: boolean('is_active').notNull().default(true),
  order_index: int('order_index').notNull().default(0),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow(),
});
