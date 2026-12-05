process.env.NODE_ENV = 'test';
process.env.AGRO_TEST_MODE = 'true';

import assert from 'node:assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { createApp } from '../src/app.js';
import { initDatabase } from '../src/database/connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runBrandingTests() {
  console.log('====================================================');
  console.log('   AGROHELPER BRANDING & LOGO MANAGEMENT TEST SUITE   ');
  console.log('====================================================\n');

  await initDatabase();
  const app = createApp();

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as any;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  let passed = 0;
  let failed = 0;

  async function test(name: string, fn: () => Promise<void>) {
    try {
      await fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  ✗ [FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  try {
    // 1. Login as Admin Azad to obtain JWT token
    let adminToken = '';
    await test('Admin Azad logs in and acquires authorization token', async () => {
      const res = await fetch(`${baseUrl}/api/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Azad', password: 'Azad123456' })
      });
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.ok(json.data.token, 'Token must be returned');
      adminToken = json.data.token;
    });

    // 2. Fetch Public Branding without authentication
    await test('GET /api/branding returns public branding config without auth', async () => {
      const res = await fetch(`${baseUrl}/api/branding`);
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      assert.ok(json.data.appName, 'Must contain appName');
      assert.ok('logoUrl' in json.data, 'Must contain logoUrl field');
      assert.ok('isCustomLogo' in json.data, 'Must contain isCustomLogo field');
    });

    // 3. Unauthorized access check
    await test('POST /api/settings/branding/logo rejects unauthenticated requests (401)', async () => {
      const res = await fetch(`${baseUrl}/api/settings/branding/logo`, {
        method: 'POST'
      });
      assert.strictEqual(res.status, 401);
    });

    // 4. Upload a valid test PNG logo
    let uploadedLogoUrl = '';
    await test('POST /api/settings/branding/logo successfully uploads and persists new logo', async () => {
      // 1x1 transparent PNG buffer
      const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
      const pngBuffer = Buffer.from(pngBase64, 'base64');
      const blob = new Blob([pngBuffer], { type: 'image/png' });

      const formData = new FormData();
      formData.append('logo', blob, 'test-brand-logo.png');

      const res = await fetch(`${baseUrl}/api/settings/branding/logo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`
        },
        body: formData
      });

      assert.strictEqual(res.status, 201);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.isCustomLogo, true);
      assert.ok(json.data.logoUrl.startsWith('/uploads/branding/'), 'Logo URL must point to /uploads/branding/');
      uploadedLogoUrl = json.data.logoUrl;
    });

    // 5. Verify public branding now reflects the newly uploaded logo
    await test('GET /api/branding immediately returns the updated custom logo', async () => {
      const res = await fetch(`${baseUrl}/api/branding`);
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.data.isCustomLogo, true);
      assert.strictEqual(json.data.logoUrl, uploadedLogoUrl);
    });

    // 6. Verify static file serving for the uploaded logo
    await test('GET /uploads/branding/... serves the uploaded image asset', async () => {
      const res = await fetch(`${baseUrl}${uploadedLogoUrl}`);
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers.get('content-type')?.includes('image/png'));
    });

    // 7. Security: Reject unsafe SVG containing script
    await test('POST /api/settings/branding/logo rejects unsafe SVG with embedded script (400)', async () => {
      const maliciousSvg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert("XSS")</script><circle cx="50" cy="50" r="40"/></svg>';
      const blob = new Blob([maliciousSvg], { type: 'image/svg+xml' });

      const formData = new FormData();
      formData.append('logo', blob, 'malicious.svg');

      const res = await fetch(`${baseUrl}/api/settings/branding/logo`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${adminToken}`
        },
        body: formData
      });

      assert.strictEqual(res.status, 400);
      const json = await res.json();
      assert.strictEqual(json.success, false);
      assert.ok(json.error.includes('স্ক্রিপ্ট') || json.error.includes('নিরাপত্তা'));
    });

    // 8. Reset Logo to Default Fallback
    await test('DELETE /api/settings/branding/logo resets logo to default system fallback', async () => {
      const res = await fetch(`${baseUrl}/api/settings/branding/logo`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });

      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.success, true);
      assert.strictEqual(json.data.isCustomLogo, false);
      assert.strictEqual(json.data.logoUrl, null);
    });

    // 9. Verify public branding returns default state after reset
    await test('GET /api/branding confirms logo is back to default after reset', async () => {
      const res = await fetch(`${baseUrl}/api/branding`);
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.strictEqual(json.data.isCustomLogo, false);
      assert.strictEqual(json.data.logoUrl, null);
    });

    // 10. Verify audit log entry was created for branding actions
    await test('GET /api/audit/logs records branding actions in audit trail', async () => {
      const res = await fetch(`${baseUrl}/api/audit/logs?category=settings&limit=10`, {
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      });
      assert.strictEqual(res.status, 200);
      const json = await res.json();
      assert.ok(json.data.length > 0);
      const hasLogoAction = json.data.some((l: any) => l.title?.includes('লোগো'));
      assert.ok(hasLogoAction, 'Audit log must contain branding logo activities');
    });

  } finally {
    server.close();
  }

  console.log('\n====================================================');
  console.log(`Total Branding Tests : ${passed + failed}`);
  console.log(`Passed Tests         : ${passed}`);
  console.log(`Failed Tests         : ${failed}`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runBrandingTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
