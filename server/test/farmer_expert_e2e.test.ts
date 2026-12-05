process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { initDatabase } from '../src/database/connection.js';
import { runDatabaseSeeds } from '../src/database/seeds.js';

let server: http.Server;
let baseUrl: string;

function makeRequest(
  path: string, 
  method = 'GET', 
  body: any = null, 
  token: string | null = null
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(url, { method, headers }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode || 200, body: parsed });
        } catch {
          resolve({ status: res.statusCode || 200, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

describe('AgroHelper Farmer & Expert Complete Functional & RBAC Audit Suite', () => {
  let adminToken: string;
  let farmerToken: string;
  let verifiedExpertToken: string;
  let pendingExpertToken: string;
  let createdProblemId: string;

  before(async () => {
    await initDatabase();
    await runDatabaseSeeds();
    const app = createApp();
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as any;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  });

  // ==========================================================================
  // PHASE 1 & 2: AUTHENTICATION & LOGIN AUDIT
  // ==========================================================================
  it('1. Farmer Login with seed credentials returns JWT & role farmer', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      identifier: '01700000001',
      password: 'Farmer123456'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.role, 'farmer');
    assert.ok(res.body.data.token);
    farmerToken = res.body.data.token;
  });

  it('2. Verified Expert Login with seed credentials returns JWT & role expert', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      identifier: '01700000002',
      password: 'Expert123456'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.role, 'expert');
    assert.strictEqual(res.body.data.user.status, 'verified');
    assert.ok(res.body.data.token);
    verifiedExpertToken = res.body.data.token;
  });

  it('3. Pending Expert Login returns pending verification status', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      identifier: '01700000005',
      password: 'Expert123'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.role, 'expert');
    assert.strictEqual(res.body.data.user.verificationStatus, 'pending');
    pendingExpertToken = res.body.data.token;
  });

  it('4. Admin Azad login returns admin credentials', async () => {
    const res = await makeRequest('/api/auth/admin/login', 'POST', {
      username: 'Azad',
      password: 'Azad123456'
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.user.role, 'admin');
    adminToken = res.body.data.token;
  });

  it('5. Invalid login credentials rejected with 401', async () => {
    const res = await makeRequest('/api/auth/login', 'POST', {
      identifier: '01700000001',
      password: 'WrongPassword999'
    });
    assert.strictEqual(res.status, 401);
    assert.strictEqual(res.body.success, false);
  });

  // ==========================================================================
  // PROFILE PERSISTENCE AUDIT
  // ==========================================================================
  it('6. Farmer updates profile and changes persist to SQLite database', async () => {
    const updateRes = await makeRequest('/api/users/profile', 'PUT', {
      name: 'মো. আব্দুল করিম (অডিট হালনাগাদ)',
      district: 'বগুড়া',
      upazila: 'শিবগঞ্জ',
      unionVillage: 'চককানু উত্তর পাড়া',
      farmDetails: '৫ বিঘা বোরো ধান ও ১ বিঘা টমেটো'
    }, farmerToken);

    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.body.success, true);
    assert.strictEqual(updateRes.body.data.name, 'মো. আব্দুল করিম (অডিট হালনাগাদ)');

    // Verify via /api/auth/me
    const meRes = await makeRequest('/api/auth/me', 'GET', null, farmerToken);
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.body.data.name, 'মো. আব্দুল করিম (অডিট হালনাগাদ)');
    assert.strictEqual(meRes.body.data.farmDetails, '৫ বিঘা বোরো ধান ও ১ বিঘা টমেটো');
  });

  it('7. Expert updates professional profile and changes persist to SQLite database', async () => {
    const updateRes = await makeRequest('/api/users/profile', 'PUT', {
      qualifications: 'পিএইচডি (উদ্ভিদ রোগতত্ত্ব), বাকৃবি • জ্যেষ্ঠ গবেষক',
      specialization: 'সবজি ও দানাশস্যের ছত্রাকজনিত ব্লাইট বিশেষজ্ঞ',
      yearsExperience: 14
    }, verifiedExpertToken);

    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.body.success, true);

    // Verify via /api/auth/me
    const meRes = await makeRequest('/api/auth/me', 'GET', null, verifiedExpertToken);
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.body.data.qualifications, 'পিএইচডি (উদ্ভিদ রোগতত্ত্ব), বাকৃবি • জ্যেষ্ঠ গবেষক');
    assert.strictEqual(meRes.body.data.yearsExperience, 14);
  });

  // ==========================================================================
  // PHASE 3: END-TO-END PROBLEM SUBMISSION & PRESCRIPTION WORKFLOW
  // ==========================================================================
  it('8. Farmer submits new crop problem and receives 201 with DB record', async () => {
    const problemData = {
      cropName: 'টমেটো',
      title: 'টমেটো গাছে নাবি ধসা ও পাতার প্রান্তে কালো দাগ',
      description: 'টমেটো ক্ষেতের অধিকাংশ পাতায় দ্রুত কালো দাগ ছড়িয়ে পড়ছে এবং ফল পচে ঝরে যাচ্ছে। ৩ দিনে বিস্তার দ্বিগুণ হয়েছে।',
      category: 'pest-disease',
      priority: 'high',
      imageUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69109853?auto=format&fit=crop&w=600&q=80'
    };

    const res = await makeRequest('/api/problems', 'POST', problemData, farmerToken);
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.id);
    assert.strictEqual(res.body.data.status, 'new');
    assert.strictEqual(res.body.data.cropName, 'টমেটো');
    createdProblemId = res.body.data.id;
  });

  it('9. Problem appears in Farmer problems list with status "new"', async () => {
    const res = await makeRequest(`/api/problems?farmerId=user-farmer-01`, 'GET', null, farmerToken);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    const found = res.body.data.find((p: any) => p.id === createdProblemId);
    assert.ok(found, 'Created problem must appear in farmer query list');
    assert.strictEqual(found.status, 'new');
  });

  it('10. Super Admin views problem and assigns verified expert', async () => {
    const assignRes = await makeRequest(`/api/problems/${createdProblemId}/assign`, 'PATCH', {
      expertId: 'user-expert-02',
      expertName: 'ড. তানভীর আহমেদ'
    }, adminToken);

    assert.strictEqual(assignRes.status, 200);
    assert.strictEqual(assignRes.body.success, true);
    assert.strictEqual(assignRes.body.data.status, 'in-progress');
    assert.strictEqual(assignRes.body.data.assignedExpertId, 'user-expert-02');
  });

  it('11. Pending (unverified) expert is BLOCKED from prescribing advice (403 Forbidden)', async () => {
    const rxPayload = {
      diagnosis: 'টমেটোর লেইট ব্লাইট রোগ',
      advice: 'রিডোমিল গোল্ড স্প্রে করুন'
    };

    const res = await makeRequest(`/api/problems/${createdProblemId}/resolve`, 'POST', rxPayload, pendingExpertToken);
    assert.strictEqual(res.status, 403);
    assert.strictEqual(res.body.success, false);
  });

  it('12. Verified Expert reviews problem and prescribes complete care plan & medicines', async () => {
    const rxPayload = {
      diagnosis: 'টমেটোর নাবি ধসা রোগ (Late Blight - Phytophthora infestans)',
      advice: 'আক্রান্ত পাতা ছাঁটাই করে পুড়িয়ে ফেলুন। জমিতে পানি নিষ্কাশন নিশ্চিত করুন। প্রতি লিটার পানিতে ২ গ্রাম ম্যানকোজেব গুলে ৩ দিন পর পর স্প্রে করুন।',
      medicines: [
        { name: 'রিডোমিল গোল্ড এমজেড ৬৮ ডব্লিউজি', dose: '২ গ্রাম / লিটার পানি', times: 'সকালে সূর্যালোক ওঠার পূর্বে' },
        { name: 'কুপ্রোভিট ৫০ ডব্লিউপি', dose: '২.৫ গ্রাম / লিটার পানি', times: '৭ দিন পর দ্বিতীয় স্প্রে' }
      ],
      preventionTips: 'পরবর্তী মৌসুমে সুষম পটাশ সার ব্যবহার করুন এবং আক্রান্ত ক্ষেত থেকে বীজ সংগ্রহ করবেন না।',
      followUpDate: '2026-11-28'
    };

    const res = await makeRequest(`/api/problems/${createdProblemId}/resolve`, 'POST', rxPayload, verifiedExpertToken);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'resolved');
  });

  it('13. Farmer retrieves problem and views official Digital Prescription with medicines', async () => {
    const res = await makeRequest(`/api/problems/${createdProblemId}`, 'GET', null, farmerToken);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'resolved');
    assert.ok(res.body.data.prescription, 'Prescription must be populated');
    assert.strictEqual(res.body.data.prescription.diagnosis, 'টমেটোর নাবি ধসা রোগ (Late Blight - Phytophthora infestans)');
    assert.strictEqual(res.body.data.prescription.medicines.length, 2);
    assert.strictEqual(res.body.data.prescription.medicines[0].name, 'রিডোমিল গোল্ড এমজেড ৬৮ ডব্লিউজি');
  });

  it('14. Farmer receives automatic notification for resolved problem in database', async () => {
    const res = await makeRequest('/api/notifications', 'GET', null, farmerToken);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.length > 0);
  });

  // ==========================================================================
  // PHASE 4: SECURITY & RBAC ISOLATION AUDIT
  // ==========================================================================
  it('15. Farmer CANNOT access admin farmers directory (403 Forbidden)', async () => {
    const res = await makeRequest('/api/users/farmers', 'GET', null, farmerToken);
    assert.strictEqual(res.status, 403);
  });

  it('16. Expert CANNOT access admin farmers directory (403 Forbidden)', async () => {
    const res = await makeRequest('/api/users/farmers', 'GET', null, verifiedExpertToken);
    assert.strictEqual(res.status, 403);
  });

  it('17. Farmer CANNOT assign experts to problems (403 Forbidden)', async () => {
    const res = await makeRequest(`/api/problems/${createdProblemId}/assign`, 'PATCH', {
      expertId: 'user-expert-02'
    }, farmerToken);
    assert.strictEqual(res.status, 403);
  });

  it('18. Unauthenticated requests are rejected (401 Unauthorized)', async () => {
    const res = await makeRequest('/api/users/profile', 'PUT', { name: 'Hacker' }, null);
    assert.strictEqual(res.status, 401);
  });
});
