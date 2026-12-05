process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { initDatabase, queryOne, execute } from '../src/database/connection.js';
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

describe('AgroHelper AI Image Disease Detection & Expert Consultation System', () => {
  let adminToken: string;
  let farmerTokenA: string;
  let farmerTokenB: string;
  let expertToken1: string;
  let expertId1: string;
  let expertToken2: string;
  let expertId2: string;

  let createdCaseId: string;
  let createdCaseNumber: string;
  let createdImageId: string;
  let winningExpertToken: string;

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

    // 1. Login Admin Azad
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
        name: 'মো. রফিক কৃষক',
        phone: phoneA,
        password: 'Password123!',
        division: 'Rajshahi',
        district: 'Bogura'
      })
    });
    const farmerAJson = (await regFarmerA.json()) as any;
    farmerTokenA = farmerAJson.data.token;

    // 3. Register Farmer B (Unrelated farmer for privacy/security check)
    const phoneB = '019' + Math.floor(10000000 + Math.random() * 90000000);
    const regFarmerB = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'মো. রোকন কৃষক',
        phone: phoneB,
        password: 'Password123!',
        division: 'Dhaka',
        district: 'Gazipur'
      })
    });
    const farmerBJson = (await regFarmerB.json()) as any;
    farmerTokenB = farmerBJson.data.token;

    // 4. Register and Verify Expert 1
    const phoneExp1 = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regExp1 = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. তৌফিকুল বারী (প্রধান গবেষক, বিআরআরআই)',
        phone: phoneExp1,
        email: `expert1_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'উদ্ভিদ রোগতত্ত্ব',
        qualifications: 'PhD Agronomy, BAU',
        experienceYears: 15
      })
    });
    const exp1RegJson = (await regExp1.json()) as any;
    expertId1 = exp1RegJson.data.user.id;

    // Verify Expert 1
    await execute('UPDATE expert_profiles SET status = ? WHERE user_id = ?', ['verified', expertId1]);
    await execute('UPDATE users SET account_status = ? WHERE id = ?', ['active', expertId1]);

    const expRes1 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: phoneExp1, password: 'Password123!' })
    });
    const expJson1 = (await expRes1.json()) as any;
    expertToken1 = expJson1.data.token;

    // 5. Register and Verify Expert 2 for atomic concurrency tests
    const phoneExp2 = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regExp2 = await fetch(`${baseUrl}/api/auth/register/expert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'ড. নাজমুল ইসলাম (উদ্ভিদ রোগতত্ত্ববিদ)',
        phone: phoneExp2,
        email: `expert2_${Date.now()}@agrohelper.com`,
        password: 'Password123!',
        specialization: 'উদ্ভিদ রোগতত্ত্ব',
        qualifications: 'PhD Plant Pathology, BAU',
        experienceYears: 12
      })
    });
    const exp2RegJson = (await regExp2.json()) as any;
    expertId2 = exp2RegJson.data.user.id;

    // Admin verifies Expert 2
    await execute('UPDATE expert_profiles SET status = ? WHERE user_id = ?', ['verified', expertId2]);
    await execute('UPDATE users SET account_status = ? WHERE id = ?', ['active', expertId2]);

    // Login Expert 2 to get verified JWT
    const expRes2 = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: phoneExp2, password: 'Password123!' })
    });
    const expJson2 = (await expRes2.json()) as any;
    expertToken2 = expJson2.data.token;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  // ============================================================================
  // Test 1: Farmer Submits Case with Image
  // ============================================================================
  it('1. Farmer submits diagnosis case with symptoms and photo', async () => {
    const form = new FormData();
    form.append('cropName', 'ধান');
    form.append('cropVariety', 'ব্রি ধান-২৮');
    form.append('affectedPart', 'পাতা');
    form.append('cropAgeStage', 'অঙ্গজ বৃদ্ধি পর্যায়');
    form.append('affectedArea', '১০ শতক');
    form.append('symptomsDescription', 'পাতায় চোখের মতো বাদামি দাগ দেখা যাচ্ছে এবং পাতার অগ্রভাগ শুকিয়ে যাচ্ছে।');
    form.append('symptomsStartedAt', '৩ দিন আগে');
    form.append('previousTreatment', 'কোনো ঔষধ স্প্রে করা হয়নি');
    form.append('division', 'রাজশাহী');
    form.append('district', 'বগুড়া');
    form.append('upazila', 'শিবগঞ্জ');

    const jpegBuffer = createSampleJpegBuffer();
    const blob = new Blob([jpegBuffer], { type: 'image/jpeg' });
    form.append('images', blob, 'rice-blast-leaf.jpg');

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

    createdCaseId = json.data.caseId;
    createdCaseNumber = json.data.caseData.id;

    // Verify database row
    const dbCase = await queryOne<any>('SELECT * FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.ok(dbCase);
    assert.strictEqual(dbCase.crop_name, 'ধান');
    assert.ok(['pending_ai', 'pending_expert'].includes(dbCase.status));

    // Verify image row
    const dbImg = await queryOne<any>('SELECT * FROM diagnosis_case_images WHERE case_id = ?', [createdCaseId]);
    assert.ok(dbImg);
    assert.strictEqual(dbImg.original_filename, 'rice-blast-leaf.jpg');
    createdImageId = dbImg.id;

    // Verify event row
    const dbEvent = await queryOne<any>('SELECT * FROM diagnosis_events WHERE case_id = ? AND event_type = ?', [
      createdCaseId,
      'submitted'
    ]);
    assert.ok(dbEvent);
  });

  // ============================================================================
  // Test 2: AI Preliminary Analysis Recorded
  // ============================================================================
  it('2. AI preliminary pathology analysis is generated and stored in database', async () => {
    // Wait briefly if async AI is finishing
    let aiRecord = await queryOne<any>('SELECT * FROM diagnosis_ai_analyses WHERE case_id = ?', [createdCaseId]);
    let retries = 0;
    while (!aiRecord && retries < 15) {
      await new Promise(r => setTimeout(r, 400));
      aiRecord = await queryOne<any>('SELECT * FROM diagnosis_ai_analyses WHERE case_id = ?', [createdCaseId]);
      retries++;
    }

    assert.ok(aiRecord, 'AI analysis record must exist in diagnosis_ai_analyses');
    assert.ok(aiRecord.suspected_disease || aiRecord.primary_diagnosis, 'AI must provide primary diagnosis');
    assert.ok(aiRecord.confidence_score, 'AI must provide confidence score');
    assert.ok(aiRecord.disease_category || aiRecord.causative_agent_type);
  });

  // ============================================================================
  // Test 3: STRICT PRIVACY RULE ENFORCEMENT
  // Farmer MUST NEVER see raw AI analysis; Expert DOES see it
  // ============================================================================
  it('3. Critical Privacy Rule: Farmer GET case details returns aiAnalysis as null', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.strictEqual(json.data.aiAnalysis, null, 'Farmer MUST NOT receive preliminary AI diagnosis');
    assert.ok(json.data.ai_status, 'Farmer may only see the AI progress status indicator');
  });

  it('4. Verified Expert GET case details receives full AI preliminary diagnosis', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}`, {
      headers: { Authorization: `Bearer ${expertToken1}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.aiAnalysis, 'Expert MUST receive AI preliminary analysis');
    assert.ok(json.data.aiAnalysis.primary_diagnosis);
    assert.ok(json.data.aiAnalysis.confidence_score);
  });

  // ============================================================================
  // Test 5: Expert Available Queue
  // ============================================================================
  it('5. Case appears in expert available queue', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/expert/available`, {
      headers: { Authorization: `Bearer ${expertToken1}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    const found = json.data.find((c: any) => c.id === createdCaseId);
    assert.ok(found, 'Created case must be listed in available queue');
  });

  // ============================================================================
  // Test 6: ATOMIC CONCURRENCY CLAIM (Race Condition Prevention)
  // Two experts accept the case at the exact same moment. Exactly ONE wins.
  // The loser receives HTTP 409 Conflict.
  // ============================================================================
  it('6. Atomic First-Expert-Accepts: Concurrent claim resolves with one 200 and one 409 Conflict', async () => {
    const [res1, res2] = await Promise.all([
      fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${expertToken1}` }
      }),
      fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${expertToken2}` }
      })
    ]);

    const statuses = [res1.status, res2.status].sort();
    assert.deepStrictEqual(statuses, [200, 409], 'Atomic update must return 200 to first claimer and 409 Conflict to second');

    if (res1.status === 200) {
      winningExpertToken = expertToken1;
    } else {
      winningExpertToken = expertToken2;
    }

    // Verify DB case state
    const dbCase = await queryOne<any>('SELECT * FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.strictEqual(dbCase.status, 'in_review');
    assert.ok(dbCase.assigned_expert_id);
    assert.ok(dbCase.accepted_at);
  });

  // ============================================================================
  // Test 7: Expert Clinical Notes & Request Info
  // ============================================================================
  it('7. Assigned expert adds internal clinical note and requests more info', async () => {
    // Add Note
    const noteRes = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ note: 'পাতার দাগ পর্যবেক্ষণ করা হয়েছে। ব্লাস্টের তীব্রতা মাঝারি।' })
    });
    const noteJson = (await noteRes.json()) as any;
    assert.strictEqual(noteRes.status, 201);
    assert.strictEqual(noteJson.success, true);

    // Request More Info
    const infoRes = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/request-info`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify({ notes: 'অনুগ্রহ করে পাতার উল্টো পিঠের ছবি তুলে পাঠান।' })
    });
    const infoJson = (await infoRes.json()) as any;
    assert.strictEqual(infoRes.status, 200);
    assert.strictEqual(infoJson.success, true);

    // Verify notification was dispatched to farmer
    const notif = await queryOne<any>(
      'SELECT * FROM notifications WHERE title LIKE ? ORDER BY created_at DESC LIMIT 1',
      ['%অতিরিক্ত তথ্য%']
    );
    assert.ok(notif, 'Farmer must receive notification for more info request');
  });

  // ============================================================================
  // Test 8: Expert Publishes Digital Prescription (Version 1)
  // ============================================================================
  it('8. Assigned expert publishes digital prescription v1', async () => {
    const rxBody = {
      confirmedDiagnosis: 'ধানের ব্লাস্ট রোগ (Leaf Blast)',
      diseaseCategory: 'fungal',
      observedEvidence: 'পাতায় চোখের ন্যায় দাগ এবং কেন্দ্রভাগ ছাই বর্ণের।',
      culturalManagement: 'জমিতে ইউরিয়া সার উপরিপ্রয়োগ বন্ধ রাখুন এবং ৫-৭ দিন পানি ধরে রাখুন।',
      chemicalManagement: 'ন্যাটোভো বা ট্রুপার নির্দেশিত মাত্রায় বিকেলে স্প্রে করুন।',
      medications: [
        {
          brandName: 'ন্যাটোভো ৭৫ ডব্লিউজি',
          genericName: 'Tebuconazole + Trifloxystrobin',
          dosage: '০.৬ গ্রাম / লিটার পানি',
          frequency: '৭ দিন পর পর',
          duration: 'মোট ২ বার',
          sprayInstructions: 'বিকেলে সম্পূর্ণ গাছ ভিজিয়ে স্প্রে করতে হবে।'
        }
      ],
      safetyPrecautions: 'মাস্ক ও গ্লাভস পরে স্প্রে করুন। বাতাসের বিপরীতে স্প্রে করবেন না।',
      preHarvestIntervalDays: 14,
      followUpRecommendedDate: new Date(Date.now() + 7 * 86400000).toISOString()
    };

    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/prescription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify(rxBody)
    });

    const json = (await res.json()) as any;
    assert.ok([200, 201].includes(res.status));
    assert.strictEqual(json.success, true);
    assert.strictEqual(json.data.version, 1);

    // Verify DB case status updated to 'prescribed'
    const dbCase = await queryOne<any>('SELECT status FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.strictEqual(dbCase.status, 'prescribed');
  });

  // ============================================================================
  // Test 9: Farmer Views Tracking & Prescription
  // ============================================================================
  it('9. Farmer views prescribed case with version 1 prescription', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.status, 'prescribed');
    assert.ok(Array.isArray(json.data.prescriptions));
    assert.strictEqual(json.data.prescriptions.length, 1);
    assert.strictEqual(json.data.prescriptions[0].version, 1);
    assert.strictEqual(json.data.prescriptions[0].confirmed_diagnosis, 'ধানের ব্লাস্ট রোগ (Leaf Blast)');
  });

  // ============================================================================
  // Test 10: Farmer Submits Follow-Up with Progress & Image
  // ============================================================================
  it('10. Farmer submits follow-up progress and new photos', async () => {
    const form = new FormData();
    form.append('symptomProgression', 'improved');
    form.append('farmerObservations', 'ন্যাটোভো স্প্রে করার পর নতুন পাতার দাগ ছড়ায়নি, ফসল অনেকটাই সুস্থ।');

    const jpegBuffer = createSampleJpegBuffer();
    const blob = new Blob([jpegBuffer], { type: 'image/jpeg' });
    form.append('images', blob, 'followup-rice-recovery.jpg');

    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/follow-up`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 201);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.followupId || json.data.id);

    // Verify DB status changed to followup_pending
    const dbCase = await queryOne<any>('SELECT status FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.strictEqual(dbCase.status, 'followup_pending');
  });

  // ============================================================================
  // Test 11: Expert Publishes Prescription Revision (Version 2)
  // ============================================================================
  it('11. Expert issues revised prescription version 2 upon follow-up review', async () => {
    const rxBody = {
      confirmedDiagnosis: 'ধানের ব্লাস্ট রোগ (পুনরুদ্ধার পর্যায়)',
      diseaseCategory: 'fungal',
      observedEvidence: 'ফলো-আপ ছবিতে দেখা যাচ্ছে ক্ষত শুকিয়ে গেছে।',
      culturalManagement: 'জমিতে হালকা পানি ধরে রাখুন এবং সুষম পটাশ সার ব্যবহার করুন।',
      chemicalManagement: 'দ্বিতীয় স্প্রের প্রয়োজন নেই।',
      medications: [],
      safetyPrecautions: 'ফসল কাটার পূর্ব পর্যন্ত পরিষ্কার পরিচ্ছন্ন রাখুন।',
      preHarvestIntervalDays: 7
    };

    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/prescription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${winningExpertToken}`
      },
      body: JSON.stringify(rxBody)
    });

    const json = (await res.json()) as any;
    assert.ok([200, 201].includes(res.status));
    assert.strictEqual(json.data.version, 2, 'Revised prescription must increment version to 2');

    // Verify both versions exist in database
    const allRx = await queryOne<any>(
      'SELECT COUNT(*) as cnt FROM diagnosis_prescriptions WHERE case_id = ?',
      [createdCaseId]
    );
    assert.strictEqual(Number(allRx.cnt), 2, 'Prescription history must retain all versions');
  });

  // ============================================================================
  // Test 12: Super Admin Governance & Reassignment
  // ============================================================================
  it('12. Super Admin views all cases and reassigns case with mandatory audit reason', async () => {
    // Admin lists cases
    const listRes = await fetch(`${baseUrl}/api/diagnosis/admin/cases`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const listJson = (await listRes.json()) as any;
    assert.strictEqual(listRes.status, 200);
    assert.ok(Array.isArray(listJson.data));
    assert.ok(listJson.data.some((c: any) => c.id === createdCaseId));

    // Admin reassigns case to Expert 2 (or Expert 1)
    const targetExpertId = winningExpertToken === expertToken1 ? expertId2 : expertId1;
    const reassignRes = await fetch(`${baseUrl}/api/diagnosis/admin/cases/${createdCaseId}/reassign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        newExpertId: targetExpertId,
        reason: 'সুপার অ্যাডমিন তত্ত্বাবধানে কেসটি বিশেষজ্ঞ নাজমুল ইসলামের নিকট হস্তান্তর করা হলো।'
      })
    });
    const reassignJson = (await reassignRes.json()) as any;
    assert.strictEqual(reassignRes.status, 200);
    assert.strictEqual(reassignJson.success, true);

    // Verify DB reassignment and audit event
    const dbCase = await queryOne<any>('SELECT assigned_expert_id FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.strictEqual(dbCase.assigned_expert_id, targetExpertId);

    const reassignEvent = await queryOne<any>(
      'SELECT * FROM diagnosis_events WHERE case_id = ? AND event_type = ?',
      [createdCaseId, 'expert_reassigned']
    );
    assert.ok(reassignEvent, 'Reassignment event must be recorded in timeline');
  });

  // ============================================================================
  // Test 13: Image Streaming Security & Access Control
  // ============================================================================
  it('13. Secure Image Streaming: Authorized user gets 200, unauthorized user gets 403', async () => {
    // Authorized: Farmer A who uploaded the case
    const authRes = await fetch(`${baseUrl}/api/diagnosis/images/${createdImageId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });
    assert.strictEqual(authRes.status, 200);
    assert.strictEqual(authRes.headers.get('content-type'), 'image/jpeg');

    // Query token streaming also works
    const tokenQueryRes = await fetch(`${baseUrl}/api/diagnosis/images/${createdImageId}?token=${farmerTokenA}`);
    assert.strictEqual(tokenQueryRes.status, 200);

    // Unauthorized: Farmer B who has no relation to this case
    const unauthRes = await fetch(`${baseUrl}/api/diagnosis/images/${createdImageId}`, {
      headers: { Authorization: `Bearer ${farmerTokenB}` }
    });
    assert.strictEqual(unauthRes.status, 403, 'Unrelated user must be rejected with 403');

    // Unauthenticated
    const noAuthRes = await fetch(`${baseUrl}/api/diagnosis/images/${createdImageId}`);
    assert.strictEqual(noAuthRes.status, 401, 'No token must be rejected with 401');
  });

  // ============================================================================
  // Test 14: Case Resolution
  // ============================================================================
  it('14. Resolving case marks status as resolved with summary', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${createdCaseId}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        resolutionSummary: 'ফলো-আপে প্রমাণিত যে ফসল রোগমুক্ত হয়েছে। কেস সমাপ্ত ঘোষণা করা হলো।'
      })
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);

    const dbCase = await queryOne<any>('SELECT status, resolved_at FROM diagnosis_cases WHERE id = ?', [createdCaseId]);
    assert.strictEqual(dbCase.status, 'resolved');
    assert.ok(dbCase.resolved_at);
  });
});
