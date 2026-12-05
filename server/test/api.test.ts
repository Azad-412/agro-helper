process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { AddressInfo } from 'net';
import { createApp } from '../src/app.js';
import { initDatabase } from '../src/database/connection.js';
import { runDatabaseSeeds } from '../src/database/seeds.js';

interface TestResult {
  suite: string;
  name: string;
  passed: boolean;
  error?: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function runTest(suite: string, name: string, fn: () => Promise<void>) {
  const start = Date.now();
  try {
    await fn();
    const durationMs = Date.now() - start;
    results.push({ suite, name, passed: true, durationMs });
    console.log(`  ✓ ${name} (${durationMs}ms)`);
  } catch (err: any) {
    const durationMs = Date.now() - start;
    const msg = err?.message || String(err);
    results.push({ suite, name, passed: false, error: msg, durationMs });
    console.error(`  ✗ ${name} (${durationMs}ms): ${msg}`);
  }
}

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runAllTests() {
  console.log('====================================================');
  console.log('    AGROHELPER BACKEND API INTEGRATION TEST SUITE   ');
  console.log('====================================================\n');

  // 1. Initialize Database & Seeds
  await initDatabase();
  await runDatabaseSeeds();

  // 2. Start Test Express Server
  const app = createApp();
  const server = app.listen(0);
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  console.log(`[Test Runner] Test server listening on ${baseUrl}\n`);

  let adminToken = '';
  let farmerToken = '';
  let expertToken = '';
  let createdFarmerId = '';
  let createdExpertId = '';
  let createdProblemId = '';
  let createdTicketId = '';

  try {
    // ------------------------------------------------------------------------
    // 1. Health Check Suite
    // ------------------------------------------------------------------------
    console.log('1. Health Check Suite');
    await runTest('Health', 'GET /api/health returns 200 and active status', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const data = await res.json();
      assert(data.success === true, 'Expected success=true');
      assert(data.status === 'ok', 'Expected status=ok');
      assert(data.database === 'connected', 'Expected database=connected');
    });

    // ------------------------------------------------------------------------
    // 2. Authentication & Authorization Suite
    // ------------------------------------------------------------------------
    console.log('\n2. Authentication & Authorization Suite');

    await runTest('Auth', 'POST /api/auth/admin/login logs in Azad with Azad123456', async () => {
      const res = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Azad',
          password: 'Azad123456'
        })
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.success === true, 'Expected login success');
      assert(body.data.token, 'Token must be present');
      assert(body.data.user.role === 'admin', 'User role must be admin');
      assert(body.data.user.username === 'Azad', 'Username must be Azad');
      adminToken = body.data.token;
    });

    await runTest('Auth', 'POST /api/auth/register/farmer registers a new farmer', async () => {
      const testPhone = `01710${Math.floor(100000 + Math.random() * 900000)}`;
      const res = await fetch(`${baseUrl}/api/auth/register/farmer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'পরীক্ষামূলক কৃষক করিম',
          phone: testPhone,
          password: 'farmerPass123',
          division: 'রংপুর',
          district: 'দিনাজপুর',
          upazila: 'বীরগঞ্জ',
          landSize: '৩ বিঘা',
          mainCrops: ['ধান', 'ভুট্টা']
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.success === true, 'Expected registration success');
      assert(body.data.token, 'Expected token for farmer');
      assert(body.data.user.role === 'farmer', 'Role must be farmer');
      farmerToken = body.data.token;
      createdFarmerId = body.data.user.id;
    });

    await runTest('Auth', 'POST /api/auth/register/expert registers a new expert with pending status', async () => {
      const testPhone = `01810${Math.floor(100000 + Math.random() * 900000)}`;
      const res = await fetch(`${baseUrl}/api/auth/register/expert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'ড. টেস্ট কৃষিবিদ',
          phone: testPhone,
          email: `test_expert_${Date.now()}@agrohelper.bd`,
          password: 'expertPass123',
          division: 'ঢাকা',
          district: 'গাজীপুর',
          upazila: 'সদর',
          specialization: 'কীটতত্ত্ব ও রোগ ব্যবস্থাপনা',
          currentRoleOrg: 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট',
          yearsExperience: 7,
          qualifications: 'পিএইচডি (কীটতত্ত্ব), বিএইউ'
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.success === true, 'Expected expert registration success');
      assert(body.data.token, 'Expected token for expert');
      assert(body.data.user.role === 'expert', 'Role must be expert');
      assert(body.data.user.expertProfile.verificationStatus === 'pending', 'Status must be pending');
      expertToken = body.data.token;
      createdExpertId = body.data.user.id;
    });

    await runTest('Auth', 'GET /api/auth/me returns current authenticated user profile', async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.username === 'Azad', 'Username must match Azad');
      assert(body.data.role === 'admin', 'Role must match admin');
    });

    // ------------------------------------------------------------------------
    // 3. User & Expert Verification Suite
    // ------------------------------------------------------------------------
    console.log('\n3. User & Expert Verification Suite');

    await runTest('Users', 'GET /api/users/farmers lists all farmers', async () => {
      const res = await fetch(`${baseUrl}/api/users/farmers`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Data must be an array');
      assert(body.data.length > 0, 'Farmers list should not be empty');
    });

    await runTest('Users', 'GET /api/users/experts lists all experts with verification statuses', async () => {
      const res = await fetch(`${baseUrl}/api/users/experts`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Data must be an array');
      assert(body.data.some((e: any) => e.expertProfile?.verificationStatus === 'verified'), 'Should have verified experts');
    });

    await runTest('Users', 'PATCH /api/users/:id/verify verifies the registered expert by Admin', async () => {
      const res = await fetch(`${baseUrl}/api/users/${createdExpertId}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          status: 'verified',
          note: 'যাচাইকরণ সম্পন্ন এবং অনুমোদিত।'
        })
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.success === true, 'Verification patch must succeed');
      assert(body.data.expertProfile.verificationStatus === 'verified', 'Must be verified');
    });

    // ------------------------------------------------------------------------
    // 4. Agricultural Problems & Resolution Workflow Suite
    // ------------------------------------------------------------------------
    console.log('\n4. Agricultural Problems & Resolution Workflow Suite');

    await runTest('Problems', 'POST /api/problems creates a new problem submitted by Farmer', async () => {
      const res = await fetch(`${baseUrl}/api/problems`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${farmerToken}`
        },
        body: JSON.stringify({
          cropName: 'আমন ধান',
          cropCategory: 'দানা জাতীয় ফসল',
          title: 'ধানের পাতাপোড়া ও ব্লাস্ট রোগের আক্রমণ',
          description: 'ধানের পাতায় বাদামি ডিম্বাকৃতি দাগ দেখা দিয়েছে এবং পাতা শুকিয়ে যাচ্ছে। দ্রুত সমাধান চাই।',
          urgency: 'high',
          division: 'রংপুর',
          district: 'দিনাজপুর',
          upazila: 'বীরগঞ্জ'
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.data.id, 'Problem ID must be generated');
      assert(body.data.status === 'submitted' || body.data.status === 'new', 'Status must be new or submitted');
      createdProblemId = body.data.id;
    });

    await runTest('Problems', 'PATCH /api/problems/:id/assign assigns problem to verified expert by Admin', async () => {
      const res = await fetch(`${baseUrl}/api/problems/${createdProblemId}/assign`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          expertId: createdExpertId,
          expertName: 'ড. টেস্ট কৃষিবিদ',
          note: 'জরুরি রোগ ব্যবস্থাপনার জন্য বরাদ্দ করা হলো।'
        })
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.assignedExpertId === createdExpertId, 'Expert must be assigned');
      assert(body.data.status === 'assigned' || body.data.status === 'in-progress', 'Status must transition to assigned/in-progress');
    });

    await runTest('Problems', 'POST /api/problems/:id/resolve creates prescription & resolves problem by Expert', async () => {
      const res = await fetch(`${baseUrl}/api/problems/${createdProblemId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${expertToken}`
        },
        body: JSON.stringify({
          diagnosis: 'ধানের ব্লাস্ট রোগ (Pyricularia oryzae)',
          symptoms: 'পাতায় চোখের আকৃতির বাদামি দাগ ও অগ্রভাগ ঝলসে যাওয়া।',
          recommendations: 'জমির অতিরিক্ত নাইট্রোজেন সার প্রয়োগ বন্ধ রাখুন। বিঘাপ্রতি ৫ কেজি পটাশ সার দিন। ট্রাইসাইক্লাজোল জাতীয় ছত্রাকনাশক (যেমন: ট্রুপার বা নাটিভো) স্প্রে করুন।',
          preventiveMeasures: 'পরবর্তী মৌসুমে রোগ প্রতিরোধী জাতের বীজ বপন করুন এবং শোধিত বীজ ব্যবহার করুন।',
          medicines: [
            {
              name: 'নাটিভো ৭৫ ডব্লিউজি',
              dosage: '০.৬ গ্রাম/লিটার পানি',
              duration: '৭ দিন ব্যবধানে ২ বার'
            }
          ]
        })
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.problem.status === 'resolved', 'Problem status must be resolved');
      assert(body.data.prescription.diagnosis.includes('ব্লাস্ট রোগ'), 'Diagnosis must match');
    });

    // ------------------------------------------------------------------------
    // 5. Crop Catalog & Categories Suite
    // ------------------------------------------------------------------------
    console.log('\n5. Crop Catalog & Categories Suite');

    await runTest('Crops', 'GET /api/crops returns list of crops', async () => {
      const res = await fetch(`${baseUrl}/api/crops`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Data must be array');
      assert(body.data.length > 0, 'Crops list must not be empty');
    });

    await runTest('Crops', 'GET /api/crops/categories returns crop categories', async () => {
      const res = await fetch(`${baseUrl}/api/crops/categories`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Data must be array');
      assert(body.data.length > 0, 'Categories must not be empty');
    });

    // ------------------------------------------------------------------------
    // 6. Content & Agricultural Advisory Suite
    // ------------------------------------------------------------------------
    console.log('\n6. Content & Agricultural Advisory Suite');

    await runTest('Content', 'GET /api/content returns articles', async () => {
      const res = await fetch(`${baseUrl}/api/content`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Articles must be array');
    });

    await runTest('Content', 'POST /api/content creates new advisory article by Admin', async () => {
      const res = await fetch(`${baseUrl}/api/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          titleBn: 'শীতকালীন সবজিতে পোকা দমন পদ্ধতি',
          summaryBn: 'শীতকালীন বাঁধাকপি ও ফুলকপিতে পোকা দমনে জৈব বালাইনাশকের ব্যবহার।',
          contentBn: 'বিস্তারিত নির্দেশনা ও জৈব পদ্ধতির পরিচর্যা...',
          category: 'কীটতত্ত্ব ও বালাই ব্যবস্থাপনা',
          targetAudience: 'all',
          authorName: 'আজাদ (সিস্টেম অ্যাডমিন)',
          isPublished: true
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.data.titleBn.includes('শীতকালীন'), 'Title must match');
    });

    // ------------------------------------------------------------------------
    // 7. Notification & Broadcast Suite
    // ------------------------------------------------------------------------
    console.log('\n7. Notification & Broadcast Suite');

    await runTest('Notifications', 'POST /api/notifications/broadcast sends broadcast notification', async () => {
      const res = await fetch(`${baseUrl}/api/notifications/broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          title: 'আবহাওয়ার সতর্কবার্তা: শৈত্যপ্রবাহ',
          message: 'আগামী তিন দিন উত্তরাঞ্চলে শৈত্যপ্রবাহ অব্যাহত থাকতে পারে। আলুর জমিতে কুয়াশা রোধে স্প্রে করুন।',
          targetRole: 'all',
          type: 'warning'
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.success === true, 'Broadcast must succeed');
    });

    await runTest('Notifications', 'GET /api/notifications returns user notifications', async () => {
      const res = await fetch(`${baseUrl}/api/notifications`, {
        headers: { Authorization: `Bearer ${farmerToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Notifications must be array');
    });

    // ------------------------------------------------------------------------
    // 8. FAQ & Category Suite
    // ------------------------------------------------------------------------
    console.log('\n8. FAQ & Category Suite');

    await runTest('FAQs', 'GET /api/faqs returns FAQs', async () => {
      const res = await fetch(`${baseUrl}/api/faqs`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'FAQs must be array');
    });

    await runTest('FAQs', 'GET /api/faqs/categories returns categories', async () => {
      const res = await fetch(`${baseUrl}/api/faqs/categories`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Categories must be array');
    });

    // ------------------------------------------------------------------------
    // 9. Support Tickets & User Feedback Suite
    // ------------------------------------------------------------------------
    console.log('\n9. Support Tickets & User Feedback Suite');

    await runTest('Support', 'POST /api/support/tickets creates support ticket', async () => {
      const res = await fetch(`${baseUrl}/api/support/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${farmerToken}`
        },
        body: JSON.stringify({
          subject: 'ছবি আপলোড করতে সমস্যা হচ্ছে',
          description: 'ফসলের রোগের ছবি সংযুক্ত করার সময় নেটওয়ার্ক টাইমআউট দেখাচ্ছে।',
          category: 'কারিগরি সমস্যা',
          priority: 'medium'
        })
      });
      assert(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      assert(body.data.id, 'Ticket ID must exist');
      createdTicketId = body.data.id;
    });

    await runTest('Support', 'PATCH /api/support/tickets/:id/status updates ticket status', async () => {
      const res = await fetch(`${baseUrl}/api/support/tickets/${createdTicketId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          status: 'resolved',
          resolutionNote: 'সমস্যা সমাধান করা হয়েছে, ফাইল সাইজ অপ্টিমাইজেশন কার্যকর।'
        })
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.status === 'resolved', 'Status must be resolved');
    });

    await runTest('Support', 'GET /api/support/feedback returns user feedbacks', async () => {
      const res = await fetch(`${baseUrl}/api/support/feedback`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Feedbacks must be array');
    });

    // ------------------------------------------------------------------------
    // 10. Reports & Analytics Suite
    // ------------------------------------------------------------------------
    console.log('\n10. Reports & Analytics Suite');

    await runTest('Reports', 'GET /api/reports/overview returns consolidated metrics', async () => {
      const res = await fetch(`${baseUrl}/api/reports/overview`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.totalFarmers >= 0, 'Total farmers must be >= 0');
      assert(body.data.totalProblems >= 0, 'Total problems must be >= 0');
      assert(body.data.totalResolved >= 0, 'Total resolved must be >= 0');
    });

    await runTest('Reports', 'GET /api/reports/problems returns problem breakdown', async () => {
      const res = await fetch(`${baseUrl}/api/reports/problems`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.byStatus, 'Status breakdown must exist');
      assert(body.data.byDivision, 'Division breakdown must exist');
    });

    // ------------------------------------------------------------------------
    // 11. System Settings & Backup Export Suite
    // ------------------------------------------------------------------------
    console.log('\n11. System Settings & Backup Export Suite');

    await runTest('Settings', 'GET /api/settings returns platform settings', async () => {
      const res = await fetch(`${baseUrl}/api/settings`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.platformName === 'AgroHelper (কৃষি সহায়িকা)', 'Platform name must match');
    });

    await runTest('Settings', 'GET /api/settings/data/summary returns 10-collection table counts', async () => {
      const res = await fetch(`${baseUrl}/api/settings/data/summary`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.collections.length === 10, 'Must report all 10 collections');
    });

    await runTest('Settings', 'GET /api/settings/data/export downloads complete JSON database backup', async () => {
      const res = await fetch(`${baseUrl}/api/settings/data/export`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      const payload = body.data || body;
      assert(payload.exportTimestamp || payload.exportedAt, 'Timestamp must exist');
      assert(payload.tables?.users || payload.data?.users, 'Users table must exist in backup');
      assert(payload.tables?.problems || payload.data?.problems, 'Problems table must exist in backup');
    });

    // ------------------------------------------------------------------------
    // 12. Audit Logs & System Health Suite
    // ------------------------------------------------------------------------
    console.log('\n12. Audit Logs & System Health Suite');

    await runTest('Audit', 'GET /api/audit/logs returns audit trails', async () => {
      const res = await fetch(`${baseUrl}/api/audit/logs`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(Array.isArray(body.data), 'Audit logs must be array');
      assert(body.data.length > 0, 'Audit logs must have entries');
    });

    await runTest('Audit', 'GET /api/audit/health returns system resource metrics', async () => {
      const res = await fetch(`${baseUrl}/api/audit/health`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data.system.memory, 'Memory metrics must exist');
      assert(body.data.system.uptime >= 0, 'Uptime must be valid');
    });

    // ------------------------------------------------------------------------
    // 13. Global Search Suite
    // ------------------------------------------------------------------------
    console.log('\n13. Global Search Suite');

    await runTest('Search', 'GET /api/search?q=ধান returns categorized search results', async () => {
      const res = await fetch(`${baseUrl}/api/search?q=${encodeURIComponent('ধান')}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      assert(body.data, 'Search response must have data');
      assert(Array.isArray(body.data.crops), 'Crops results must be an array');
      assert(Array.isArray(body.data.problems), 'Problems results must be an array');
    });

  } finally {
    server.close();
  }

  // ------------------------------------------------------------------------
  // Summary
  // ------------------------------------------------------------------------
  console.log('\n====================================================');
  console.log('              TEST RESULTS SUMMARY                  ');
  console.log('====================================================');
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;

  console.log(`Total Tests Run : ${total}`);
  console.log(`Passed          : ${passed}`);
  console.log(`Failed          : ${failed}`);

  if (failed > 0) {
    console.error('\nFailed tests:');
    results.filter(r => !r.passed).forEach(r => {
      console.error(`- [${r.suite}] ${r.name}: ${r.error}`);
    });
    process.exit(1);
  } else {
    console.log('\n✓ ALL BACKEND API INTEGRATION TESTS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  }
}

runAllTests().catch((err) => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
