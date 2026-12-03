import { queryOne, execute } from './connection.js';
import { hashPasswordSync } from '../utils/hash.js';

export async function runDatabaseSeeds(): Promise<void> {
  const isTest = process.env.NODE_ENV === 'test' || process.env.AGRO_TEST_MODE === 'true';

  // 1. Ensure Super Admin Azad is seeded if missing
  const existingAdmin = await queryOne('SELECT id FROM users WHERE role = ?', ['admin']);
  if (!existingAdmin) {
    console.log('[Database Seeds] Ensuring Administrator account is initialized...');
    const adminPasswordHash = hashPasswordSync('Azad123456');
    await execute(
      `INSERT INTO users (id, name, username, phone, email, password_hash, role, account_status, preferred_language, division, district, upazila, union_village)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'user-admin-azad',
        'আজাদ (সিস্টেম অ্যাডমিন)',
        'Azad',
        '01700000004',
        'admin@agrohelper.bd',
        adminPasswordHash,
        'admin',
        'active',
        'bn',
        'Dhaka',
        'ঢাকা',
        'ধানমন্ডি',
        'সদর'
      ]
    );
  }

  // 2. Ensure Crop Categories Reference Data
  const existingCategories = await queryOne('SELECT count(*) as count FROM crop_categories');
  if (!existingCategories || existingCategories.count === 0) {
    console.log('[Database Seeds] Seeding crop categories reference catalog...');
    const categories = [
      { slug: 'grains', bn: 'দানাশস্য', en: 'Food Grains' },
      { slug: 'pulses', bn: 'ডাল জাতীয়', en: 'Pulses' },
      { slug: 'oilseeds', bn: 'তেল জাতীয়', en: 'Oilseeds' },
      { slug: 'vegetables', bn: 'শাকসবজি', en: 'Vegetables' },
      { slug: 'fruits', bn: 'ফলমূল', en: 'Fruits' },
      { slug: 'spices', bn: 'মসলা', en: 'Spices' },
      { slug: 'cash-crops', bn: 'অর্থকরী ফসল', en: 'Cash Crops' },
      { slug: 'medicinal', bn: 'ঔষধি ও অন্যান্য', en: 'Medicinal' }
    ];

    for (let i = 0; i < categories.length; i++) {
      const c = categories[i];
      await execute(
        `INSERT INTO crop_categories (id, slug, name_bn, name_en, order_index, status)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [`cat-${c.slug}`, c.slug, c.bn, c.en, i + 1, 'active']
      );
    }
  }

  // 3. Ensure Crops Reference Data
  const existingCrops = await queryOne('SELECT count(*) as count FROM crops');
  if (!existingCrops || existingCrops.count === 0) {
    console.log('[Database Seeds] Seeding crops reference catalog...');
    const crops = [
      { id: 'crop-01', bn: 'বোরো ধান', en: 'Boro Rice', cat: 'grains', season: 'রবি (নভেম্বর - মে)', soil: 'উর্বর পলি ও দোআঁশ মাটি' },
      { id: 'crop-02', bn: 'গম', en: 'Wheat', cat: 'grains', season: 'রবি (নভেম্বর - মার্চ)', soil: 'সুনিষ্কাশিত বেলে দোআঁশ' },
      { id: 'crop-03', bn: 'গোল আলু', en: 'Potato', cat: 'vegetables', season: 'শীতকাল (অক্টোবর - মার্চ)', soil: 'হালকা বেলে দোআঁশ মাটি' },
      { id: 'crop-04', bn: 'টমেটো', en: 'Tomato', cat: 'vegetables', season: 'শীত ও গ্রীষ্মকালীন', soil: 'উর্বর দোআঁশ মাটি' },
      { id: 'crop-05', bn: 'হলুদ সরিষা', en: 'Mustard', cat: 'oilseeds', season: 'রবি মৌসুম', soil: 'পলি দোআঁশ মাটি' },
      { id: 'crop-06', bn: 'তোষা পাট', en: 'Tossa Jute', cat: 'cash-crops', season: 'খরিফ-১ (মার্চ - আগস্ট)', soil: 'উর্বর পলি মাটি' },
      { id: 'crop-07', bn: 'গোল বেগুন', en: 'Eggplant', cat: 'vegetables', season: 'সারা বছর', soil: 'উঁচু দোআঁশ জমি' },
      { id: 'crop-08', bn: 'দেশি আদা', en: 'Ginger', cat: 'spices', season: 'খরিফ (এপ্রিল - ডিসেম্বর)', soil: 'ছায়াঘেরা দোআঁশ মাটি' }
    ];

    for (const cr of crops) {
      await execute(
        `INSERT INTO crops (id, name_bn, name_en, category_slug, season, ideal_soil, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [cr.id, cr.bn, cr.en, cr.cat, cr.season, cr.soil, 'active']
      );
    }
  }

  // 4. Ensure System Settings Reference Data
  const existingSettings = await queryOne('SELECT count(*) as count FROM system_settings');
  if (!existingSettings || existingSettings.count === 0) {
    console.log('[Database Seeds] Seeding system settings...');
    await execute(
      `INSERT INTO system_settings (id, category, config, updated_by)
       VALUES (?, ?, ?, ?)`,
      [
        'global_config',
        'general',
        JSON.stringify({
          platformName: 'AgroHelper (কৃষি সহায়িকা)',
          appName: 'AgroHelper (কৃষি সহায়িকা)',
          tagline: 'কৃষক ও বিজ্ঞানীর সেতুবন্ধন',
          supportEmail: 'support@agrohelper.bd',
          supportPhone: '০৯৬১২-৩৪৫৬৭৮ (হটলাইন: ১৬১২৩)',
          defaultLanguage: 'bn',
          defaultTimezone: 'Asia/Dhaka (GMT+6)',
          general: {
            appName: 'AgroHelper (কৃষি সহায়িকা)',
            platformName: 'AgroHelper (কৃষি সহায়িকা)',
            tagline: 'কৃষক ও বিজ্ঞানীর সেতুবন্ধন',
            description: 'ফসলের রোগ শনাক্তকরণ, সার ও সেচ পরামর্শ এবং যাচাইকৃত কৃষি বিজ্ঞানীদের সাথে সরাসরি সংযোগের পূর্ণাঙ্গ সমাধান।',
            supportEmail: 'support@agrohelper.bd',
            supportPhone: '০৯৬১২-৩৪৫৬৭৮ (হটলাইন: ১৬১২৩)',
            defaultLanguage: 'bn',
            defaultTimezone: 'Asia/Dhaka (GMT+6)',
            logoUrl: '/uploads/branding/agrohelper-official-logo.png',
            logoIconUrl: null
          },
          branding: {
            appName: 'AgroHelper (কৃষি সহায়িকা)',
            tagline: 'কৃষক ও বিজ্ঞানীর সেতুবন্ধন',
            logoUrl: '/uploads/branding/agrohelper-official-logo.png',
            logoIconUrl: null,
            isCustomLogo: true,
            updatedAt: new Date().toISOString()
          }
        }),
        'আজাদ (সিস্টেম অ্যাডমিন)'
      ]
    );
  }

  // 5. Ensure FAQ Categories and FAQs Reference Data
  const existingFaqs = await queryOne('SELECT count(*) as count FROM faqs');
  if (!existingFaqs || existingFaqs.count === 0) {
    console.log('[Database Seeds] Seeding FAQ guidance reference data...');
    await execute(
      `INSERT INTO faq_categories (id, name_bn, name_en, order_index)
       VALUES (?, ?, ?, ?)`,
      ['faq-cat-01', 'কৃষি পরামর্শ ও সমস্যা', 'Crop Advisory', 1]
    );
    await execute(
      `INSERT INTO faqs (id, category_id, category_name, question_bn, answer_bn)
       VALUES (?, ?, ?, ?, ?)`,
      [
        'faq-101',
        'faq-cat-01',
        'কৃষি পরামর্শ ও সমস্যা',
        'ফসলের সমস্যা জানানোর কত সময়ের মধ্যে বিশেষজ্ঞ পরামর্শ পাওয়া যাবে?',
        'আমাদের যাচাইকৃত কৃষি বিজ্ঞানী ও মাঠ পর্যায়ের কর্মকর্তারা সাধারণত ২ থেকে ৬ ঘণ্টার মধ্যে আপনার সমস্যা পর্যালোচনা করে ডিজিটাল প্রেসক্রিপশন প্রদান করেন।'
      ]
    );
  }

  // If in TEST mode ONLY and test isolation DB, seed test runner fixtures if missing
  if (isTest) {
    await seedTestFixturesIfMissing();
  }

  console.log(`[Database Seeds] Core reference and admin verification completed (${isTest ? 'test isolation' : 'production clean mode'}).`);
}

/**
 * Isolated test runner fixtures - ONLY executed when NODE_ENV === 'test' in the separate test database.
 * NEVER executed in local application production database.
 */
async function seedTestFixturesIfMissing(): Promise<void> {
  const existingFarmer = await queryOne('SELECT id FROM users WHERE phone = ?', ['01700000001']);
  if (existingFarmer) return;

  const farmerPasswordHash = hashPasswordSync('Farmer123456');
  const expertPasswordHash = hashPasswordSync('Expert123456');

  await execute(
    `INSERT INTO users (id, name, username, phone, email, password_hash, role, account_status, preferred_language, division, district, upazila, union_village)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['user-farmer-01', 'মো. আব্দুল করিম (টেস্ট)', 'karim_farmer_test', '01700000001', 'farmer.karim@test.com', farmerPasswordHash, 'farmer', 'active', 'bn', 'Rajshahi', 'বগুড়া', 'শিবগঞ্জ', 'চককানু ইউনিয়ন']
  );

  await execute(
    `INSERT INTO users (id, name, username, phone, email, password_hash, role, account_status, preferred_language, division, district, upazila, union_village)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['user-expert-02', 'ড. তানভীর আহমেদ (টেস্ট)', 'dr_tanvir_test', '01700000002', 'expert.tanvir@test.bd', expertPasswordHash, 'expert', 'active', 'bn', 'Dhaka', 'গাজীপুর', 'জয়দেবপুর', 'বিআরআরআই কোয়ার্টার']
  );

  await execute(
    `INSERT INTO expert_profiles (id, user_id, qualifications, specialization, current_role_org, years_experience, credentials, crop_expertise, status, rating, total_solved_cases)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ['ep-02-test', 'user-expert-02', 'পিএইচডি (উদ্ভিদ রোগতত্ত্ব)', 'ধান ও দানাশস্য বিশেষজ্ঞ', 'প্রধান বৈজ্ঞানিক কর্মকর্তা, BRRI', 14, 'BRRI-SCI-TEST', JSON.stringify(['ধান', 'গম', 'টমেটো']), 'verified', 5.0, 10]
  );
}
