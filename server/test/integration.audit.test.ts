process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { AddressInfo } from 'net';
import { createApp } from '../src/app.js';
import { initDatabase, queryOne } from '../src/database/connection.js';
import { runDatabaseSeeds } from '../src/database/seeds.js';

interface AuditTestResult {
  category: string;
  name: string;
  passed: boolean;
  error?: string;
  durationMs: number;
}

const auditResults: AuditTestResult[] = [];

async function auditTest(category: string, name: string, fn: () => Promise<void>) {
  const start = Date.now();
  try {
    await fn();
    const durationMs = Date.now() - start;
    auditResults.push({ category, name, passed: true, durationMs });
    console.log(`  ✓ [PASS] ${name} (${durationMs}ms)`);
  } catch (err: any) {
    const durationMs = Date.now() - start;
    const msg = err?.message || String(err);
    auditResults.push({ category, name, passed: false, error: msg, durationMs });
    console.error(`  ✗ [FAIL] ${name} (${durationMs}ms): ${msg}`);
  }
}

function expect(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Audit Assertion Failed: ${message}`);
  }
}

async function runIntegrationAudit() {
  console.log('================================================================');
  console.log('   AGROHELPER PHASE 11.5: FRONTEND-BACKEND INTEGRATION AUDIT    ');
  console.log('================================================================\n');

  // 1. Initialize Relational Database and Seeds
  await initDatabase();
  await runDatabaseSeeds();

  // 2. Start Live Express Server for Real HTTP Traffic
  const app = createApp();
  const server = app.listen(0);
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  console.log(`[Audit Test Runner] Live Server running at: ${baseUrl}\n`);

  let adminJwt = '';
  let farmerJwt = '';
  let pendingExpertJwt = '';
  let verifiedExpertJwt = '';
  let testFarmerId = '';
  let testExpertId = '';
  let testProblemId = '';

  try {
    // ------------------------------------------------------------------------
    // SECTION 1: Connectivity, CORS & Environment Verification
    // ------------------------------------------------------------------------
    console.log('SECTION 1: Connectivity, CORS & Environment Verification');

    await auditTest('Network', 'GET /api/health responds with active status & DB connection', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.success === true, 'Response must have success=true');
      expect(body.database === 'connected', 'Database must report connected');
    });

    await auditTest('Network', 'CORS headers are appropriately returned for frontend requests', async () => {
      const res = await fetch(`${baseUrl}/api/health`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:5173',
          'Access-Control-Request-Method': 'POST'
        }
      });
      const allowOrigin = res.headers.get('access-control-allow-origin');
      expect(allowOrigin !== null, 'Access-Control-Allow-Origin header must be present');
    });

    // ------------------------------------------------------------------------
    // SECTION 2: Authentication & Role-Based Access Control (RBAC)
    // ------------------------------------------------------------------------
    console.log('\nSECTION 2: Authentication, JWT & Role-Based Access Control (RBAC)');

    await auditTest('Auth', 'Admin Azad login with development credentials (Azad / Azad123456)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Azad',
          password: 'Azad123456'
        })
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.data.token, 'Token must be provided in response');
      expect(body.data.user.role === 'admin', 'User role must be admin');
      expect(body.data.user.username === 'Azad', 'Username must be Azad');
      adminJwt = body.data.token;
    });

    await auditTest('Auth', 'Register new Farmer via REST API and receive JWT token', async () => {
      const testPhone = `01799${Math.floor(100000 + Math.random() * 900000)}`;
      const res = await fetch(`${baseUrl}/api/auth/register/farmer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'মো. রফিকুল ইসলাম (পরীক্ষামূলক কৃষক)',
          phone: testPhone,
          password: 'FarmerPass@123',
          division: 'রাজশাহী',
          district: 'বগুড়া',
          upazila: 'শিবগঞ্জ',
          landSize: '৪ বিঘা',
          mainCrops: ['টমেটো', 'মরিচ']
        })
      });
      expect(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      expect(body.data.token, 'Token must be provided');
      expect(body.data.user.role === 'farmer', 'Role must be farmer');
      farmerJwt = body.data.token;
      testFarmerId = body.data.user.id;
    });

    await auditTest('Auth', 'Register new Expert with pending verification status', async () => {
      const testPhone = `01899${Math.floor(100000 + Math.random() * 900000)}`;
      const res = await fetch(`${baseUrl}/api/auth/register/expert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'ড. মো. আসাদুজ্জামান (কীটতত্ত্ববিদ)',
          phone: testPhone,
          email: `dr_asad_${Date.now()}@agrohelper.bd`,
          password: 'ExpertPass@123',
          division: 'ঢাকা',
          district: 'গাজীপুর',
          upazila: 'সদর',
          specialization: 'উদ্ভিদ রোগতত্ত্ব ও বালাই ব্যবস্থাপনা',
          currentRoleOrg: 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট (বারি)',
          yearsExperience: 8,
          qualifications: 'পিএইচডি (উদ্ভিদ রোগতত্ত্ব), বিএইউ'
        })
      });
      expect(res.status === 201, `Expected 201, got ${res.status}`);
      const body = await res.json();
      expect(body.data.token, 'Token must be provided');
      expect(body.data.user.role === 'expert', 'Role must be expert');
      expect(body.data.user.status === 'pending' || body.data.user.expertProfile?.verificationStatus === 'pending', 'Must be pending');
      pendingExpertJwt = body.data.token;
      testExpertId = body.data.user.id;
    });

    await auditTest('RBAC', 'Protected admin endpoint blocks unauthenticated requests (401)', async () => {
      const res = await fetch(`${baseUrl}/api/users/farmers`);
      expect(res.status === 401, `Expected 401, got ${res.status}`);
    });

    await auditTest('RBAC', 'Protected admin endpoint blocks Farmer role with 403 Forbidden', async () => {
      const res = await fetch(`${baseUrl}/api/users/farmers`, {
        headers: { Authorization: `Bearer ${farmerJwt}` }
      });
      expect(res.status === 403, `Expected 403, got ${res.status}`);
    });

    // ------------------------------------------------------------------------
    // SECTION 3: Expert Verification & Permission Gate
    // ------------------------------------------------------------------------
    console.log('\nSECTION 3: Expert Verification & Permission Gate');

    await auditTest('Permission', 'Pending (unverified) Expert is BLOCKED from prescribing/resolving problems (403)', async () => {
      // Create a temporary problem to test resolution block
      const probRes = await fetch(`${baseUrl}/api/problems`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${farmerJwt}`
        },
        body: JSON.stringify({
          cropName: 'টমেটো',
          title: 'টমেটো পাতায় ছত্রাকজনিত নাবি ধসা রোগ',
          description: 'পাতায় কালো ছোপ দাগ ও ফলন নষ্টের লক্ষণ দেখা দিয়েছে।',
          category: 'pest-disease',
          priority: 'high'
        })
      });
      expect(probRes.status === 201, 'Problem must be created');
      const probBody = await probRes.json();
      testProblemId = probBody.data.id;

      // Pending expert tries to resolve -> must fail with 403
      const resolveRes = await fetch(`${baseUrl}/api/problems/${testProblemId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${pendingExpertJwt}`
        },
        body: JSON.stringify({
          diagnosis: 'টমেটোর নাবি ধসা রোগ',
          advice: 'ছত্রাকনাশক স্প্রে করুন।'
        })
      });
      expect(resolveRes.status === 403, `Expected 403 Forbidden for unverified expert, got ${resolveRes.status}`);
    });

    await auditTest('Admin', 'Admin verifies the Expert account via /api/users/:id/verify', async () => {
      const res = await fetch(`${baseUrl}/api/users/${testExpertId}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`
        },
        body: JSON.stringify({
          status: 'verified',
          note: 'জাতীয় কৃষিবিদ ডাটাবেজের সাথে সনদ যাচাইপূর্বক অনুমোদন দেওয়া হলো।'
        })
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.data.status === 'verified' || body.data.expertProfile?.verificationStatus === 'verified', 'Status must be verified');

      // Refresh expert token / session for verified expert
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: body.data.phone,
          password: 'ExpertPass@123'
        })
      });
      expect(loginRes.status === 200, 'Expert re-login must succeed');
      const loginBody = await loginRes.json();
      verifiedExpertJwt = loginBody.data.token;
    });

    // ------------------------------------------------------------------------
    // SECTION 4: End-to-End Problem Lifecycle & Prescription Workflow
    // ------------------------------------------------------------------------
    console.log('\nSECTION 4: End-to-End Problem Lifecycle & Prescription Workflow');

    await auditTest('Workflow', 'Admin assigns verified expert to the problem', async () => {
      const res = await fetch(`${baseUrl}/api/problems/${testProblemId}/assign`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`
        },
        body: JSON.stringify({
          expertId: testExpertId,
          expertName: 'ড. মো. আসাদুজ্জামান',
          note: 'জরুরি ভিত্তিতে রোগ নির্ণয় ও প্রেসক্রিপশন প্রদানের অনুরোধ।'
        })
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.data.assignedExpertId === testExpertId, 'Expert ID must be assigned');
      expect(body.data.status === 'in-progress' || body.data.status === 'assigned', 'Status must be in-progress/assigned');
    });

    await auditTest('Workflow', 'Now Verified Expert successfully submits digital prescription and resolves problem', async () => {
      const res = await fetch(`${baseUrl}/api/problems/${testProblemId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${verifiedExpertJwt}`
        },
        body: JSON.stringify({
          diagnosis: 'টমেটোর নাবি ধসা রোগ (Late Blight - Phytophthora infestans)',
          advice: 'আক্রান্ত পাতা ছিঁড়ে ফেলে মাটির নিচে পুঁতে ফেলুন। জমিতে অতিরিক্ত জলসেচ দেওয়া বন্ধ রাখুন। সকালে কুয়াশা শুকানোর পর ছত্রাকনাশক স্প্রে করুন।',
          preventiveMeasures: 'পরবর্তী চাষে রোগ প্রতিরোধী জাত (বারি টমেটো-১৪ বা ১৫) নির্বাচন করুন এবং ট্রাইকোডার্মা দিয়ে বীজ শোধন করুন।',
          medicines: [
            {
              name: 'রিডোমিল গোল্ড এমজেড ৬৮ ডব্লিউজি',
              dosage: '২ গ্রাম / লিটার পানি',
              duration: '৭ দিন ব্যবধানে ২ বার স্প্রে'
            },
            {
              name: 'কুপ্রোভিট ৫০ ডব্লিউপি',
              dosage: '৩ গ্রাম / লিটার পানি',
              duration: 'প্রতিরোধমূলক হিসেবে ১০ দিন পর একবার'
            }
          ]
        })
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.data.status === 'resolved' || body.data.problem?.status === 'resolved', 'Status must be resolved');
    });

    // ------------------------------------------------------------------------
    // SECTION 5: Database Persistence & Cross-Dashboard Sync
    // ------------------------------------------------------------------------
    console.log('\nSECTION 5: Database Persistence & Cross-Dashboard Sync');

    await auditTest('Persistence', 'Verify problem resolution & prescription directly in Relational DB', async () => {
      const probRow = await queryOne<{ status: string; assigned_expert_id: string }>(
        'SELECT status, assigned_expert_id FROM problems WHERE id = ?',
        [testProblemId]
      );
      expect(probRow !== null, 'Problem record must exist in database');
      expect(probRow?.status === 'resolved', `Status in DB must be resolved, got ${probRow?.status}`);
      expect(probRow?.assigned_expert_id === testExpertId, 'Assigned expert in DB must match');

      const rxRow = await queryOne<{ id: string; diagnosis: string }>(
        'SELECT id, diagnosis FROM prescriptions WHERE problem_id = ?',
        [testProblemId]
      );
      expect(rxRow !== null, 'Prescription record must exist in database');
      expect(rxRow?.diagnosis.includes('নাবি ধসা'), 'Prescription diagnosis must match in DB');
    });

    await auditTest('Persistence', 'Verify automatic notification delivery to farmer in DB', async () => {
      const notifRow = await queryOne<{ title: string; message: string }>(
        'SELECT title, message FROM notifications WHERE message LIKE ? OR title LIKE ? ORDER BY sent_at DESC LIMIT 1',
        ['%টমেটো%', '%টমেটো%']
      );
      expect(notifRow !== null, 'Notification record should exist in database');
    });

    await auditTest('Persistence', 'Verify audit log entry recorded in DB for expert prescription', async () => {
      const auditRow = await queryOne<{ title: string; category: string }>(
        'SELECT title, category FROM audit_logs WHERE target_id = ? ORDER BY timestamp DESC LIMIT 1',
        [testProblemId]
      );
      expect(auditRow !== null, 'Audit log entry must be recorded in database');
      expect(auditRow?.category === 'expert', 'Category must be expert');
    });

    // ------------------------------------------------------------------------
    // SECTION 6: Analytics, System Settings & Backup Export
    // ------------------------------------------------------------------------
    console.log('\nSECTION 6: Analytics, System Settings & Backup Export');

    await auditTest('Analytics', 'Overview analytics reflects updated resolved problem counts', async () => {
      const res = await fetch(`${baseUrl}/api/reports/overview`, {
        headers: { Authorization: `Bearer ${adminJwt}` }
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      expect(body.data.totalResolved > 0, 'Total resolved count must be > 0');
    });

    await auditTest('Settings', 'Platform settings retrieval and live update', async () => {
      const patchRes = await fetch(`${baseUrl}/api/settings/general`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminJwt}`
        },
        body: JSON.stringify({
          tagline: 'কৃষক ও বিজ্ঞানীর সেতুবন্ধন'
        })
      });
      expect(patchRes.status === 200, `Expected 200, got ${patchRes.status}`);

      const getRes = await fetch(`${baseUrl}/api/settings`, {
        headers: { Authorization: `Bearer ${adminJwt}` }
      });
      const body = await getRes.json();
      expect(body.data.general.tagline === 'কৃষক ও বিজ্ঞানীর সেতুবন্ধন', 'Updated tagline must be saved');
    });

    await auditTest('Backup', 'Database JSON backup export contains all tables and verified data', async () => {
      const res = await fetch(`${baseUrl}/api/settings/data/export`, {
        headers: { Authorization: `Bearer ${adminJwt}` }
      });
      expect(res.status === 200, `Expected 200, got ${res.status}`);
      const body = await res.json();
      const payload = body.data || body;
      expect(payload.tables?.users?.length > 0 || payload.data?.users?.length > 0, 'Users table must be present');
      expect(payload.tables?.problems?.length > 0 || payload.data?.problems?.length > 0, 'Problems table must be present');
    });

  } finally {
    server.close();
  }

  // ------------------------------------------------------------------------
  // AUDIT SUMMARY
  // ------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log('                 INTEGRATION AUDIT SUMMARY                      ');
  console.log('================================================================');
  const total = auditResults.length;
  const passed = auditResults.filter(r => r.passed).length;
  const failed = auditResults.filter(r => !r.passed).length;

  console.log(`Total Integration Tests : ${total}`);
  console.log(`Passed Tests            : ${passed}`);
  console.log(`Failed Tests            : ${failed}`);

  if (failed > 0) {
    console.error('\nFailed tests during audit:');
    auditResults.filter(r => !r.passed).forEach(r => {
      console.error(`- [${r.category}] ${r.name}: ${r.error}`);
    });
    process.exit(1);
  } else {
    console.log('\n✓ ALL REAL-WORLD INTEGRATION AUDIT TESTS PASSED WITH 100% SUCCESS!\n');
    process.exit(0);
  }
}

runIntegrationAudit().catch((err) => {
  console.error('Fatal Integration Audit Error:', err);
  process.exit(1);
});
