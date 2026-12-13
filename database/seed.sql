-- BOOKORA Seed Data
USE bookora_db;

INSERT IGNORE INTO categories (id, name, slug, description, icon, accent_color) VALUES
(1, 'AI & Future Tech', 'ai-future-tech', 'Artificial intelligence, quantum computing, and next-gen engineering.', 'cpu', '#9D4EDD'),
(2, 'Wealth & Finance', 'wealth-finance', 'Personal finance, investing, startups, and modern economics.', 'trending-up', '#22D3EE'),
(3, 'Design & UX', 'design-ux', 'Product design, 3D interfaces, typography, and creative direction.', 'layers', '#F472B6'),
(4, 'Mindset & Growth', 'mindset-growth', 'High-performance habits, psychology, and deep focus.', 'sparkles', '#A855F7'),
(5, 'Sci-Fi & Cyberpunk', 'sci-fi-cyberpunk', 'Futuristic worlds, neon noir, and speculative fiction.', 'rocket', '#38BDF8'),
(6, 'Software Craft', 'software-craft', 'Full-stack architecture, clean code, and mobile systems.', 'code', '#34D399'),
(7, 'Biographies', 'biographies', 'Stories of builders, scientists, and visionary founders.', 'user', '#FB923C'),
(8, 'Free Essentials', 'free-essentials', 'Curated complimentary guides and starter handbooks.', 'gift', '#C084FC');

INSERT IGNORE INTO books (
  id, title, slug, author_name, author_bio, category_id, description,
  price, discount_percent, is_free, format, file_path, preview_pages,
  cover_gradient, page_count, language, isbn, published_year,
  allow_download, is_featured, is_trending, is_bestseller, is_published,
  sales_count, avg_rating, review_count
) VALUES
(1, 'The Midnight Architect', 'the-midnight-architect', 'Aarav Mehta',
 'Principal systems architect and author of three bestselling engineering handbooks.',
 6, 'Master distributed systems, resilient APIs, and mobile-first cloud architecture with real-world blueprints designed for modern builders.',
 499.00, 20, 0, 'PDF', 'the-midnight-architect.pdf', 3,
 'from-violet-600 via-purple-700 to-cyan-500', 248, 'English', '978-93-00001-01-1', 2026,
 1, 1, 1, 1, 1, 1420, 4.90, 128),

(2, 'Neon Minds: Designing for 2030', 'neon-minds-designing-for-2030', 'Maya Krishnan',
 'Design director specializing in spatial UI, glassmorphism, and motion systems.',
 3, 'A visual masterclass in futuristic UI/UX, 3D depth, dark-mode contrast theory, and micro-interactions that feel alive on mobile screens.',
 399.00, 15, 0, 'PDF', 'neon-minds.pdf', 3,
 'from-fuchsia-600 via-purple-600 to-indigo-700', 196, 'English', '978-93-00001-02-8', 2026,
 1, 1, 1, 0, 1, 980, 4.80, 84),

(3, 'Compound Capital India', 'compound-capital-india', 'Rohan Deshmukh',
 'SEBI-registered educator and quantitative portfolio strategist.',
 2, 'Build generational wealth from scratch using index compounding, tax-efficient SIP frameworks, and behavioral finance tailored for Indian investors.',
 349.00, 10, 0, 'PDF', 'compound-capital-india.pdf', 3,
 'from-cyan-500 via-teal-600 to-purple-800', 210, 'English', '978-93-00001-03-5', 2026,
 1, 0, 1, 1, 1, 2150, 4.85, 204),

(4, 'Prompt to Product', 'prompt-to-product', 'Elena Vance',
 'AI product lead building autonomous workflows for global startups.',
 1, 'Go from raw idea to shipped AI-powered application in weeks. Covers agentic patterns, evaluation loops, and production reliability.',
 599.00, 25, 0, 'PDF', 'prompt-to-product.pdf', 3,
 'from-purple-500 via-pink-500 to-amber-400', 264, 'English', '978-93-00001-04-2', 2026,
 1, 1, 0, 1, 1, 1680, 4.92, 156),

(5, 'Chrome Horizon', 'chrome-horizon', 'Kabir Sen',
 'Hugo-shortlisted speculative fiction novelist.',
 5, 'In a rain-slicked orbital megacity powered by memory crystals, one rogue archivist uncovers the blueprint of a vanished civilization.',
 249.00, 0, 0, 'PDF', 'chrome-horizon.pdf', 3,
 'from-sky-500 via-indigo-600 to-purple-900', 312, 'English', '978-93-00001-05-9', 2025,
 1, 0, 1, 0, 1, 740, 4.70, 63),

(6, 'Zero Friction Focus', 'zero-friction-focus', 'Dr. Nisha Kapoor',
 'Cognitive neuroscientist and executive performance coach.',
 4, 'Rewire your attention span in an era of infinite feeds. Practical 15-minute daily protocols for deep work, calm clarity, and sustained momentum.',
 299.00, 30, 0, 'PDF', 'zero-friction-focus.pdf', 3,
 'from-violet-500 via-fuchsia-600 to-rose-500', 172, 'English', '978-93-00001-06-6', 2026,
 1, 0, 0, 1, 1, 1890, 4.78, 142),

(7, 'BOOKORA Starter: Digital Reading Playbook', 'bookora-starter-playbook', 'BOOKORA Editorial',
 'The official curation team at BOOKORA.',
 8, 'A complimentary interactive guide to building a lifelong reading habit, retaining 3x more from non-fiction, and organizing your digital library.',
 0.00, 0, 1, 'PDF', 'bookora-starter-playbook.pdf', 5,
 'from-purple-600 via-cyan-500 to-emerald-400', 48, 'English', '978-93-00001-07-3', 2026,
 1, 1, 1, 0, 1, 5400, 4.95, 310),

(8, 'Mobile-First Engineering', 'mobile-first-engineering', 'Vikram Nair',
 'Staff mobile engineer building high-FPS Android & PWA experiences.',
 6, 'Optimize React, PWAs, and WebView bridges for mid-range Android devices. Includes service worker patterns, battery-friendly animations, and offline sync.',
 0.00, 0, 1, 'PDF', 'mobile-first-engineering.pdf', 5,
 'from-emerald-500 via-cyan-600 to-indigo-700', 92, 'English', '978-93-00001-08-0', 2026,
 1, 0, 1, 0, 1, 3120, 4.82, 118);

INSERT IGNORE INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount, usage_limit, is_active, expires_at) VALUES
('BOOKORA20', 'percent', 20.00, 200.00, 250.00, 1000, 1, '2027-12-31 23:59:59'),
('WELCOME50', 'flat', 50.00, 199.00, 50.00, 5000, 1, '2027-12-31 23:59:59'),
('GROW100', 'flat', 100.00, 599.00, 100.00, 500, 1, '2027-12-31 23:59:59');

INSERT IGNORE INTO notifications (user_id, title, message, type) VALUES
(NULL, 'Welcome to BOOKORA', 'Discover. Read. Grow. Use code BOOKORA20 for 20% off your first paid eBook order.', 'promo'),
(NULL, 'New Release: Prompt to Product', 'Elena Vance''s latest AI product engineering guide is now live with 25% launch discount.', 'release');
