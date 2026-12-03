-- ==============================================================================
-- AgroHelper Database Schema (Phase 11 Production Architecture)
-- Relational MySQL & SQLite compatible DDL with PK, FK, Unique, Index, Timestamps
-- ==============================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  username VARCHAR(80) UNIQUE,
  phone VARCHAR(25) UNIQUE,
  email VARCHAR(120) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'farmer', -- farmer, expert, admin
  account_status VARCHAR(20) NOT NULL DEFAULT 'active', -- active, inactive, pending, rejected
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'bn',
  division VARCHAR(50),
  district VARCHAR(50),
  upazila VARCHAR(50),
  union_village VARCHAR(100),
  avatar_url VARCHAR(255),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Farmer Profiles Table
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL UNIQUE,
  farm_details TEXT,
  main_crops TEXT, -- JSON array of crops
  land_size VARCHAR(50),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Expert Profiles Table
CREATE TABLE IF NOT EXISTS expert_profiles (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL UNIQUE,
  qualifications TEXT,
  specialization VARCHAR(255),
  current_role_org VARCHAR(255),
  years_experience INT NOT NULL DEFAULT 0,
  credentials TEXT,
  crop_expertise TEXT, -- JSON array
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, verified, rejected
  rejection_reason TEXT,
  verified_at DATETIME,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 5.00,
  total_solved_cases INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_expert_status ON expert_profiles(status);

-- 4. Crop Categories Table
CREATE TABLE IF NOT EXISTS crop_categories (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name_bn VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  order_index INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. Crops Table
CREATE TABLE IF NOT EXISTS crops (
  id VARCHAR(64) PRIMARY KEY,
  name_bn VARCHAR(120) NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  scientific_name VARCHAR(150),
  category_slug VARCHAR(80) NOT NULL,
  season VARCHAR(100),
  ideal_soil VARCHAR(150),
  irrigation TEXT,
  fertilizer TEXT,
  pest_management TEXT,
  image_url VARCHAR(255),
  varieties_count INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  views_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_slug) REFERENCES crop_categories(slug) ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_crops_category ON crops(category_slug);

-- 6. Agricultural Problems Table
CREATE TABLE IF NOT EXISTS problems (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  crop_id VARCHAR(64),
  crop_name VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL, -- pest-disease, fertilizer-soil, irrigation, weather, crop-selection, other
  status VARCHAR(20) NOT NULL DEFAULT 'new', -- new, in-progress, resolved
  priority VARCHAR(20) NOT NULL DEFAULT 'normal', -- high, medium, normal
  image_url VARCHAR(255),
  assigned_expert_id VARCHAR(64),
  solution_note TEXT,
  resolved_at DATETIME,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (assigned_expert_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_problems_farmer ON problems(farmer_id);
CREATE INDEX IF NOT EXISTS idx_problems_expert ON problems(assigned_expert_id);
CREATE INDEX IF NOT EXISTS idx_problems_status ON problems(status);

-- 7. Problem Timeline Table
CREATE TABLE IF NOT EXISTS problem_timeline (
  id VARCHAR(64) PRIMARY KEY,
  problem_id VARCHAR(64) NOT NULL,
  action VARCHAR(150) NOT NULL,
  actor VARCHAR(100) NOT NULL,
  note TEXT,
  timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_problem_timeline_problem ON problem_timeline(problem_id);

-- 8. Prescriptions Table
CREATE TABLE IF NOT EXISTS prescriptions (
  id VARCHAR(64) PRIMARY KEY,
  problem_id VARCHAR(64) NOT NULL,
  expert_id VARCHAR(64) NOT NULL,
  diagnosis TEXT NOT NULL,
  advice TEXT NOT NULL,
  medicines TEXT, -- JSON array of medicine/dosage objects
  prevention_tips TEXT,
  follow_up_date DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE,
  FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 9. Content & Articles Table
CREATE TABLE IF NOT EXISTS contents (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  category VARCHAR(50) NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  author VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'published',
  image_url VARCHAR(255),
  tags TEXT, -- JSON array
  views_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64),
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(255),
  recipient_type VARCHAR(30) NOT NULL, -- all, farmers, experts, specific
  type VARCHAR(30) NOT NULL, -- warning, advisory, system, general
  status VARCHAR(20) NOT NULL DEFAULT 'sent', -- sent, scheduled, failed
  is_read BOOLEAN NOT NULL DEFAULT 0,
  sent_at DATETIME,
  scheduled_for DATETIME,
  delivery_count INT NOT NULL DEFAULT 0,
  success_rate VARCHAR(20),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. FAQ Categories Table
CREATE TABLE IF NOT EXISTS faq_categories (
  id VARCHAR(64) PRIMARY KEY,
  name_bn VARCHAR(100) NOT NULL,
  name_en VARCHAR(100) NOT NULL,
  order_index INT NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. FAQs Table
CREATE TABLE IF NOT EXISTS faqs (
  id VARCHAR(64) PRIMARY KEY,
  category_id VARCHAR(64) NOT NULL,
  category_name VARCHAR(100) NOT NULL,
  question_bn TEXT NOT NULL,
  question_en TEXT,
  answer_bn TEXT NOT NULL,
  answer_en TEXT,
  target_role VARCHAR(20) NOT NULL DEFAULT 'all',
  status VARCHAR(20) NOT NULL DEFAULT 'published',
  order_index INT NOT NULL DEFAULT 0,
  helpful_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES faq_categories(id) ON DELETE RESTRICT
);

-- 13. Support Tickets Table
CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(150) NOT NULL,
  user_role VARCHAR(20) NOT NULL,
  user_phone VARCHAR(25),
  user_email VARCHAR(120),
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'normal',
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  resolution_note TEXT,
  resolved_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 14. Support Timeline Table
CREATE TABLE IF NOT EXISTS support_timeline (
  id VARCHAR(64) PRIMARY KEY,
  ticket_id VARCHAR(64) NOT NULL,
  action VARCHAR(150) NOT NULL,
  actor VARCHAR(100) NOT NULL,
  note TEXT,
  timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE
);

-- 15. User Feedbacks Table
CREATE TABLE IF NOT EXISTS user_feedbacks (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(150) NOT NULL,
  user_role VARCHAR(20) NOT NULL,
  user_location VARCHAR(150),
  rating INT NOT NULL DEFAULT 5,
  message TEXT NOT NULL,
  needs_attention BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 16. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  level VARCHAR(20) NOT NULL DEFAULT 'info',
  actor_id VARCHAR(64),
  actor_name VARCHAR(150) NOT NULL,
  target_name VARCHAR(150),
  target_id VARCHAR(64),
  ip_address VARCHAR(50),
  user_agent VARCHAR(255),
  timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_category ON audit_logs(category);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);

-- 17. System Settings Table
CREATE TABLE IF NOT EXISTS system_settings (
  id VARCHAR(64) PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  config TEXT NOT NULL, -- JSON formatted config
  updated_by VARCHAR(100),
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 18. Crop Care Planning & Agricultural Activities Table
CREATE TABLE IF NOT EXISTS crop_care_activities (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  crop_name VARCHAR(100) NOT NULL,
  activity_type VARCHAR(40) NOT NULL, -- irrigation, fertilizer, protection, inspection, weed_management, harvest, general_task
  title VARCHAR(255) NOT NULL,
  description TEXT,
  scheduled_date DATE NOT NULL,
  scheduled_time VARCHAR(20),
  completed_date DATETIME,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, in-progress, completed, overdue, cancelled
  priority VARCHAR(20) NOT NULL DEFAULT 'normal', -- high, medium, normal
  
  -- Irrigation specific
  irrigation_method VARCHAR(100),
  water_amount VARCHAR(100),
  duration_minutes INT,
  
  -- Fertilizer specific
  fertilizer_name VARCHAR(100),
  recommended_amount VARCHAR(100),
  applied_amount VARCHAR(100),
  fertilizer_unit VARCHAR(50),
  
  -- Protection & inspection specific
  pest_or_disease_name VARCHAR(150),
  risk_level VARCHAR(20), -- low, medium, high
  prevention_notes TEXT,
  observation_notes TEXT,
  
  -- General & plot
  plot_name VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_crop_care_farmer ON crop_care_activities(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crop_care_date ON crop_care_activities(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_crop_care_status ON crop_care_activities(status);
CREATE INDEX IF NOT EXISTS idx_crop_care_type ON crop_care_activities(activity_type);

-- 19. Saved Articles (Bookmarks) Table
CREATE TABLE IF NOT EXISTS saved_articles (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  article_id VARCHAR(64) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES contents(id) ON DELETE CASCADE,
  UNIQUE(user_id, article_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_articles_user ON saved_articles(user_id);

-- 20. AI Conversations Table
CREATE TABLE IF NOT EXISTS ai_conversations (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL DEFAULT 'নতুন কৃষি পরামর্শ',
  provider VARCHAR(50) NOT NULL DEFAULT 'gemini',
  model VARCHAR(100) NOT NULL DEFAULT 'gemini-3.1-flash-lite',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_updated ON ai_conversations(updated_at);

-- 21. AI Messages Table
CREATE TABLE IF NOT EXISTS ai_messages (
  id VARCHAR(64) PRIMARY KEY,
  conversation_id VARCHAR(64) NOT NULL,
  role VARCHAR(20) NOT NULL, -- user, assistant, system
  content TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_created ON ai_messages(created_at);

-- 22. AI Attachments Table
CREATE TABLE IF NOT EXISTS ai_attachments (
  id VARCHAR(64) PRIMARY KEY,
  message_id VARCHAR(64) NOT NULL,
  conversation_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64),
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INT NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (message_id) REFERENCES ai_messages(id) ON DELETE CASCADE,
  FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ai_attachments_msg ON ai_attachments(message_id);
CREATE INDEX IF NOT EXISTS idx_ai_attachments_conv ON ai_attachments(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_attachments_user ON ai_attachments(user_id);

-- ==============================================================================
-- AI IMAGE DISEASE DETECTION & EXPERT CONSULTATION SYSTEM TABLES
-- ==============================================================================

-- 23. Diagnosis Cases Table
CREATE TABLE IF NOT EXISTS diagnosis_cases (
  id VARCHAR(64) PRIMARY KEY,
  farmer_id VARCHAR(64) NOT NULL,
  crop_name VARCHAR(100) NOT NULL,
  crop_variety VARCHAR(100),
  affected_part VARCHAR(100) NOT NULL, -- leaf, stem, fruit, root, flower, whole_plant
  crop_age_stage VARCHAR(100),
  affected_area VARCHAR(100),
  symptoms_description TEXT NOT NULL,
  symptoms_started_at VARCHAR(100),
  previous_treatment TEXT,
  division VARCHAR(50),
  district VARCHAR(50),
  upazila VARCHAR(50),
  additional_notes TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'submitted', -- submitted, ai_analyzing, pending_expert, in_review, info_requested, prescribed, follow_up_submitted, resolved, closed
  ai_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, analyzing, completed, failed
  assigned_expert_id VARCHAR(64),
  accepted_at DATETIME,
  resolved_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_expert_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_diag_cases_farmer ON diagnosis_cases(farmer_id);
CREATE INDEX IF NOT EXISTS idx_diag_cases_expert ON diagnosis_cases(assigned_expert_id);
CREATE INDEX IF NOT EXISTS idx_diag_cases_status ON diagnosis_cases(status);

-- 24. Diagnosis Case Images Table
CREATE TABLE IF NOT EXISTS diagnosis_case_images (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_size INT NOT NULL,
  mime_type VARCHAR(50) NOT NULL,
  caption VARCHAR(255),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_images_case ON diagnosis_case_images(case_id);

-- 25. Diagnosis AI Analyses Table (RESTRICTED TO EXPERTS & ADMINS ONLY)
CREATE TABLE IF NOT EXISTS diagnosis_ai_analyses (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL UNIQUE,
  model_used VARCHAR(100) NOT NULL,
  suspected_disease VARCHAR(255) NOT NULL,
  disease_category VARCHAR(100), -- fungal, bacterial, viral, pest, nutrient_deficiency, environmental
  confidence_score VARCHAR(50), -- high, medium, low
  visible_symptoms TEXT NOT NULL,
  alternative_causes TEXT,
  stress_factors TEXT,
  recommended_observations TEXT,
  raw_analysis TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'completed', -- completed, failed
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_ai_case ON diagnosis_ai_analyses(case_id);

-- 26. Diagnosis Timeline & Lifecycle Events Table
CREATE TABLE IF NOT EXISTS diagnosis_events (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL,
  event_type VARCHAR(50) NOT NULL, -- submitted, ai_completed, expert_assigned, review_started, info_requested, prescription_issued, follow_up_submitted, follow_up_reviewed, reassigned, resolved, closed
  title VARCHAR(255) NOT NULL,
  description TEXT,
  actor_id VARCHAR(64),
  actor_name VARCHAR(150),
  actor_role VARCHAR(20),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_events_case ON diagnosis_events(case_id);
CREATE INDEX IF NOT EXISTS idx_diag_events_time ON diagnosis_events(created_at);

-- 27. Diagnosis Internal Expert Notes Table
CREATE TABLE IF NOT EXISTS diagnosis_expert_notes (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL,
  expert_id VARCHAR(64) NOT NULL,
  note TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE,
  FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_notes_case ON diagnosis_expert_notes(case_id);

-- 28. Diagnosis Versioned Digital Prescriptions Table
CREATE TABLE IF NOT EXISTS diagnosis_prescriptions (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL,
  expert_id VARCHAR(64) NOT NULL,
  version INT NOT NULL DEFAULT 1,
  confirmed_diagnosis VARCHAR(255) NOT NULL,
  disease_category VARCHAR(100) NOT NULL,
  observed_evidence TEXT NOT NULL,
  cultural_management TEXT,
  chemical_management TEXT,
  medicines TEXT, -- JSON array of medication objects
  safety_precautions TEXT,
  pre_harvest_interval VARCHAR(100),
  prevention_tips TEXT,
  follow_up_date DATE,
  additional_instructions TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'published', -- draft, published
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE,
  FOREIGN KEY (expert_id) REFERENCES users(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_diag_rx_case ON diagnosis_prescriptions(case_id);
CREATE INDEX IF NOT EXISTS idx_diag_rx_expert ON diagnosis_prescriptions(expert_id);

-- 29. Diagnosis Follow-ups Table
CREATE TABLE IF NOT EXISTS diagnosis_followups (
  id VARCHAR(64) PRIMARY KEY,
  case_id VARCHAR(64) NOT NULL,
  farmer_id VARCHAR(64) NOT NULL,
  symptom_progression VARCHAR(50) NOT NULL, -- improved, unchanged, worsened
  treatment_adherence TEXT,
  observations TEXT NOT NULL,
  expert_feedback TEXT,
  reviewed_by_expert_id VARCHAR(64),
  reviewed_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_fu_case ON diagnosis_followups(case_id);

-- 30. Diagnosis Follow-up Images Table
CREATE TABLE IF NOT EXISTS diagnosis_followup_images (
  id VARCHAR(64) PRIMARY KEY,
  followup_id VARCHAR(64) NOT NULL,
  case_id VARCHAR(64) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  file_size INT NOT NULL,
  mime_type VARCHAR(50) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (followup_id) REFERENCES diagnosis_followups(id) ON DELETE CASCADE,
  FOREIGN KEY (case_id) REFERENCES diagnosis_cases(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_diag_fu_img ON diagnosis_followup_images(followup_id);

-- 31. Password Resets Table
CREATE TABLE IF NOT EXISTS password_resets (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  identifier VARCHAR(150) NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  reset_token_hash VARCHAR(255),
  attempts INT NOT NULL DEFAULT 0,
  max_attempts INT NOT NULL DEFAULT 5,
  expires_at DATETIME NOT NULL,
  resend_available_at DATETIME NOT NULL,
  is_verified INT NOT NULL DEFAULT 0,
  is_used INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_pwd_reset_user ON password_resets(user_id);
CREATE INDEX IF NOT EXISTS idx_pwd_reset_ident ON password_resets(identifier);





