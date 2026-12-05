process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it } from 'node:test';
import assert from 'node:assert';

const baseUrl = 'http://127.0.0.1:5000';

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

describe('Farmer Diagnosis Tracking Page End-to-End Verification Suite', () => {
  let farmerTokenA: string;
  let farmerTokenB: string;
  let testCaseId: string;
  let testCaseNumber: string;
  let imageId: string;

  it('1. Authenticates Farmer A and Farmer B', async () => {
    // Register Farmer A
    const phoneA = '018' + Math.floor(10000000 + Math.random() * 90000000);
    const regResA = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'তারেক কৃষক (ট্র্যাকিং টেস্ট)',
        phone: phoneA,
        password: 'Password123!',
        division: 'Rajshahi',
        district: 'Bogura'
      })
    });
    const regJsonA = (await regResA.json()) as any;
    assert.strictEqual(regResA.status, 201);
    farmerTokenA = regJsonA.data.token;

    // Register Farmer B
    const phoneB = '018' + Math.floor(10000000 + Math.random() * 90000000);
    const regResB = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'অন্য কৃষক (আইসোলেশন টেস্ট)',
        phone: phoneB,
        password: 'Password123!',
        division: 'Dhaka',
        district: 'Gazipur'
      })
    });
    const regJsonB = (await regResB.json()) as any;
    assert.strictEqual(regResB.status, 201);
    farmerTokenB = regJsonB.data.token;
  });

  it('2. Farmer submits diagnosis case and receives valid caseId and caseNumber', async () => {
    const form = new FormData();
    form.append('cropName', 'ধান (Rice)');
    form.append('cropVariety', 'ব্রি ধান-২৮');
    form.append('affectedPart', 'পাতা (Leaves)');
    form.append('cropAgeStage', 'অঙ্গজ বৃদ্ধি পর্যায়');
    form.append('affectedArea', '১ বিঘা (৪০% আক্রান্ত)');
    form.append('symptomsDescription', 'পাতার উপর বাদামি দাগ ও অগ্রভাগ পুড়ে যাওয়ার লক্ষণ দেখা যাচ্ছে।');
    form.append('symptomsStartedAt', '২০২৬-১১-২০');
    form.append('previousTreatment', 'কোনো ঔষধ স্প্রে করা হয়নি');
    form.append('division', 'Rajshahi');
    form.append('district', 'Bogura');
    form.append('upazila', 'Shibganj');

    const jpegBuffer = createSampleJpegBuffer();
    form.append('images', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'leaf_lesion.jpg');

    const res = await fetch(`${baseUrl}/api/diagnosis/cases`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerTokenA}` },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 201);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.caseId);
    testCaseId = json.data.caseId;
    testCaseNumber = json.data.caseNumber;
    assert.ok(testCaseId.length > 10);
  });

  it('3. Simulates Tracking Page Load: GET case details returns complete tracking data', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);

    const caseData = json.data;
    assert.strictEqual(caseData.id, testCaseId);
    assert.ok(caseData.case_number);
    assert.strictEqual(caseData.crop_name, 'ধান (Rice)');
    assert.strictEqual(caseData.affected_part, 'পাতা (Leaves)');
    assert.ok(caseData.status);
    assert.ok(caseData.ai_status);
    assert.ok(caseData.created_at);

    // CRITICAL PRIVACY RULE: Farmer must NEVER see aiAnalysis
    assert.strictEqual(caseData.aiAnalysis, null, 'Farmer must receive aiAnalysis as null');

    // Images payload verification
    assert.ok(Array.isArray(caseData.images));
    assert.ok(caseData.images.length >= 1);
    const img = caseData.images[0];
    assert.ok(img.id);
    assert.ok(img.url);
    assert.ok(img.image_url, 'image_url must be defined to prevent split() crashes');
    imageId = img.id;

    // Timeline Events verification
    assert.ok(Array.isArray(caseData.events));
    assert.ok(caseData.events.length >= 1);
    assert.ok(caseData.events[0].title);
    assert.ok(caseData.events[0].created_at);
  });

  it('4. Simulates Page Refresh / Re-Opening: Case data loads identically and reliably', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenA}` }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.data.id, testCaseId);
    assert.strictEqual(json.data.case_number, testCaseNumber);
  });

  it('5. Verifies Image Streaming with Token for the Tracking Page', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/images/${imageId}?token=${farmerTokenA}`);
    assert.strictEqual(res.status, 200);
    assert.ok(res.headers.get('content-type')?.includes('image'));
  });

  it('6. Privacy & Isolation: Farmer B CANNOT access Farmer A tracking data (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`, {
      headers: { Authorization: `Bearer ${farmerTokenB}` }
    });
    assert.strictEqual(res.status, 403);
  });

  it('7. Unauthenticated User CANNOT access tracking data (401 Unauthorized)', async () => {
    const res = await fetch(`${baseUrl}/api/diagnosis/cases/${testCaseId}`);
    assert.strictEqual(res.status, 401);
  });
});
