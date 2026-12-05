process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { initDatabase, execute } from '../src/database/connection.js';

let baseUrl = 'http://127.0.0.1:5000';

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
      res.on('data', chunk => (data += chunk));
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

describe('AgroHelper AI Agricultural Chatbot Production Test Suite', () => {
  let farmerToken: string;
  let anotherFarmerToken: string;
  let testConversationId: string;

  before(async () => {
    // Register Farmer A
    const phoneA = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regResA = await makeRequest('/api/auth/register/farmer', 'POST', {
      name: 'মো. রফিক কৃষক',
      phone: phoneA,
      password: 'Password123!',
      division: 'Rajshahi',
      district: 'Bogura'
    });
    farmerToken = regResA.body.data.token;

    // Register Farmer B (for user isolation tests)
    const phoneB = '017' + Math.floor(10000000 + Math.random() * 90000000);
    const regResB = await makeRequest('/api/auth/register/farmer', 'POST', {
      name: 'মো. শফিক কৃষক',
      phone: phoneB,
      password: 'Password123!',
      division: 'Rangpur',
      district: 'Dinajpur'
    });
    anotherFarmerToken = regResB.body.data.token;
  });

  after(async () => {
    // Cleanup if needed
  });

  it('1. Public Chat Endpoint returns agricultural answer from Gemini API without authentication', async () => {
    const res = await makeRequest('/api/ai/public-chat', 'POST', {
      message: 'ধানের ব্লাস্ট রোগের প্রাথমিক লক্ষণ কী?'
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.response);
    assert.strictEqual(typeof res.body.data.response, 'string');
    assert.ok(res.body.data.response.length > 20);
    assert.ok(res.body.data.model);
  });

  it('2. Public Chat Endpoint rejects empty message with 400 Bad Request', async () => {
    const res = await makeRequest('/api/ai/public-chat', 'POST', {
      message: '   '
    });

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
  });

  it('3. Authenticated Chat Endpoint requires JWT token', async () => {
    const res = await makeRequest('/api/ai/chat', 'POST', {
      message: 'টমেটো চাষের নিয়ম'
    });

    assert.strictEqual(res.status, 401);
  });

  it('4. Authenticated Farmer can send agricultural message and starts new persistent conversation', async () => {
    const res = await makeRequest(
      '/api/ai/chat',
      'POST',
      { message: 'ধানের মাজরা পোকা দমনে কী করব?' },
      farmerToken
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.conversationId);
    assert.ok(res.body.data.title);
    assert.ok(res.body.data.message.content);
    assert.strictEqual(res.body.data.message.role, 'assistant');
    testConversationId = res.body.data.conversationId;
  });

  it('5. Conversation persists in database and appears in farmer conversations list', async () => {
    const res = await makeRequest('/api/ai/conversations', 'GET', null, farmerToken);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    const found = res.body.data.find((c: any) => c.id === testConversationId);
    assert.ok(found, 'Created conversation should be in list');
  });

  it('6. Farmer can retrieve conversation with complete message thread', async () => {
    const res = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'GET',
      null,
      farmerToken
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.conversation.id, testConversationId);
    assert.ok(Array.isArray(res.body.data.messages));
    assert.strictEqual(res.body.data.messages.length, 2); // 1 user + 1 assistant
  });

  it('7. Multi-turn follow-up question preserves context in the same thread', async () => {
    const res = await makeRequest(
      '/api/ai/chat',
      'POST',
      {
        conversationId: testConversationId,
        message: 'পার্চিং বা ডালপালা পোঁতার সঠিক নিয়ম কী?'
      },
      farmerToken
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.conversationId, testConversationId);
    assert.ok(res.body.data.message.content.length > 20);

    // Verify messages count in thread is now 4
    const getRes = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'GET',
      null,
      farmerToken
    );
    assert.strictEqual(getRes.body.data.messages.length, 4);
  });

  it('8. Farmer can rename conversation title', async () => {
    const newTitle = 'ধানের পোকা দমন ও পার্চিং';
    const res = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'PATCH',
      { title: newTitle },
      farmerToken
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.title, newTitle);

    // Verify update persisted
    const getRes = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'GET',
      null,
      farmerToken
    );
    assert.strictEqual(getRes.body.data.conversation.title, newTitle);
  });

  it('9. User Isolation: Another farmer CANNOT read User A conversation (404 Not Found)', async () => {
    const res = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'GET',
      null,
      anotherFarmerToken
    );

    assert.strictEqual(res.status, 404);
  });

  it('10. User Isolation: Another farmer CANNOT rename or delete User A conversation', async () => {
    const patchRes = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'PATCH',
      { title: 'Hacked Title' },
      anotherFarmerToken
    );
    assert.strictEqual(patchRes.status, 404);

    const delRes = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'DELETE',
      null,
      anotherFarmerToken
    );
    assert.strictEqual(delRes.status, 404);
  });

  it('11. Farmer can delete their own conversation', async () => {
    const res = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'DELETE',
      null,
      farmerToken
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);

    // Verify it is gone
    const getRes = await makeRequest(
      `/api/ai/conversations/${testConversationId}`,
      'GET',
      null,
      farmerToken
    );
    assert.strictEqual(getRes.status, 404);
  });
});
