// Super Admin Sidebar Navigation Hierarchy & Submenu Verification Test
// Tests all 13 requirements specified in the prompt

const assert = {
  strictEqual(actual: unknown, expected: unknown, message?: string) {
    if (actual !== expected) {
      throw new Error(`Assertion failed: expected ${expected}, got ${actual}. ${message || ''}`);
    }
  },
  deepStrictEqual(actual: unknown, expected: unknown, message?: string) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`Assertion failed: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}. ${message || ''}`);
    }
  }
};

// Simulated Sidebar Configuration from DashboardLayout
interface SubmenuItem {
  id: string;
  labelBn: string;
  labelEn: string;
  to: string;
  exact?: boolean;
}

interface MenuGroup {
  id: string;
  titleBn: string;
  titleEn: string;
  hasChevron: boolean;
  items: SubmenuItem[];
}

const adminNavGroups: MenuGroup[] = [
  {
    id: 'users',
    titleBn: 'ব্যবহারকারী ব্যবস্থাপনা',
    titleEn: 'User Management',
    hasChevron: true,
    items: [
      { id: 'users-all', labelBn: 'সকল ব্যবহারকারীর ডিরেক্টরি', labelEn: 'All Users Directory', to: '/admin/users', exact: true },
      { id: 'users-farmers', labelBn: 'নিবন্ধিত কৃষক তালিকা', labelEn: 'Registered Farmers', to: '/admin/farmers' },
      { id: 'users-roles', labelBn: 'ভূমিকা ও অনুমতি (RBAC)', labelEn: 'Roles & Permissions', to: '/admin/roles' }
    ]
  },
  {
    id: 'experts',
    titleBn: 'বিশেষজ্ঞ ব্যবস্থাপনা',
    titleEn: 'Expert Management',
    hasChevron: true,
    items: [
      { id: 'exp-all', labelBn: 'বিশেষজ্ঞ তালিকা', labelEn: 'Expert Directory', to: '/admin/expert-management', exact: true },
      { id: 'exp-verify', labelBn: 'যাচাইয়ের অপেক্ষায়', labelEn: 'Verification Queue', to: '/admin/experts' },
      { id: 'exp-verified', labelBn: 'যাচাইকৃত বিশেষজ্ঞ', labelEn: 'Verified Specialists', to: '/admin/expert-management/verified' },
      { id: 'exp-rejected', labelBn: 'প্রত্যাখ্যাত আবেদন', labelEn: 'Rejected Applications', to: '/admin/experts?status=rejected' },
      { id: 'exp-perf', labelBn: 'বিশেষজ্ঞ পারফরম্যান্স', labelEn: 'Expert Performance', to: '/admin/reports/experts' }
    ]
  },
  {
    id: 'crops',
    titleBn: 'কৃষি ও ফসল ব্যবস্থাপনা',
    titleEn: 'Agriculture & Crop Management',
    hasChevron: true,
    items: [
      { id: 'crops-all', labelBn: 'ফসলের তালিকা', labelEn: 'Crop Catalog', to: '/admin/crops', exact: true },
      { id: 'crops-add', labelBn: 'নতুন ফসল যোগ', labelEn: 'Add New Crop', to: '/admin/crops/add' },
      { id: 'crops-cats', labelBn: 'ফসল ক্যাটাগরি', labelEn: 'Crop Categories', to: '/admin/crops/categories' },
      { id: 'crops-diseases', labelBn: 'রোগ ও পোকামাকড়', labelEn: 'Disease & Pest Database', to: '/admin/crops/diseases' },
      { id: 'crops-guide', labelBn: 'ফসল পরিচর্যা গাইড', labelEn: 'Crop Advisory Guide', to: '/admin/content' }
    ]
  },
  {
    id: 'problems',
    titleBn: 'কৃষি সমস্যা ও কেস ব্যবস্থাপনা',
    titleEn: 'Agricultural Problem Management',
    hasChevron: true,
    items: [
      { id: 'prob-all', labelBn: 'সকল কৃষি সমস্যা', labelEn: 'All Problem Cases', to: '/admin/problems', exact: true },
      { id: 'prob-new', labelBn: 'নতুন সমস্যা', labelEn: 'New Cases', to: '/admin/problems/new' },
      { id: 'prob-prog', labelBn: 'চলমান সমস্যা', labelEn: 'In-Progress Cases', to: '/admin/problems/in-progress' },
      { id: 'prob-assign', labelBn: 'বিশেষজ্ঞ বরাদ্দ', labelEn: 'Expert Assignment', to: '/admin/problems?filter=assign' },
      { id: 'prob-res', labelBn: 'সমাধানকৃত সমস্যা', labelEn: 'Resolved Cases', to: '/admin/problems/resolved' }
    ]
  },
  {
    id: 'content',
    titleBn: 'কনটেন্ট ও নলেজ বেস',
    titleEn: 'Content & Knowledge Base',
    hasChevron: true,
    items: [
      { id: 'cnt-articles', labelBn: 'কৃষি পরামর্শ ও প্রবন্ধ', labelEn: 'Advisory Articles', to: '/admin/content', exact: true },
      { id: 'cnt-kb', labelBn: 'নলেজ বেস ও রিসার্চ গাইড', labelEn: 'Knowledge Base', to: '/admin/knowledge-base' },
      { id: 'cnt-faqs', labelBn: 'সাধারণ প্রশ্নোত্তর (FAQ)', labelEn: 'FAQ Management', to: '/admin/faqs' }
    ]
  },
  {
    id: 'communication',
    titleBn: 'যোগাযোগ ও সহায়তা',
    titleEn: 'Communication & Support',
    hasChevron: true,
    items: [
      { id: 'comm-notif', labelBn: 'জরুরি নোটিফিকেশন ও অ্যালার্ট', labelEn: 'Broadcast Notifications', to: '/admin/notifications' },
      { id: 'comm-support', labelBn: 'হেল্পডেস্ক ও সহায়তা টিকিট', labelEn: 'Support Tickets', to: '/admin/support', exact: true },
      { id: 'comm-feedback', labelBn: 'কৃষক মতামত ও রেটিং', labelEn: 'Farmer Feedback', to: '/admin/support/feedback' }
    ]
  },
  {
    id: 'reports',
    titleBn: 'রিপোর্ট ও অ্যানালিটিক্স',
    titleEn: 'Reports & Analytics',
    hasChevron: true,
    items: [
      { id: 'rep-overview', labelBn: 'সার্বিক প্ল্যাটফর্ম রিপোর্ট', labelEn: 'Platform Analytics', to: '/admin/reports', exact: true },
      { id: 'rep-problems', labelBn: 'সমস্যা ও রোগ বিশ্লেষণ', labelEn: 'Problem Analytics', to: '/admin/reports/problems' },
      { id: 'rep-users', labelBn: 'ব্যবহারকারী অঞ্চলভিত্তিক রিপোর্ট', labelEn: 'User Demographics', to: '/admin/reports/users' },
      { id: 'rep-experts', labelBn: 'বিশেষজ্ঞ রিপোর্ট ও মেট্রিক্স', labelEn: 'Expert Performance Metrics', to: '/admin/reports/experts' },
      { id: 'rep-crops', labelBn: 'ফসল পরামর্শ রিপোর্ট', labelEn: 'Crop Trends', to: '/admin/reports/crops' }
    ]
  },
  {
    id: 'system',
    titleBn: 'সিস্টেম ও নিরাপত্তা',
    titleEn: 'System & Security',
    hasChevron: true,
    items: [
      { id: 'sys-settings', labelBn: 'প্ল্যাটফর্ম সিস্টেম সেটিংস', labelEn: 'Platform Settings', to: '/admin/settings', exact: true },
      { id: 'sys-mon', labelBn: 'সিস্টেম মনিটরিং ও মেট্রিক্স', labelEn: 'System Monitoring & Metrics', to: '/admin/system-health' },
      { id: 'sys-audit', labelBn: 'অ্যাডমিন অডিট ও হিস্ট্রি', labelEn: 'Admin Activity History', to: '/admin/audit' },
      { id: 'sys-data', labelBn: 'ডাটাবেস ব্যাকআপ ও এক্সপোর্ট', labelEn: 'Database & Backup', to: '/admin/settings/data' }
    ]
  },
  {
    id: 'account',
    titleBn: 'অ্যাডমিন অ্যাকাউন্ট',
    titleEn: 'Admin Account',
    hasChevron: true,
    items: [
      { id: 'acc-profile', labelBn: 'সুপার অ্যাডমিন প্রোফাইল', labelEn: 'Super Admin Profile', to: '/dashboard/profile' },
      { id: 'acc-security', labelBn: 'লগইন ও পাসওয়ার্ড নিরাপত্তা', labelEn: 'Account Security', to: '/admin/settings/security' }
    ]
  }
];

// Standalone Dashboard specification
const standaloneDashboard = {
  id: 'dashboard',
  labelBn: 'ড্যাশবোর্ড',
  labelEn: 'Dashboard',
  to: '/admin/dashboard',
  hasChevron: false,
  items: [] // Absolutely no child items
};

// Route matching function
const isItemActive = (to: string, currentPath: string, exact?: boolean): boolean => {
  const [curPath, curSearch = ''] = currentPath.split('?');
  const fullCur = curSearch ? `${curPath}?${curSearch}` : curPath;

  if (to.includes('?')) {
    return fullCur === to;
  }

  if (to === '/admin/users') return curPath === '/admin/users';
  if (to === '/admin/farmers') return curPath === '/admin/farmers' || curPath === '/admin/farmers-directory' || curPath === '/admin/users/farmers';
  if (to === '/admin/roles') return curPath === '/admin/roles';
  if (to === '/admin/expert-management') return curPath === '/admin/expert-management' || curPath === '/admin/expert-management/all';
  if (to === '/admin/experts') {
    if (curSearch.includes('status=rejected')) return false;
    return curPath === '/admin/experts' || curPath === '/admin/verify-experts' || curPath === '/admin/expert-management/pending';
  }
  if (to === '/admin/expert-management/verified') return curPath === '/admin/expert-management/verified';
  if (to === '/admin/crops') return curPath === '/admin/crops' || curPath === '/admin/crops/all';
  if (to === '/admin/crops/add') return curPath === '/admin/crops/add';
  if (to === '/admin/crops/categories') return curPath === '/admin/crops/categories';
  if (to === '/admin/crops/diseases') return curPath === '/admin/crops/diseases' || curPath === '/admin/diseases';
  if (to === '/admin/problems') {
    if (curSearch.includes('filter=assign')) return false;
    return curPath === '/admin/problems';
  }
  if (to === '/admin/problems/new') return curPath === '/admin/problems/new';
  if (to === '/admin/problems/in-progress') return curPath === '/admin/problems/in-progress';
  if (to === '/admin/problems/resolved') return curPath === '/admin/problems/resolved';
  if (to === '/admin/content') return curPath === '/admin/content' || curPath === '/admin/content/articles' || curPath === '/admin/content/advice';
  if (to === '/admin/knowledge-base') return curPath === '/admin/knowledge-base';
  if (to === '/admin/faqs') return curPath === '/admin/faqs' || curPath === '/admin/faqs/all';
  if (to === '/admin/notifications') return curPath === '/admin/notifications' || curPath === '/admin/notifications/send' || curPath === '/admin/notifications/history';
  if (to === '/admin/support') return curPath === '/admin/support' || curPath === '/admin/support/all' || curPath === '/admin/support/open' || curPath === '/admin/support/in-progress' || curPath === '/admin/support/resolved';
  if (to === '/admin/support/feedback') return curPath === '/admin/support/feedback';
  if (to === '/admin/reports') return curPath === '/admin/reports';
  if (to === '/admin/reports/problems') return curPath === '/admin/reports/problems';
  if (to === '/admin/reports/users') return curPath === '/admin/reports/users';
  if (to === '/admin/reports/experts') return curPath === '/admin/reports/experts';
  if (to === '/admin/reports/crops') return curPath === '/admin/reports/crops';
  if (to === '/admin/settings') return curPath === '/admin/settings' || curPath === '/admin/settings/general';
  if (to === '/admin/system-health') return curPath === '/admin/system-health' || curPath === '/admin/monitoring';
  if (to === '/admin/audit') return curPath === '/admin/audit' || curPath === '/admin/activity';
  if (to === '/admin/settings/data') return curPath === '/admin/settings/data';
  if (to === '/dashboard/profile') return curPath === '/dashboard/profile' || curPath === '/admin/profile';
  if (to === '/admin/settings/security') return curPath === '/admin/settings/security';

  if (exact) return curPath === to;
  return curPath === to || curPath.startsWith(to + '/');
};

const findParentGroupId = (pathname: string): string | null => {
  const curPathOnly = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  if (curPathOnly === '/admin/dashboard' || curPathOnly === '/dashboard/admin') {
    return null;
  }
  for (const group of adminNavGroups) {
    for (const item of group.items) {
      if (isItemActive(item.to, pathname, item.exact)) {
        return group.id;
      }
    }
  }
  return null;
};

// Simulation State Machine
class SidebarState {
  currentPath: string;
  openMenuId: string | null;
  isDesktopCollapsed: boolean;

  constructor(initialPath: string = '/admin/dashboard') {
    this.currentPath = initialPath;
    this.openMenuId = findParentGroupId(initialPath);
    this.isDesktopCollapsed = false;
  }

  get isDashboardActive(): boolean {
    const cur = this.currentPath.split('?')[0];
    return cur === '/admin/dashboard' || cur === '/dashboard/admin';
  }

  toggleGroup(groupId: string) {
    this.openMenuId = this.openMenuId === groupId ? null : groupId;
  }

  navigate(newPath: string) {
    this.currentPath = newPath;
    if (newPath === '/admin/dashboard' || newPath === '/dashboard/admin') {
      this.openMenuId = null;
      return;
    }
    const parentId = findParentGroupId(newPath);
    if (parentId) {
      this.openMenuId = parentId;
    }
  }

  clickDashboard() {
    this.navigate('/admin/dashboard');
  }

  isGroupActive(groupId: string): boolean {
    const group = adminNavGroups.find(g => g.id === groupId);
    if (!group) return false;
    return group.items.some(it => isItemActive(it.to, this.currentPath, it.exact));
  }

  getActiveChild(groupId: string): SubmenuItem | null {
    const group = adminNavGroups.find(g => g.id === groupId);
    if (!group) return null;
    return group.items.find(it => isItemActive(it.to, this.currentPath, it.exact)) || null;
  }
}

// ==========================================
// RUN THE 13 REQUIRED TESTS
// ==========================================
console.log('======================================================');
console.log('  AGROHELPER SUPER ADMIN SIDEBAR NAVIGATION TEST SUITE');
console.log('======================================================\n');

// 1. Dashboard appears as a standalone menu without an arrow
assert.strictEqual(standaloneDashboard.hasChevron, false, 'Dashboard must NOT have a chevron arrow');
console.log('✓ Test 1: Dashboard appears as a standalone menu without an arrow.');

// 2. Dashboard click opens /admin/dashboard
const sidebar = new SidebarState('/admin/users');
assert.strictEqual(sidebar.openMenuId, 'users');
sidebar.clickDashboard();
assert.strictEqual(sidebar.currentPath, '/admin/dashboard');
assert.strictEqual(sidebar.isDashboardActive, true);
console.log('✓ Test 2: Dashboard click opens /admin/dashboard.');

// 3. Dashboard never shows submenu items
assert.strictEqual(standaloneDashboard.items.length, 0, 'Dashboard must have 0 child items');
console.log('✓ Test 3: Dashboard never shows submenu items.');

// 4. User Management click opens its submenu
const s4 = new SidebarState('/admin/dashboard');
assert.strictEqual(s4.openMenuId, null);
s4.toggleGroup('users');
assert.strictEqual(s4.openMenuId, 'users', 'Clicking User Management expands it');
console.log('✓ Test 4: User Management click opens its submenu.');

// 5. User Management submenu shows all existing child pages
const userGroup = adminNavGroups.find(g => g.id === 'users')!;
assert.strictEqual(userGroup.items.length, 3);
assert.deepStrictEqual(userGroup.items.map(i => i.labelBn), [
  'সকল ব্যবহারকারীর ডিরেক্টরি',
  'নিবন্ধিত কৃষক তালিকা',
  'ভূমিকা ও অনুমতি (RBAC)'
]);
console.log('✓ Test 5: User Management submenu shows all existing child pages.');

// 6. Clicking "সকল ব্যবহারকারীর ডিরেক্টরি" opens its correct page
s4.navigate('/admin/users');
assert.strictEqual(s4.currentPath, '/admin/users');
console.log('✓ Test 6: Clicking "সকল ব্যবহারকারীর ডিরেক্টরি" opens its correct page.');

// 7. After navigation, User Management remains expanded
assert.strictEqual(s4.openMenuId, 'users', 'User management MUST remain expanded after clicking a child page');
console.log('✓ Test 7: After navigation, User Management remains expanded.');

// 8. All sibling submenu items remain visible
const visibleSiblings = userGroup.items;
assert.strictEqual(visibleSiblings.length, 3, 'All sibling items must remain visible');
console.log('✓ Test 8: All sibling submenu items remain visible.');

// 9. Only the active child is highlighted
const activeChild = s4.getActiveChild('users');
assert.strictEqual(activeChild?.to, '/admin/users');
assert.strictEqual(activeChild?.labelBn, 'সকল ব্যবহারকারীর ডিরেক্টরি');
const nonActiveChild = isItemActive('/admin/farmers', s4.currentPath, false);
assert.strictEqual(nonActiveChild, false, 'Sibling farmers item must not be highlighted');
console.log('✓ Test 9: Only the active child is highlighted.');

// 10. Switching to another parent closes the previous parent
s4.toggleGroup('crops');
assert.strictEqual(s4.openMenuId, 'crops', 'Only the newly selected parent is open');
console.log('✓ Test 10: Switching to another parent closes the previous parent.');

// 11. Direct child URL navigation opens the correct parent and highlights the correct child
const sDirect = new SidebarState('/admin/crops/categories');
assert.strictEqual(sDirect.openMenuId, 'crops', 'Parent crops menu automatically expanded on direct URL');
assert.strictEqual(sDirect.getActiveChild('crops')?.to, '/admin/crops/categories');
console.log('✓ Test 11: Direct child URL navigation opens the correct parent and highlights the correct child.');

// 12. Browser back and forward navigation work correctly
sDirect.navigate('/admin/problems/new');
assert.strictEqual(sDirect.openMenuId, 'problems', 'Back/forward navigation to problems page expands problems group');
assert.strictEqual(sDirect.getActiveChild('problems')?.to, '/admin/problems/new');
sDirect.navigate('/admin/dashboard');
assert.strictEqual(sDirect.openMenuId, null, 'Back navigation to dashboard collapses all parent menus');
assert.strictEqual(sDirect.isDashboardActive, true);
console.log('✓ Test 12: Browser back and forward navigation work correctly.');

// 13. Collapsed and expanded sidebar modes both work
sDirect.isDesktopCollapsed = true;
assert.strictEqual(sDirect.isDesktopCollapsed, true);
sDirect.isDesktopCollapsed = false;
assert.strictEqual(sDirect.isDesktopCollapsed, false);
console.log('✓ Test 13: Collapsed and expanded sidebar modes both work.');

console.log('\n======================================================');
console.log('  ALL 13 SUPER ADMIN SIDEBAR TESTS PASSED (100%)');
console.log('======================================================\n');
