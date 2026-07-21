CREATE TABLE `activity_logs` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`action` varchar(255) NOT NULL,
	`entity` varchar(100) NOT NULL,
	`details_json` json,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `activity_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `admin_users` (
	`id` varchar(36) NOT NULL,
	`email` varchar(255) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`role` varchar(50) NOT NULL DEFAULT 'admin',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `admin_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `admin_users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `article_comments` (
	`id` varchar(36) NOT NULL,
	`article_slug` varchar(140) NOT NULL,
	`author_name` varchar(255) NOT NULL,
	`author_email` varchar(255) NOT NULL,
	`comment_text` text NOT NULL,
	`ip_address` varchar(50) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`parent_id` varchar(36),
	`is_admin_reply` boolean NOT NULL DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `article_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(140) NOT NULL,
	`title` varchar(255) NOT NULL,
	`category` varchar(50) NOT NULL DEFAULT 'Technology',
	`excerpt` text NOT NULL,
	`content_json` json NOT NULL,
	`date` varchar(50) NOT NULL DEFAULT '',
	`read_time` varchar(50) NOT NULL DEFAULT '',
	`author_name` varchar(150) NOT NULL DEFAULT '',
	`author_role` varchar(150) NOT NULL DEFAULT '',
	`author_img` varchar(500) NOT NULL DEFAULT '',
	`image` varchar(500) NOT NULL DEFAULT '',
	`accent` varchar(20) NOT NULL DEFAULT '#2776ea',
	`seo_title` varchar(255),
	`seo_desc` text,
	`canonical_url` varchar(500),
	`og_title` varchar(255),
	`og_desc` text,
	`og_image` varchar(500),
	`og_image_alt` varchar(255),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`focus_keyword` varchar(255),
	`show_toc` boolean NOT NULL DEFAULT true,
	`order_index` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `blocked_commenters` (
	`id` varchar(36) NOT NULL,
	`type` varchar(10) NOT NULL,
	`value` varchar(255) NOT NULL,
	`reason` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `blocked_commenters_id` PRIMARY KEY(`id`),
	CONSTRAINT `blocked_commenters_value_unique` UNIQUE(`value`)
);
--> statement-breakpoint
CREATE TABLE `cms_categories` (
	`id` varchar(36) NOT NULL,
	`section` varchar(50) NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `cms_categories_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `global_settings` (
	`key` varchar(100) NOT NULL,
	`value` text NOT NULL,
	CONSTRAINT `global_settings_key` PRIMARY KEY(`key`)
);
--> statement-breakpoint
CREATE TABLE `inquiries` (
	`id` varchar(36) NOT NULL,
	`type` varchar(50) NOT NULL,
	`payload_json` json NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'new',
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `inquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobs` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(140) NOT NULL,
	`title` varchar(255) NOT NULL,
	`department` varchar(100) NOT NULL DEFAULT '',
	`location` varchar(150) NOT NULL DEFAULT '',
	`salary` varchar(150) NOT NULL DEFAULT '',
	`summary` text NOT NULL,
	`responsibilities_json` json NOT NULL,
	`requirements_json` json NOT NULL,
	`accent` varchar(20) NOT NULL DEFAULT '#2776ea',
	`seo_title` varchar(255),
	`seo_desc` text,
	`canonical_url` varchar(500),
	`og_title` varchar(255),
	`og_desc` text,
	`og_image` varchar(500),
	`og_image_alt` varchar(255),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`focus_keyword` varchar(255),
	`order_index` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `jobs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `link_issues` (
	`id` varchar(36) NOT NULL,
	`kind` varchar(20) NOT NULL,
	`url` varchar(500) NOT NULL,
	`source` varchar(500) NOT NULL DEFAULT '',
	`status_code` int,
	`hits` int NOT NULL DEFAULT 1,
	`found_on` varchar(500),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `link_issues_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` varchar(36) NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`seo_slug` varchar(300) NOT NULL DEFAULT '',
	`alt_text` varchar(500) NOT NULL DEFAULT '',
	`title` varchar(500) NOT NULL DEFAULT '',
	`caption` text,
	`url` varchar(500) NOT NULL,
	`file_type` varchar(50) NOT NULL,
	`size_bytes` int NOT NULL,
	`width` int,
	`height` int,
	`uploaded_at` timestamp DEFAULT (now()),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `navigation_links` (
	`id` varchar(36) NOT NULL,
	`label` varchar(100) NOT NULL,
	`url` varchar(255) NOT NULL,
	`order_index` int NOT NULL DEFAULT 0,
	`parent_id` varchar(36),
	`is_active` boolean NOT NULL DEFAULT true,
	`location` varchar(20) NOT NULL DEFAULT 'header',
	`footer_section` varchar(20),
	CONSTRAINT `navigation_links_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `page_blocks` (
	`id` varchar(36) NOT NULL,
	`page_id` varchar(36) NOT NULL,
	`block_type` varchar(100) NOT NULL,
	`content_json` json NOT NULL,
	`order_index` int NOT NULL DEFAULT 0,
	CONSTRAINT `page_blocks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `page_views` (
	`id` varchar(36) NOT NULL,
	`path` varchar(500) NOT NULL,
	`referrer` varchar(500),
	`session_id` varchar(64),
	`user_agent` varchar(500),
	`country` varchar(100),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `page_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pages` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`seo_title` varchar(255),
	`seo_desc` text,
	`canonical_url` varchar(500),
	`og_title` varchar(255),
	`og_desc` text,
	`og_image` varchar(500),
	`og_image_alt` varchar(255),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`focus_keyword` varchar(255),
	`schema_json` json,
	`content_json` json,
	`is_published` boolean NOT NULL DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` varchar(36) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`price` int NOT NULL,
	`features_json` json NOT NULL,
	`seo_title` varchar(255),
	`seo_desc` text,
	`og_image` varchar(500),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`is_active` boolean NOT NULL DEFAULT true,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `redirects` (
	`id` varchar(36) NOT NULL,
	`from_path` varchar(500) NOT NULL,
	`to_path` varchar(500) NOT NULL,
	`status_code` int NOT NULL DEFAULT 301,
	`is_active` boolean NOT NULL DEFAULT true,
	`hits` int NOT NULL DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `redirects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`tagline` varchar(500) NOT NULL,
	`short_desc` text NOT NULL,
	`accent` varchar(20) NOT NULL DEFAULT '#2776ea',
	`hero_img` varchar(500) NOT NULL DEFAULT '',
	`category` varchar(100) NOT NULL DEFAULT 'Development',
	`features_json` json NOT NULL,
	`technologies_json` json NOT NULL,
	`process_json` json NOT NULL,
	`outcomes_json` json NOT NULL,
	`related_slugs_json` json NOT NULL,
	`seo_title` varchar(255),
	`seo_desc` text,
	`canonical_url` varchar(500),
	`og_title` varchar(255),
	`og_desc` text,
	`og_image` varchar(500),
	`og_image_alt` varchar(255),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`focus_keyword` varchar(255),
	`schema_json` json,
	`faqs_json` json,
	`order_index` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `services_id` PRIMARY KEY(`id`),
	CONSTRAINT `services_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `tech_stack` (
	`id` varchar(36) NOT NULL,
	`name` varchar(100) NOT NULL,
	`color` varchar(20) NOT NULL DEFAULT '#2776ea',
	`logo` varchar(500),
	`categories` varchar(255) NOT NULL DEFAULT '',
	`order_index` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `tech_stack_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `works` (
	`id` varchar(36) NOT NULL,
	`slug` varchar(120) NOT NULL,
	`title` varchar(255) NOT NULL,
	`client` varchar(255) NOT NULL DEFAULT '',
	`category` varchar(50) NOT NULL DEFAULT 'Web',
	`tagline` text NOT NULL,
	`image` varchar(500) NOT NULL DEFAULT '',
	`accent` varchar(20) NOT NULL DEFAULT '#2776ea',
	`metrics_json` json NOT NULL,
	`challenge` text NOT NULL,
	`solution` text NOT NULL,
	`outcomes_json` json NOT NULL,
	`tech_used_json` json NOT NULL,
	`seo_title` varchar(255),
	`seo_desc` text,
	`canonical_url` varchar(500),
	`og_title` varchar(255),
	`og_desc` text,
	`og_image` varchar(500),
	`og_image_alt` varchar(255),
	`robots` varchar(100) NOT NULL DEFAULT 'index, follow',
	`focus_keyword` varchar(255),
	`order_index` int NOT NULL DEFAULT 0,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `works_id` PRIMARY KEY(`id`),
	CONSTRAINT `works_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_user_id_admin_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `admin_users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `page_blocks` ADD CONSTRAINT `page_blocks_page_id_pages_id_fk` FOREIGN KEY (`page_id`) REFERENCES `pages`(`id`) ON DELETE cascade ON UPDATE no action;