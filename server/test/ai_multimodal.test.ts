process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it, before } from 'node:test';
import assert from 'node:assert';

const baseUrl = 'http://127.0.0.1:5000';

// Helper to create a dummy valid JPEG binary buffer
function createSampleJpegBuffer(): Buffer {
  // Minimal valid 1x1 JPEG bytes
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

// Helper to create a dummy valid text / pdf buffer
function createSampleTextBuffer(): Buffer {
  return Buffer.from('AgroHelper Crop Advisory Document: ধান চাষে ইউরিয়া ও পটাশ সারের প্রয়োগ মাত্রা।', 'utf-8');
}

describe('AgroHelper AI Multimodal & Attachment Test Suite', () => {
  let farmerTokenA: string;
  let farmerTokenB: string;
  let testConversationId: string;
  let uploadedAttachmentId: string;

  before(async () => {
    // Register Farmer A
    const phoneA = '018' + Math.floor(10000000 + Math.random() * 90000000);
    const regResA = await fetch(`${baseUrl}/api/auth/register/farmer`, {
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
    const dataA = (await regResA.json()) as any;
    farmerTokenA = dataA.data.token;

    // Register Farmer B
    const phoneB = '018' + Math.floor(10000000 + Math.random() * 90000000);
    const regResB = await fetch(`${baseUrl}/api/auth/register/farmer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'মো. শফিক কৃষক',
        phone: phoneB,
        password: 'Password123!',
        division: 'Rangpur',
        district: 'Dinajpur'
      })
    });
    const dataB = (await regResB.json()) as any;
    farmerTokenB = dataB.data.token;
  });

  it('1. Sends text-only agricultural question and receives structured response', async () => {
    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: JSON.stringify({
        message: 'আলুর লেট ব্লাইট রোগের প্রতিকার কী?'
      })
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.conversationId);
    testConversationId = json.data.conversationId;
    assert.ok(json.data.message.content);
    assert.strictEqual(typeof json.data.message.content, 'string');
  });

  it('2. Uploads crop photo and receives multimodal Gemini response', async () => {
    const form = new FormData();
    form.append('message', 'এই ধানের পাতায় কী রোগ দেখা যাচ্ছে?');
    form.append('conversationId', testConversationId);

    const jpegBuffer = createSampleJpegBuffer();
    const blob = new Blob([jpegBuffer], { type: 'image/jpeg' });
    form.append('attachments', blob, 'paddy-leaf.jpg');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.strictEqual(json.data.conversationId, testConversationId);
    assert.ok(json.data.message.content);
    assert.ok(json.data.userMessage);
    assert.ok(json.data.userMessage.attachments);
    assert.strictEqual(json.data.userMessage.attachments.length, 1);
    assert.strictEqual(json.data.userMessage.attachments[0].original_filename, 'paddy-leaf.jpg');
    assert.strictEqual(json.data.userMessage.attachments[0].mime_type, 'image/jpeg');

    uploadedAttachmentId = json.data.userMessage.attachments[0].id;
  });

  it('3. Uploads multiple images (2 images) in a single message', async () => {
    const form = new FormData();
    form.append('message', 'এই দুইটি পাতার তুলনা করে পরামর্শ দিন।');
    form.append('conversationId', testConversationId);

    const jpegBuffer = createSampleJpegBuffer();
    const blob1 = new Blob([jpegBuffer], { type: 'image/jpeg' });
    const blob2 = new Blob([jpegBuffer], { type: 'image/jpeg' });
    form.append('attachments', blob1, 'leaf1.jpg');
    form.append('attachments', blob2, 'leaf2.jpg');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.strictEqual(json.data.userMessage.attachments.length, 2);
  });

  it('4. Uploads image without text message and AI uses appropriate contextual prompt', async () => {
    const form = new FormData();
    form.append('conversationId', testConversationId);

    const jpegBuffer = createSampleJpegBuffer();
    const blob = new Blob([jpegBuffer], { type: 'image/jpeg' });
    form.append('attachments', blob, 'crop-inspect.jpg');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.message.content);
  });

  it('5. Uploads text document and receives document-grounded answer', async () => {
    const form = new FormData();
    form.append('message', 'এই ডকুমেন্টের সারসংক্ষেপ দিন।');
    form.append('conversationId', testConversationId);

    const txtBuffer = createSampleTextBuffer();
    const blob = new Blob([txtBuffer], { type: 'text/plain' });
    form.append('attachments', blob, 'advisory.txt');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.message.content);
    assert.strictEqual(json.data.userMessage.attachments[0].mime_type, 'text/plain');
  });

  it('6. Rejects unsupported file format (e.g. .zip or .exe) with friendly error', async () => {
    const form = new FormData();
    form.append('message', 'এখানে সফটওয়্যার ফাইল আছে।');
    form.append('conversationId', testConversationId);

    const badBlob = new Blob([Buffer.from('executable binary code')], { type: 'application/x-msdownload' });
    form.append('attachments', badBlob, 'malware.exe');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    assert.ok(res.status >= 400);
  });

  it('7. Rejects more than 3 files per message', async () => {
    const form = new FormData();
    form.append('message', 'চারটি ছবি দিচ্ছি।');
    form.append('conversationId', testConversationId);

    const jpegBuffer = createSampleJpegBuffer();
    form.append('attachments', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'f1.jpg');
    form.append('attachments', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'f2.jpg');
    form.append('attachments', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'f3.jpg');
    form.append('attachments', new Blob([jpegBuffer], { type: 'image/jpeg' }), 'f4.jpg');

    const res = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      },
      body: form
    });

    assert.ok(res.status >= 400);
  });

  it('8. Retrieves conversation history and confirms attachments are included in messages', async () => {
    const res = await fetch(`${baseUrl}/api/ai/conversations/${testConversationId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      }
    });

    const json = (await res.json()) as any;
    assert.strictEqual(res.status, 200);
    assert.strictEqual(json.success, true);
    assert.ok(json.data.messages);
    assert.ok(json.data.messages.length >= 3);

    const messageWithAttachment = json.data.messages.find(
      (m: any) => m.attachments && m.attachments.length > 0
    );
    assert.ok(messageWithAttachment, 'At least one message has attachments in history');
    assert.ok(messageWithAttachment.attachments[0].url.includes('/api/ai/attachments/'));
  });

  it('9. Farmer A can download their uploaded attachment', async () => {
    const res = await fetch(`${baseUrl}/api/ai/attachments/${uploadedAttachmentId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      }
    });

    assert.strictEqual(res.status, 200);
    const contentType = res.headers.get('content-type');
    assert.ok(contentType?.includes('image/jpeg'));
  });

  it('10. User Isolation: Farmer B CANNOT download Farmer A attachment (403 Forbidden)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/attachments/${uploadedAttachmentId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${farmerTokenB}`
      }
    });

    assert.strictEqual(res.status, 403);
    const json = (await res.json()) as any;
    assert.strictEqual(json.success, false);
  });

  it('11. User Isolation: Farmer B CANNOT view Farmer A conversation (404 Not Found)', async () => {
    const res = await fetch(`${baseUrl}/api/ai/conversations/${testConversationId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${farmerTokenB}`
      }
    });

    assert.strictEqual(res.status, 404);
  });

  it('12. Deletes conversation and cascades attachment cleanup', async () => {
    const delRes = await fetch(`${baseUrl}/api/ai/conversations/${testConversationId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      }
    });

    const delJson = (await delRes.json()) as any;
    assert.strictEqual(delRes.status, 200);
    assert.strictEqual(delJson.success, true);

    // Attachment should now be not found
    const attRes = await fetch(`${baseUrl}/api/ai/attachments/${uploadedAttachmentId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${farmerTokenA}`
      }
    });
    assert.strictEqual(attRes.status, 404);
  });
});
