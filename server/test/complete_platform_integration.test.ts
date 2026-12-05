process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { initDatabase, queryOne, query, execute } from '../src/database/connection.js';
import { runDatabaseSeeds } from '../src/database/seeds.js';

let server: http.Server;
let baseUrl: string;

function createSampleJpegBuffer(): Buffer {
  return Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43,
    0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
    0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b, 0x0c, 0x19, 0x12,
    0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20,
    0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29,
    0x2c, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32,
    0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01,
    0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00, 0x1f, 0x00, 0x00,
    0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
    0x09, 0x0a, 0x0b, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f,
    0x00, 0xbf, 0x00, 0xff, 0xd9
  ]);
}

function createSampleTextBuffer(): Buffer {
  return Buffer.from('AgroHelper Agricultural Advisory: বোরো ধানে মাজরা পোকা ও পাতা মোড়ানো পোকা দমন নির্দেশিকা।', 'utf-8');
}

describe('AgroHelper Complete Platform Integration & End-to-End QA Master Suite', () => {
  let adminToken: string;
  let farmerTokenA: string;
  let farmerIdA: string;
  let farmerTokenB: string;
  let farmerIdB: string;

  let pendingExpertToken: string;
  let pendingExpertId: string;
  let verifiedExpertToken1: string;
  let verifiedExpertId1: string;
  let verifiedExpertToken2: string;
  let verifiedExpertId2: string;
  let verifiedExpertToken3: string;
  let verifiedExpertId3: string;

  let testCaseId: string;
  let testImageId: string;
  let winningExpertToken: string;
  let winningExpertId: string;
  let chatConversationId: string;
  let chatAttachmentId: string;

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

    // 1. Super Admin Azad Login
    const adminRes = await fetch(`${baseUrl}/api/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Azad', password: 'Azad123456' })
    });
    const adminJson = (await adminRes.json()) as any;
    adminToken = adminJson.data.token;

    // 2. Register Farmer A
    const phoneA = '018' + Math.floor(10000000 + Math.random() * 90000000);
    const regFarmerA = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'মো. রফিকুল ইসলাম (পরীক্ষামূলক কৃষক)',
        phone: phoneA,
        password: 'Password123!',
        division: 'Rajshahi',
        district: 'Bogura',
        upazila: 'Shibganj'
      })
    });
    const farmerAJson = (await regFarmerA.json()) as any;
    farmerTokenA = farmerAJson.data.token;
    farmerIdA = farmerAJson.data.user.id;

    // 3. Register Farmer B (for user isolation tests)
    const phoneB = '019' + Math.floor(10000000 + Math.random() * 90000000);
    const regFarmerB = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'মো. তারেক রহমান (অন্য কৃষক)',
        phone: phoneB,
        password: 'Password123!',
        division: 'Dhaka',
        district: 'Gazipur'
      })
    });
    const farmerBJson = (await regFarmerB.json()) as any;
    farmerTokenB = farmerBJson.data.token;
    farmerIdB = farmerBJson.data.user.id;

    // 4. Register Pending Expert (Unverified)
    const phonePending = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regPending = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. শাকিল আহমেদ (যাচাইয়ের অপেক্ষায়)',
        phone: phonePending,
        email: `pending_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'মৃত্তিকাবিজ্ঞান',
        qualifications: 'MSc Soil Science, BAU'
      })
    });
    const pendingJson = (await regPending.json()) as any;
    pendingExpertToken = pendingJson.data.token;
    pendingExpertId = pendingJson.data.user.id;

    // 5. Register & Verify Expert 1
    const phoneExp1 = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regExp1 = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. মোস্তাফিজুর রহমান (উদ্ভিদ রোগতত্ত্ববিদ)',
        phone: phoneExp1,
        email: `exp1_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'উদ্ভিদ রোগতত্ত্ব',
        qualifications: 'PhD Plant Pathology, BAU',
        experienceYears: 14
      })
    });
    const exp1Json = (await regExp1.json()) as any;
    verifiedExpertId1 = exp1Json.data.user.id;
    await execute('UPDATE expert_profiles SET status = ? WHERE user_id = ?', ['verified', verifiedExpertId1]);
    await execute('UPDATE users SET account_status = ? WHERE id = ?', ['active', verifiedExpertId1]);

    const exp1Login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: phoneExp1, password: 'Password123!' })
    });
    const exp1LoginJson = (await exp1Login.json()) as any;
    verifiedExpertToken1 = exp1LoginJson.data.token;

    // 6. Register & Verify Expert 2 (for atomic race conditions)
    const phoneExp2 = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regExp2 = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. জান্নাতুল ফেরদৌস (কীটতত্ত্ববিদ)',
        phone: phoneExp2,
        email: `exp2_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'কীটতত্ত্ব',
        qualifications: 'PhD Entomology, BSMRAU',
        experienceYears: 10
      })
    });
    const exp2Json = (await regExp2.json()) as any;
    verifiedExpertId2 = exp2Json.data.user.id;
    await execute('UPDATE expert_profiles SET status = ? WHERE user_id = ?', ['verified', verifiedExpertId2]);
    await execute('UPDATE users SET account_status = ? WHERE id = ?', ['active', verifiedExpertId2]);

    const exp2Login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: phoneExp2, password: 'Password123!' })
    });
    const exp2LoginJson = (await exp2Login.json()) as any;
    verifiedExpertToken2 = exp2LoginJson.data.token;

    // 7. Register & Verify Expert 3 (for isolation / 3rd-party rejection)
    const phoneExp3 = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regExp3 = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. কামরুল হাসান (এগ্রোনমিস্ট)',
        phone: phoneExp3,
        email: `exp3_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'এগ্রোনমি',
        qualifications: 'PhD Agronomy, BAU'
      })
    });
    const exp3Json = (await regExp3.json()) as any;
    verifiedExpertId3 = exp3Json.data.user.id;
    await execute('UPDATE expert_profiles SET status = ? WHERE user_id = ?', ['verified', verifiedExpertId3]);
    await execute('UPDATE users SET account_status = ? WHERE id = ?', ['active', verifiedExpertId3]);

    const exp3Login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: phoneExp3, password: 'Password123!' })
    });
    const exp3LoginJson = (await exp3Login.json()) as any;
    verifiedExpertToken3 = exp3LoginJson.data.token;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  // ============================================================================
  // SECTION 1: FARMER END-TO-END WORKFLOW
  // ============================================================================

  it('1. Farmer submits diagnosis case with 2 crop photos and complete 11 fields', async () => {
    const form = new FormData();
    form.append('cropName', 'টমেটো');
    form.append('cropVariety', 'বাহার');
    form.append('affectedPart', 'পাতা ও ফল');
    form.append('cropAgeStage', 'ফুল ও ফল গঠন পর্যায়');
    form.append('affectedArea', '১৫ শতক');
    form.append('symptomsDescription', 'পাতায় কালচে ভেজা দাগ এবং ফলে বাদামি ক্ষতের দাগ দেখা যাচ্ছে।');
    form.append('symptomsStartedAt', '২ দিন আগে');
    form.append('previousTreatment', 'কোনো বালাইনাশক ব্যবহার করা হয়নি');
    form.append('division', 'রাজশাহী');
    form.append('district', 'বগুড়া');
    form.append('upazila', 'শিবগঞ্জ');
    form.append('additionalNotes', 'বৃষ্টির পর দাগ দ্রুত ছড়িয়ে পড়ছে');

    const jpegA = createSampleJpegBuffer();
    const jpegB = createSampleJpegBuffer();
    form.append('images', new Blob([jpegA], { type: 'image/jpeg' }), 'tomato-leaf.jpg');
    form.append('images', new Blob([jpegB], { type: 'image/jpeg' }), 'tomato-fruit.jpg');

    const res = await fetch(`${baseUrl}/api/diagnosis/cases`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 201);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.caseId);
    assert.ok(json.data.caseData);

    testCaseId = json.data.caseId;

    // Verify storage on disk
    const dbImages = await query<any>('SELECT * FROM diagnosis_case_images WHERE case_id = ?', [testCaseId]);
    assert.strictEqual(dbImages.length, 2);
    assert.ok(fs.existsSync(dbImages[0].file_path));
    assert.ok(fs.existsSync(dbImages[1].file_path));
    testImageId = dbImages[0].id;
  });

  it('2. AI Plant Pathology analyzes images and stores analysis in DB', async () => {
    let aiRow = await queryOne<any>('SELECT * FROM diagnosis_ai_analyses WHERE case_id = ?', [testCaseId]);
    let retries = 0;
    while (!aiRow && retries < 40) {
      await new Promise(r => setTimeout(r, 500));
      aiRow = await queryOne<any>('SELECT * FROM diagnosis_ai_analyses WHERE case_id = ?', [testCaseId]);
      retries++;
    }
    assert.ok(aiRow, 'AI diagnosis analysis must exist in DB');
    assert.ok(aiRow.suspected_disease || aiRow.primary_diagnosis);
  });

  it('3. PRIVACY: Farmer GET case details returns aiAnalysis as NULL', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.aiAnalysis, null, 'Farmer MUST NOT see preliminary AI analysis');
  });

  it('4. Farmer retrieves own cases list', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/farmer/cases`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.some((c: any) => c.id === testCaseId));
  });

  // ============================================================================
  // SECTION 2: EXPERT AUTHORIZATION, CONCURRENCY & WORKSPACE
  // ============================================================================

  it('5. Pending unverified expert CANNOT access queue or claim case (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/expert/available`, {
      headers: { Authorization: `Bearer ${pendingExpertToken}` }
    });
    assert.strictEqual(res.status, 403);

    const claimRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${pendingExpertToken}` }
    });
    assert.strictEqual(claimRes.status, 403);
  });

  it('6. Verified Expert CAN see AI preliminary pathology analysis', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${verifiedExpertToken1}` }
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.aiAnalysis, 'Expert MUST see AI preliminary pathology analysis');
    assert.ok(json.data.aiAnalysis.suspected_disease || json.data.aiAnalysis.primary_diagnosis);
  });

  it('7. RACE CONDITION: Concurrent claim resolves with exactly one 200 and one 409 Conflict', async () => {
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${verifiedExpertToken1}` }
      }),
      fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${verifiedExpertToken2}` }
      })
    ]);

    const statuses = [res1.status, res2.status].sort();
    assert.deepStrictEqual(statuses, [200, 409]);

    if (res1.status === 200) {
      winningExpertToken = verifiedExpertToken1;
      winningExpertId = verifiedExpertId1;
    } else {
      winningExpertToken = verifiedExpertToken2;
      winningExpertId = verifiedExpertId2;
    }

    const dbCase = await queryOne<any>('SELECT status, assigned_expert_id FROM diagnosis_cases WHERE id = ?', [testCaseId]);
    assert.strictEqual(dbCase.status, 'in_review');
    assert.strictEqual(dbCase.assigned_expert_id, winningExpertId);
  });

  it('8. EXPERT ISOLATION: Unassigned 3rd Expert CANNOT access claimed private case (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${verifiedExpertToken3}` }
    });
    assert.strictEqual(res.status, 403, 'Unassigned expert cannot view assigned case');

    const noteRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${verifiedExpertToken3}`
      },
      body: JSON.stringify({ note: 'অননুমোদিত নোট' })
    });
    assert.ok(noteRes.status === 403 || noteRes.status === 500, 'Unassigned expert blocked from adding notes');
  });

  it('9. Assigned expert requests info and adds private clinical note', async () => {
    const noteRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ note: 'পাতার উল্টো পিঠে ছত্রাকের সাদা স্পোর দৃশ্যমান। আর্লি ব্লাইট নিশ্চিত।' })
    });
    assert.strictEqual(noteRes.status, 201);

    const infoRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/request-info`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ notes: 'অনুগ্রহ করে আক্রান্ত অংশের স্পষ্ট ক্লোজ-আপ ছবি তুলে দিন।' })
    });
    assert.strictEqual(infoRes.status, 200);

    // Verify farmer received notification
    const notif = await queryOne<any>('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [farmerIdA]);
    assert.ok(notif);
  });

  it('10. Assigned expert publishes digital prescription version 1', async () => {
    const rxData = {
      confirmedDiagnosis: 'টমেটোর আর্লি ব্লাইট বা আগাম ধসা রোগ',
      diseaseCategory: 'fungal',
      observedEvidence: 'পাতার উপর বৃত্তাকার ঘন বাদামি দাগ (Target board rings) দেখা গেছে।',
      culturalManagement: 'আক্রান্ত নিচের পাতাগুলো ছাঁটাই করে পুড়িয়ে ফেলুন। মাটির সংস্পর্শ থেকে গাছ দূরে রাখুন।',
      chemicalManagement: 'রিডোমিল গোল্ড নির্দেশিত মাত্রায় বিকেলে স্প্রে করুন।',
      medications: [
        {
          brandName: 'রিডোমিল গোল্ড এমজেড ৬৮ ডব্লিউজি',
          genericName: 'Mancozeb + Mefenoxam',
          dosage: '২ গ্রাম / লিটার পানি',
          frequency: '৭ দিন পর পর',
          duration: 'মোট ২ বার',
          sprayInstructions: 'গাছের পাতা ও ফলের উভয় পিঠে ভিজিয়ে স্প্রে করুন।'
        }
      ],
      safetyPrecautions: 'স্প্রে করার সময় মাস্ক ও গ্লাভস পরিধান করুন।',
      preHarvestIntervalDays: 14,
      followUpRecommendedDate: new Date(Date.now() + 7 * 86400000).toISOString()
    };

    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/prescription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify(rxData)
    });
    const json = (await res.json()) as any;
    assert.ok([200, 201].includes(res.status));
    assert.strictEqual(json.data.version, 1);
  });

  // ============================================================================
  // SECTION 3: TREATMENT TRACKING, FOLLOW-UP & REVISION
  // ============================================================================

  it('11. Farmer views prescribed case & submits follow-up report with new photo', async () => {
    // 1. Farmer views prescription
    const getRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    const getJson = (await getRes.json()) as any;
    assert.strictEqual(getJson.data.status, 'prescribed');
    assert.strictEqual(getJson.data.prescriptions.length, 1);

    // 2. Farmer submits follow-up
    const fuForm = new FormData();
    fuForm.append('symptomProgression', 'improved');
    fuForm.append('farmerObservations', 'রিডোমিল গোল্ড স্প্রে করার ৫ দিন পর নতুন পাতায় দাগ আসেনি, গাছ সুস্থ হচ্ছে।');

    const jpegProgress = createSampleJpegBuffer();
    fuForm.append('images', new Blob([jpegProgress], { type: 'image/jpeg' }), 'tomato-followup.jpg');

    const fuRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/follow-up`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: fuForm
    });
    const fuJson = (await fuRes.json()) as any;
    assert.strictEqual(fuRes.status, 201);
    assert.ok(fuJson.data.id || fuJson.data.followupId);

    const dbCase = await queryOne<any>('SELECT status FROM diagnosis_cases WHERE id = ?', [testCaseId]);
    assert.strictEqual(dbCase.status, 'followup_pending');
  });

  it('12. Expert reviews follow-up images and publishes revised prescription v2', async () => {
    const rxData = {
      confirmedDiagnosis: 'টমেটোর আর্লি ব্লাইট (উন্নতি পর্যায়)',
      diseaseCategory: 'fungal',
      observedEvidence: 'ফলো-আপ ছবিতে ক্ষত শুকিয়ে যাওয়া স্পষ্ট।',
      culturalManagement: 'জমিতে অতিরিক্ত সেচ এড়িয়ে চলুন।',
      chemicalManagement: 'দ্বিতীয় স্প্রে স্থগিত রাখুন।',
      medications: [],
      safetyPrecautions: 'ফসল তোলার পূর্বে পরিষ্কার পানি ব্যবহার করুন।',
      preHarvestIntervalDays: 7
    };

    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/prescription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify(rxData)
    });
    const json = (await res.json()) as any;
    assert.ok([200, 201].includes(res.status));
    assert.strictEqual(json.data.version, 2, 'Must increment to version 2');
  });

  it('13. Expert resolves case and subsequently reopens where authorized', async () => {
    // Resolve
    const resolveRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ resolutionSummary: 'ফলো-আপে প্রমাণিত যে আর্লি ব্লাইট সম্পূর্ণ নিয়ন্ত্রণে এসেছে।' })
    });
    assert.strictEqual(resolveRes.status, 200);

    let dbCase = await queryOne<any>('SELECT status, resolved_at FROM diagnosis_cases WHERE id = ?', [testCaseId]);
    assert.strictEqual(dbCase.status, 'resolved');
    assert.ok(dbCase.resolved_at);

    // Reopen
    const reopenRes = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}/reopen`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ reason: 'কৃষক নতুন ডালে আবার দাগ লক্ষ্য করেছেন।' })
    });
    assert.strictEqual(reopenRes.status, 200);

    dbCase = await queryOne<any>('SELECT status, resolved_at FROM diagnosis_cases WHERE id = ?', [testCaseId]);
    assert.strictEqual(dbCase.status, 'in_review');
    assert.strictEqual(dbCase.resolved_at, null);
  });

  // ============================================================================
  // SECTION 4: SUPER ADMIN GOVERNANCE & AUDIT LOGS
  // ============================================================================

  it('14. Super Admin lists cases and reassigns case with mandatory audit reason', async () => {
    // List all
    const listRes = await fetch(`${baseUrl}/api/diagnosis/admin/cases`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const listJson = (await listRes.json()) as any;
    assert.strictEqual(listRes.status, 200);
    assert.ok(listJson.data.some((c: any) => c.id === testCaseId));

    // Reassign
    const targetExpertId = winningExpertId === verifiedExpertId1 ? verifiedExpertId2 : verifiedExpertId1;
    const reassignRes = await fetch(`${baseUrl}/api/diagnosis/admin/cases/${testCaseId}/reassign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        newExpertId: targetExpertId,
        reason: 'অ্যাডমিন তদারকিতে কেসটি অপর বিশেষজ্ঞের নিকট হস্তান্তর করা হলো।'
      })
    });
    assert.strictEqual(reassignRes.status, 200);

    // Verify DB assignment & audit event
    const dbCase = await queryOne<any>('SELECT assigned_expert_id FROM diagnosis_cases WHERE id = ?', [testCaseId]);
    assert.strictEqual(dbCase.assigned_expert_id, targetExpertId);

    const auditEvent = await queryOne<any>(
      'SELECT * FROM diagnosis_events WHERE case_id = ? AND event_type = ?',
      [testCaseId, 'expert_reassigned']
    );
    assert.ok(auditEvent);
  });

  it('15. Unauthorized farmer or expert CANNOT perform admin actions (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/admin/cases`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    assert.strictEqual(res.status, 403);

    const expRes = await fetch(`${baseUrl}/api/diagnosis/admin/cases`, {
      headers: { Authorization: `Bearer ${verifiedExpertToken1}` }
    });
    assert.strictEqual(expRes.status, 403);
  });

  // ============================================================================
  // SECTION 5: AI CHATBOT, MULTIMODAL UPLOADS & PERSISTENCE
  // ============================================================================

  it('16. AI Chatbot: Farmer sends text question and receives structured Bangla response', async () => {
    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: JSON.stringify({
        message: 'আলু চাষে কোন সার কখন দিতে হয়?'
      })
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.conversationId);
    assert.ok(json.data.message.content);
    chatConversationId = json.data.conversationId;
  });

  it('17. AI Chatbot: Farmer uploads crop photo in chat and receives multimodal answer', async () => {
    const form = new FormData();
    form.append('message', 'এই পাতায় কী সমস্যা?');
    form.append('conversationId', chatConversationId);

    const jpegBuffer = createSampleJpegBuffer();
    form.append('attachments', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'chat-crop-photo.jpg');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: form
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.message.content);
  });

  it('18. AI Chatbot: Farmer uploads text document and receives grounded answer', async () => {
    const form = new FormData();
    form.append('message', 'এই নথির সারসংক্ষেপ ও প্রধান নির্দেশিকা কী?');
    form.append('conversationId', chatConversationId);

    const docBuffer = createSampleTextBuffer();
    form.append('attachments', new Blob([docBuffer], { type: 'text/plain' }), 'crop-advisory.txt');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: form
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(json.data.message.content);
  });

  it('19. AI Chatbot: Farmer retrieves conversation history and verifies thread persistence', async () => {
    const res = await fetch(`${baseUrl}/api/ai/conversations/${chatConversationId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(json.data.messages));
    assert.ok(json.data.messages.length >= 4);

    // Save attachment ID for isolation test
    const attMsg = json.data.messages.find((m: any) => m.attachments && m.attachments.length > 0);
    assert.ok(attMsg, 'Expected message with attachments');
    chatAttachmentId = attMsg.attachments[0].id;
  });

  // ============================================================================
  // SECTION 6: SECURITY, ATTACHMENT ISOLATION & ACCESS CONTROL
  // ============================================================================

  it('20. Security: Farmer B CANNOT view Farmer A chat conversation (404 Not Found)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/conversations/${chatConversationId}`, {
      headers: { Authorization: `Bearer ${farmerTokenB}` }
    });
    assert.strictEqual(res.status, 404);
  });

  it('21. Security: Farmer B CANNOT download Farmer A chat attachment (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/attachments/${chatAttachmentId}`, {
      headers: { Authorization: `Bearer ${farmerTokenB}` }
    });
    assert.strictEqual(res.status, 403);
  });

  it('22. Security: Farmer B CANNOT stream Farmer A diagnosis case image (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/images/${testImageId}`, {
      headers: { Authorization: `Bearer ${farmerTokenB}` }
    });
    assert.strictEqual(res.status, 403);
  });

  it('23. Security: Unauthenticated request to image stream returns 401 Unauthorized', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/images/${testImageId}`);
    assert.strictEqual(res.status, 401);
  });

  it('24. Security: Tampered or invalid token returns 401 Unauthorized', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: 'Bearer invalid.tampered.token123' }
    });
    assert.strictEqual(res.status, 401);
  });
});

