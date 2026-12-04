import { query, queryOne, execute, withTransaction } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';
import { hashPassword, comparePassword } from '../utils/hash.js';

function generateStrongPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*';

  const pwd = [
    upper[Math.floor(Math.random() * upper.length)],
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    lower[Math.floor(Math.random() * lower.length)],
    digits[Math.floor(Math.random() * digits.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)]
  ];

  const allChars = upper + lower + digits + symbols;
  while (pwd.length < length) {
    pwd.push(allChars[Math.floor(Math.random() * allChars.length)]);
  }

  return pwd.sort(() => Math.random() - 0.5).join('');
}

export async function getAllUsers(filter?: { role?: string; status?: string; search?: string }) {
  let sql = `
    SELECT 
      u.id, u.name, u.username, u.phone, u.email, u.role, u.account_status as accountStatus, 
      u.preferred_language as preferredLanguage, u.division, u.district, u.upazila, u.union_village as unionVillage,
      u.avatar_url as avatarUrl, u.created_at as createdAt,
      fp.farm_details as farmDetails, fp.main_crops as mainCrops, fp.land_size as landSize,
      ep.qualifications, ep.specialization, ep.current_role_org as currentRoleOrg, 
      ep.years_experience as yearsExperience, ep.credentials, ep.crop_expertise as cropExpertise, 
      ep.status as expertStatus, ep.rejection_reason as rejectionReason, ep.rating, ep.total_solved_cases as totalSolvedCases
    FROM users u
    LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
    LEFT JOIN expert_profiles ep ON u.id = ep.user_id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (filter?.role && filter.role !== 'all') {
    sql += ' AND u.role = ?';
    params.push(filter.role);
  }

  if (filter?.status && filter.status !== 'all') {
    if (filter.status === 'archived' || filter.status === 'deleted') {
      sql += " AND (u.account_status IN ('deleted', 'archived') OR ep.status = 'archived')";
    } else {
      sql += ' AND (u.account_status = ? OR ep.status = ?)';
      params.push(filter.status, filter.status);
    }
  } else {
    // Exclude soft-deleted / archived users by default from active listings
    sql += " AND u.account_status NOT IN ('deleted', 'archived') AND u.id NOT LIKE 'user-archived-%' AND u.id != 'user-expert-archived'";
  }

  if (filter?.search) {
    sql += ' AND (u.name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? OR u.username LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY u.created_at DESC';

  const rows = await query(sql, params);
  return rows.map(formatUserRecord);
}

export async function getUserById(id: string) {
  const sql = `
    SELECT 
      u.id, u.name, u.username, u.phone, u.email, u.role, u.account_status as accountStatus, 
      u.preferred_language as preferredLanguage, u.division, u.district, u.upazila, u.union_village as unionVillage,
      u.avatar_url as avatarUrl, u.created_at as createdAt,
      fp.farm_details as farmDetails, fp.main_crops as mainCrops, fp.land_size as landSize,
      ep.qualifications, ep.specialization, ep.current_role_org as currentRoleOrg, 
      ep.years_experience as yearsExperience, ep.credentials, ep.crop_expertise as cropExpertise, 
      ep.status as expertStatus, ep.rejection_reason as rejectionReason, ep.rating, ep.total_solved_cases as totalSolvedCases
    FROM users u
    LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
    LEFT JOIN expert_profiles ep ON u.id = ep.user_id
    WHERE u.id = ?
  `;
  const user = await queryOne(sql, [id]);
  return user ? formatUserRecord(user) : null;
}

export async function setExpertVerificationStatus(
  userId: string,
  status: 'verified' | 'pending' | 'rejected',
  rejectionReason?: string,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const user = await getUserById(userId);
  if (!user || user.role !== 'expert') {
    throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  const now = new Date().toISOString();
  await execute(
    `UPDATE expert_profiles 
     SET status = ?, rejection_reason = ?, verified_at = ?, updated_at = ? 
     WHERE user_id = ?`,
    [status, rejectionReason || null, status === 'verified' ? now : null, now, userId]
  );

  // Sync users account_status with verification status
  const userAccountStatus = status === 'verified' ? 'active' : status === 'rejected' ? 'rejected' : 'pending';
  await execute(
    `UPDATE users SET account_status = ?, updated_at = ? WHERE id = ?`,
    [userAccountStatus, now, userId]
  );

  await logAdminActivity({
    title: status === 'verified' ? 'বিশেষজ্ঞ আবেদন অনুমোদন' : status === 'rejected' ? 'বিশেষজ্ঞ আবেদন প্রত্যাখ্যান' : 'বিশেষজ্ঞ স্ট্যাটাস অপেক্ষমাণ',
    description: `${user.name}-এর বিশেষজ্ঞ আবেদন "${status}" করা হয়েছে।`,
    category: 'expert',
    level: status === 'verified' ? 'success' : status === 'rejected' ? 'warning' : 'info',
    actorName: adminActorName,
    targetName: user.name,
    targetId: user.id
  });

  return getUserById(userId);
}

/**
 * Get active, approved experts for public display (Homepage & Public directory)
 * Returns ONLY fields intended for public showcase, strictly omitting private contact details.
 */
export async function getPublicVerifiedExperts() {
  const sql = `
    SELECT 
      u.id, u.name, u.avatar_url as avatarUrl, u.division, u.district,
      ep.qualifications, ep.specialization, ep.current_role_org as currentRoleOrg,
      ep.years_experience as yearsExperience, ep.crop_expertise as cropExpertise,
      ep.rating, ep.total_solved_cases as totalSolvedCases, ep.status as expertStatus
    FROM users u
    JOIN expert_profiles ep ON u.id = ep.user_id
    WHERE u.role = 'expert'
      AND u.account_status = 'active'
      AND ep.status = 'verified'
    ORDER BY ep.verified_at DESC
  `;
  const rows = await query(sql);
  return rows.map((row: any) => {
    let crops: string[] = [];
    try {
      if (row.cropExpertise) {
        crops = typeof row.cropExpertise === 'string' ? JSON.parse(row.cropExpertise) : row.cropExpertise;
      }
    } catch {
      crops = [];
    }
    return {
      id: row.id,
      name: row.name,
      avatarUrl: row.avatarUrl,
      specialization: row.specialization || 'কৃষি বিশেষজ্ঞ',
      qualifications: row.qualifications || 'কৃষিবিদ (বিএসসি/এমএসসি)',
      currentRoleOrg: row.currentRoleOrg || 'কৃষি সম্প্রসারণ অধিদপ্তর',
      yearsExperience: Number(row.yearsExperience || 0),
      cropExpertise: Array.isArray(crops) ? crops : [],
      rating: Number(row.rating || 5.0),
      totalSolvedCases: Number(row.totalSolvedCases || 0),
      expertStatus: 'verified'
    };
  });
}





export async function removeUserAccount(
  userId: string,
  adminActor: { id: string; name: string; role?: string }
) {
  // 1. Enforce super admin role authorization
  if (adminActor.role !== 'admin') {
    throw new Error('অ্যাকাউন্ট অপসারণের জন্য সুপার অ্যাডমিন অনুমতি আবশ্যক।');
  }

  // 2. Locate user
  const user = await queryOne<any>(
    'SELECT id, name, username, phone, email, role, account_status FROM users WHERE id = ?',
    [userId]
  );
  if (!user) {
    throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  // 3. Super Admin Account Protection: NEVER removable
  if (
    user.id === 'user-admin-azad' ||
    user.role === 'admin' ||
    (user.username && user.username.toLowerCase() === 'azad')
  ) {
    throw new Error('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট অপসারণ করা যাবে না।');
  }

  // 4. Soft Delete / Archive: Update account_status to 'deleted'
  const now = new Date().toISOString();
  await execute(
    "UPDATE users SET account_status = 'deleted', updated_at = ? WHERE id = ?",
    [now, userId]
  );

  // If expert, also archive profile status
  if (user.role === 'expert') {
    await execute(
      "UPDATE expert_profiles SET status = 'archived', updated_at = ? WHERE user_id = ?",
      [now, userId]
    );
  }

  // 5. Audit Logging with Super Admin ID, Target User ID, timestamp
  await logAdminActivity({
    title: 'ব্যবহারকারী অ্যাকাউন্ট অপসারণ',
    description: `সুপার অ্যাডমিন "${adminActor.name}" কর্তৃক ${user.role === 'farmer' ? 'কৃষক' : user.role === 'expert' ? 'বিশেষজ্ঞ' : 'ব্যবহারকারী'} "${user.name}" (${user.username || user.phone || user.id})-এর অ্যাকাউন্ট অপসারণ (Soft Delete / Archive) করা হয়েছে।`,
    category: user.role === 'farmer' ? 'farmer' : user.role === 'expert' ? 'expert' : 'system',
    level: 'warning',
    actorName: adminActor.name,
    targetName: user.name,
    targetId: user.id
  });

  return {
    success: true,
    message: 'ব্যবহারকারী অ্যাকাউন্ট সফলভাবে অপসারণ ও আর্কাইভ করা হয়েছে।',
    userId: user.id,
    removedAt: now
  };
}

/**
 * Permanently deletes a Farmer account and dependent records safely using a database transaction.
 * Strictly verifies Super Admin permissions, protects Admin accounts, and prevents deleting Expert accounts.
 */
export async function permanentlyDeleteFarmer(
  farmerId: string,
  adminActor: { id: string; name: string; role?: string }
) {
  // 1. Strict Super Admin Role Authorization
  if (adminActor.role !== 'admin') {
    throw new Error('কৃষক অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলার জন্য সুপার অ্যাডমিন অনুমতি আবশ্যক।');
  }

  // 2. Locate Farmer User in database
  const user = await queryOne<any>(
    'SELECT id, name, username, phone, email, role, account_status FROM users WHERE id = ?',
    [farmerId]
  );
  if (!user) {
    throw new Error('কৃষক অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  // 3. Super Admin Protection: All Admin accounts are strictly protected
  if (
    user.id === 'user-admin-azad' ||
    user.role === 'admin' ||
    (user.username && user.username.toLowerCase() === 'azad')
  ) {
    throw new Error('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না।');
  }

  // 4. Strict Role Verification: Never delete an Expert account from the Farmer list
  if (user.role === 'expert') {
    throw new Error('কৃষক তালিকা থেকে বিশেষজ্ঞ অ্যাকাউন্ট মুছে ফেলা যাবে না।');
  }
  if (user.role !== 'farmer') {
    throw new Error('শুধুমাত্র কৃষক অ্যাকাউন্ট মুছে ফেলা যাবে।');
  }

  const now = new Date().toISOString();

  // 5. Atomic Relational Deletion using Database Transaction
  await withTransaction(async () => {
    // Ensure historical tombstone user exists for relational integrity
    await execute(
      `INSERT OR IGNORE INTO users (id, name, username, phone, email, password_hash, role, account_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'farmer', 'deleted', ?, ?)`,
      ['user-archived-historical', 'অজ্ঞাত/আর্কাইভড কৃষক', 'anonymized_archive', '01000000000', 'anonymized@agrohelper.gov.bd', 'DISABLED_ACCOUNT', now, now]
    );

    // Anonymize agricultural problems submitted by this farmer
    await execute(
      'UPDATE problems SET farmer_id = ? WHERE farmer_id = ?',
      ['user-archived-historical', farmerId]
    );

    // Unlink expert assignments on ongoing/past problems if any
    await execute(
      'UPDATE problems SET assigned_expert_id = NULL WHERE assigned_expert_id = ?',
      [farmerId]
    );

    // Anonymize support tickets & user feedbacks
    await execute(
      "UPDATE support_tickets SET user_id = ?, user_name = 'বিলুপ্ত কৃষক', user_phone = NULL, user_email = NULL WHERE user_id = ?",
      ['user-archived-historical', farmerId]
    );

    await execute(
      "UPDATE user_feedbacks SET user_id = ?, user_name = 'বিলুপ্ত কৃষক' WHERE user_id = ?",
      ['user-archived-historical', farmerId]
    );

    // Unlink actor_id on audit logs
    await execute(
      'UPDATE audit_logs SET actor_id = NULL WHERE actor_id = ?',
      [farmerId]
    );

    // Delete farmer profile
    await execute('DELETE FROM farmer_profiles WHERE user_id = ?', [farmerId]);

    // Permanently delete user from users table
    await execute('DELETE FROM users WHERE id = ?', [farmerId]);
  });

  // 6. Record in Audit Log
  await logAdminActivity({
    title: 'কৃষক অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা সম্পন্ন',
    description: `সুপার অ্যাডমিন "${adminActor.name}" কর্তৃক কৃষক "${user.name}" (ID: ${user.id}, Phone: ${user.phone || 'N/A'}, Username: ${user.username || 'N/A'})-এর অ্যাকাউন্ট ডেটাবেজ থেকে স্থায়ীভাবে এক ক্লিকে মুছে ফেলা (Permanently Deleted) হয়েছে।`,
    category: 'farmer',
    level: 'warning',
    actorName: adminActor.name,
    targetName: user.name,
    targetId: user.id
  });

  return {
    success: true,
    message: 'কৃষক অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।',
    deletedFarmerId: user.id,
    deletedAt: now
  };
}

export async function permanentlyDeleteUserAccount(
  userId: string,
  adminActor: { id: string; name: string; role?: string }
) {
  // 1. Strict Super Admin Role Authorization
  if (adminActor.role !== 'admin') {
    throw new Error('অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলার জন্য সুপার অ্যাডমিন অনুমতি আবশ্যক।');
  }

  // 2. Locate User
  const user = await queryOne<any>(
    'SELECT id, name, username, phone, email, role, account_status FROM users WHERE id = ?',
    [userId]
  );
  if (!user) {
    throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');
  }

  // 3. Super Admin Protection: All Admin accounts are strictly protected
  if (
    user.id === 'user-admin-azad' ||
    user.role === 'admin' ||
    (user.username && user.username.toLowerCase() === 'azad')
  ) {
    throw new Error('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা যাবে না।');
  }

  // Prevent admin from deleting their own active session
  if (adminActor.id === userId) {
    throw new Error('নিজের সক্রিয় সুপার অ্যাডমিন সেশন মুছে ফেলা যাবে না।');
  }

  const now = new Date().toISOString();

  // 4. Atomic Relational Deletion using Database Transaction
  await withTransaction(async () => {
    // Ensure historical tombstone users exist so problems, prescriptions, and historical cases are NOT broken
    await execute(
      `INSERT OR IGNORE INTO users (id, name, username, phone, email, password_hash, role, account_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'farmer', 'deleted', ?, ?)`,
      ['user-archived-historical', 'অজ্ঞাত/আর্কাইভড ব্যবহারকারী', 'anonymized_archive', '01000000000', 'anonymized@agrohelper.gov.bd', 'DISABLED_ACCOUNT', now, now]
    );

    await execute(
      `INSERT OR IGNORE INTO users (id, name, username, phone, email, password_hash, role, account_status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'expert', 'deleted', ?, ?)`,
      ['user-expert-archived', 'সাবেক কৃষি বিশেষজ্ঞ', 'former_expert_archive', '01000000001', 'former_expert@agrohelper.gov.bd', 'DISABLED_ACCOUNT', now, now]
    );

    // Anonymize agricultural problems submitted by this farmer
    await execute(
      'UPDATE problems SET farmer_id = ? WHERE farmer_id = ?',
      ['user-archived-historical', userId]
    );

    // Unlink expert assignment on ongoing/past problems
    await execute(
      'UPDATE problems SET assigned_expert_id = NULL WHERE assigned_expert_id = ?',
      [userId]
    );

    // Anonymize prescriptions provided by this expert
    await execute(
      'UPDATE prescriptions SET expert_id = ? WHERE expert_id = ?',
      ['user-expert-archived', userId]
    );

    // Anonymize support tickets & user feedbacks
    await execute(
      "UPDATE support_tickets SET user_id = ?, user_name = 'বিলুপ্ত ব্যবহারকারী', user_phone = NULL, user_email = NULL WHERE user_id = ?",
      ['user-archived-historical', userId]
    );

    await execute(
      "UPDATE user_feedbacks SET user_id = ?, user_name = 'বিলুপ্ত ব্যবহারকারী' WHERE user_id = ?",
      ['user-archived-historical', userId]
    );

    // Unlink actor_id on audit logs
    await execute(
      'UPDATE audit_logs SET actor_id = NULL WHERE actor_id = ?',
      [userId]
    );

    // Delete profile records according to role/existence
    await execute('DELETE FROM farmer_profiles WHERE user_id = ?', [userId]);
    await execute('DELETE FROM expert_profiles WHERE user_id = ?', [userId]);

    // Permanently delete the user authentication & personal record from users table
    await execute('DELETE FROM users WHERE id = ?', [userId]);
  });

  // 6. Record in Audit Logs (without passwords or secrets)
  await logAdminActivity({
    title: 'ব্যবহারকারী অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা সম্পন্ন',
    description: `সুপার অ্যাডমিন "${adminActor.name}" কর্তৃক ${user.role === 'farmer' ? 'কৃষক' : user.role === 'expert' ? 'বিশেষজ্ঞ' : 'ব্যবহারকারী'} "${user.name}" (ID: ${user.id}, Username: ${user.username || 'N/A'})-এর অ্যাকাউন্ট ও ক্রেডেনশিয়াল স্থায়ীভাবে মুছে ফেলা (Permanently Deleted) হয়েছে। ঐতিহাসিক রেকর্ড সংরক্ষিত ও বেনামী করা হয়েছে।`,
    category: 'security',
    level: 'warning',
    actorName: adminActor.name,
    targetName: user.name,
    targetId: user.id
  });

  return {
    success: true,
    message: 'ব্যবহারকারী অ্যাকাউন্ট সফলভাবে স্থায়ীভাবে মুছে ফেলা হয়েছে।',
    deletedUserId: user.id,
    deletedAt: now
  };
}

export async function setUserAccountStatus(
  userId: string,
  status: 'active' | 'inactive' | 'suspended',
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const user = await getUserById(userId);
  if (!user) throw new Error('ব্যবহারকারী পাওয়া যায়নি।');

  if (user.id === 'user-admin-azad' && (status === 'inactive' || status === 'suspended')) {
    throw new Error('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট নিষ্ক্রিয় বা স্থগিত করা যাবে না।');
  }

  await execute(
    'UPDATE users SET account_status = ?, updated_at = ? WHERE id = ?',
    [status, new Date().toISOString(), userId]
  );

  const statusTitle = status === 'active' ? 'সক্রিয়করণ' : status === 'suspended' ? 'সাময়িক স্থগিতকরণ' : 'নিষ্ক্রিয়করণ';
  const statusDesc = status === 'active' ? 'সক্রিয়' : status === 'suspended' ? 'সাময়িক স্থগিত' : 'নিষ্ক্রিয়';

  await logAdminActivity({
    title: `ব্যবহারকারী অ্যাকাউন্ট ${statusTitle}`,
    description: `"${user.name}" (${user.phone || user.email})-এর অ্যাকাউন্ট ${statusDesc} করা হয়েছে।`,
    category: user.role === 'farmer' ? 'farmer' : 'expert',
    level: status === 'active' ? 'info' : 'warning',
    actorName: adminActorName,
    targetName: user.name,
    targetId: user.id
  });

  return getUserById(userId);
}

export async function getUserCompleteDetails(userId: string) {
  const userSql = `
    SELECT 
      id, name, username, phone, email, role, account_status as accountStatus,
      preferred_language as preferredLanguage, division, district, upazila, union_village as unionVillage,
      avatar_url as avatarUrl, created_at as createdAt, updated_at as updatedAt
    FROM users
    WHERE id = ?
  `;
  const user = await queryOne(userSql, [userId]);
  if (!user) return null;

  const pwdCheck = await queryOne('SELECT (password_hash IS NOT NULL AND length(password_hash) > 0) as hasPwd FROM users WHERE id = ?', [userId]);
  const passwordConfigured = Boolean(pwdCheck?.hasPwd);

  let farmerProfile = null;
  if (user.role === 'farmer') {
    const fpRow = await queryOne('SELECT * FROM farmer_profiles WHERE user_id = ?', [userId]);
    if (fpRow) {
      let mainCrops: string[] = [];
      try { mainCrops = fpRow.main_crops ? JSON.parse(fpRow.main_crops) : []; } catch { }
      farmerProfile = {
        id: fpRow.id,
        farmDetails: fpRow.farm_details,
        mainCrops,
        landSize: fpRow.land_size,
        createdAt: fpRow.created_at,
        updatedAt: fpRow.updated_at
      };
    }
  }

  let expertProfile = null;
  if (user.role === 'expert') {
    const epRow = await queryOne('SELECT * FROM expert_profiles WHERE user_id = ?', [userId]);
    if (epRow) {
      let cropExpertise: string[] = [];
      try { cropExpertise = epRow.crop_expertise ? JSON.parse(epRow.crop_expertise) : []; } catch { }
      expertProfile = {
        id: epRow.id,
        qualifications: epRow.qualifications,
        specialization: epRow.specialization,
        currentRoleOrg: epRow.current_role_org,
        yearsExperience: epRow.years_experience,
        credentials: epRow.credentials,
        cropExpertise,
        status: epRow.status,
        rejectionReason: epRow.rejection_reason,
        verifiedAt: epRow.verified_at,
        rating: epRow.rating ? parseFloat(epRow.rating) : 5.0,
        totalSolvedCases: epRow.total_solved_cases || 0,
        createdAt: epRow.created_at,
        updatedAt: epRow.updated_at
      };
    }
  }

  const problems = await query(
    `SELECT id, crop_name as cropName, title, category, status, priority, submitted_at as submittedAt, resolved_at as resolvedAt
     FROM problems 
     WHERE farmer_id = ? OR assigned_expert_id = ?
     ORDER BY submitted_at DESC
     LIMIT 30`,
    [userId, userId]
  );

  const prescriptions = await query(
    `SELECT pr.id, pr.problem_id as problemId, pr.diagnosis, pr.advice, pr.medicines, pr.prevention_tips as preventionTips,
            pr.follow_up_date as followUpDate, pr.created_at as createdAt,
            p.title as problemTitle, p.crop_name as cropName
     FROM prescriptions pr
     JOIN problems p ON pr.problem_id = p.id
     WHERE pr.expert_id = ? OR p.farmer_id = ?
     ORDER BY pr.created_at DESC
     LIMIT 30`,
    [userId, userId]
  );
  const parsedPrescriptions = prescriptions.map((pr: any) => {
    let medicines = [];
    try { medicines = pr.medicines ? JSON.parse(pr.medicines) : []; } catch { }
    return { ...pr, medicines };
  });

  const notifications = await query(
    `SELECT id, title, message, type, recipient_type as recipientType, status, is_read as isRead, sent_at as sentAt, created_at as createdAt
     FROM notifications
     WHERE recipient_type = 'all' OR recipient_type = ?
     ORDER BY created_at DESC
     LIMIT 30`,
    [user.role === 'farmer' ? 'farmers' : user.role === 'expert' ? 'experts' : 'admin']
  );

  const auditLogs = await query(
    `SELECT id, title, description, category, level, actor_name as actorName, timestamp
     FROM audit_logs
     WHERE target_id = ? OR actor_id = ?
     ORDER BY timestamp DESC
     LIMIT 30`,
    [userId, userId]
  );

  const stats = {
    totalProblems: problems.length,
    resolvedProblems: problems.filter((p: any) => p.status === 'resolved').length,
    inProgressProblems: problems.filter((p: any) => p.status === 'in-progress').length,
    newProblems: problems.filter((p: any) => p.status === 'new').length,
    totalPrescriptions: prescriptions.length,
    totalAuditEvents: auditLogs.length
  };

  const authInfo = {
    username: user.username,
    phone: user.phone,
    email: user.email,
    authProvider: 'local',
    passwordConfigured,
    lastPasswordChange: user.updatedAt,
    mustChangePassword: false,
    accountStatus: user.accountStatus,
    isLocked: user.accountStatus === 'inactive' || user.accountStatus === 'suspended'
  };

  return {
    user,
    authInfo,
    farmerProfile,
    expertProfile,
    problems,
    prescriptions: parsedPrescriptions,
    notifications,
    auditLogs,
    stats
  };
}

export async function resetUserPassword(
  userId: string,
  options: { newPassword?: string; generateRandom?: boolean },
  adminActor: { id: string; name: string; role?: string }
) {
  const user = await queryOne('SELECT id, name, username, phone, email, role, account_status FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');

  if (user.role === 'admin' && adminActor.id !== 'user-admin-azad') {
    throw new Error('শুধুমাত্র প্রধান সুপার অ্যাডমিন অন্য অ্যাডমিন অ্যাকাউন্টের পাসওয়ার্ড রিসেট করতে পারেন।');
  }

  let finalPassword = options.newPassword?.trim();
  if (!finalPassword || options.generateRandom) {
    finalPassword = generateStrongPassword(14);
  } else {
    if (finalPassword.length < 8) {
      throw new Error('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');
    }
    const hasLetter = /[a-zA-Z]/.test(finalPassword);
    const hasNumber = /[0-9]/.test(finalPassword);
    if (!hasLetter || !hasNumber) {
      throw new Error('পাসওয়ার্ডে অবশ্যই বর্ণ ও সংখ্যা থাকতে হবে।');
    }
  }

  const newHash = await hashPassword(finalPassword);
  const now = new Date().toISOString();

  await execute(
    'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?',
    [newHash, now, userId]
  );

  await logAdminActivity({
    title: 'ব্যবহারকারী পাসওয়ার্ড অ্যাডমিন রিসেট',
    description: `সুপার অ্যাডমিন "${adminActor.name}" কর্তৃক "${user.name}" (${user.role})-এর পাসওয়ার্ড সফলভাবে রিসেট করা হয়েছে।`,
    category: 'security',
    level: 'warning',
    actorName: adminActor.name,
    targetName: user.name,
    targetId: user.id
  });

  return {
    userId: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    temporaryPassword: finalPassword,
    resetAt: now
  };
}

export async function updateExpertDetails(
  userId: string,
  details: {
    qualifications?: string;
    specialization?: string;
    currentRoleOrg?: string;
    yearsExperience?: number;
    cropExpertise?: string[];
    credentials?: string;
  },
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const user = await getUserById(userId);
  if (!user || user.role !== 'expert') throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    `UPDATE expert_profiles 
     SET qualifications = COALESCE(?, qualifications),
         specialization = COALESCE(?, specialization),
         current_role_org = COALESCE(?, current_role_org),
         years_experience = COALESCE(?, years_experience),
         crop_expertise = COALESCE(?, crop_expertise),
         credentials = COALESCE(?, credentials),
         updated_at = ?
     WHERE user_id = ?`,
    [
      details.qualifications || null,
      details.specialization || null,
      details.currentRoleOrg || null,
      details.yearsExperience !== undefined ? details.yearsExperience : null,
      details.cropExpertise ? JSON.stringify(details.cropExpertise) : null,
      details.credentials || null,
      now,
      userId
    ]
  );

  await logAdminActivity({
    title: 'বিশেষজ্ঞ তথ্য হালনাগাদ',
    description: `${user.name}-এর পেশাগত প্রোফাইল বিবরণ অ্যাডমিন কর্তৃক আপডেট করা হয়েছে।`,
    category: 'expert',
    level: 'info',
    actorName: adminActorName,
    targetName: user.name,
    targetId: user.id
  });

  return getUserById(userId);
}

export async function updateUserProfile(
  userId: string,
  details: {
    name?: string;
    email?: string;
    preferredLanguage?: string;
    division?: string;
    district?: string;
    upazila?: string;
    unionVillage?: string;
    avatarUrl?: string;
    // Farmer specific
    farmDetails?: string;
    mainCrops?: string[];
    landSize?: string;
    // Expert specific
    qualifications?: string;
    specialization?: string;
    currentRoleOrg?: string;
    yearsExperience?: number;
    credentials?: string;
    cropExpertise?: string[];
  },
  actorName?: string
) {
  const user = await getUserById(userId);
  if (!user) throw new Error('ব্যবহারকারী পাওয়া যায়নি।');

  const now = new Date().toISOString();

  // 1. Update basic user table
  await execute(
    `UPDATE users 
     SET name = COALESCE(?, name),
         email = COALESCE(?, email),
         preferred_language = COALESCE(?, preferred_language),
         division = COALESCE(?, division),
         district = COALESCE(?, district),
         upazila = COALESCE(?, upazila),
         union_village = COALESCE(?, union_village),
         avatar_url = COALESCE(?, avatar_url),
         updated_at = ?
     WHERE id = ?`,
    [
      details.name || null,
      details.email || null,
      details.preferredLanguage || null,
      details.division || null,
      details.district || null,
      details.upazila || null,
      details.unionVillage || null,
      details.avatarUrl || null,
      now,
      userId
    ]
  );

  // 2. Update role specific profile
  if (user.role === 'farmer') {
    const existingFarmer = await queryOne('SELECT id FROM farmer_profiles WHERE user_id = ?', [userId]);
    if (existingFarmer) {
      await execute(
        `UPDATE farmer_profiles 
         SET farm_details = COALESCE(?, farm_details),
             main_crops = COALESCE(?, main_crops),
             land_size = COALESCE(?, land_size),
             updated_at = ?
         WHERE user_id = ?`,
        [
          details.farmDetails || null,
          details.mainCrops ? JSON.stringify(details.mainCrops) : null,
          details.landSize || null,
          now,
          userId
        ]
      );
    } else {
      await execute(
        `INSERT INTO farmer_profiles (id, user_id, farm_details, main_crops, land_size, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          `fp-${userId}`,
          userId,
          details.farmDetails || null,
          details.mainCrops ? JSON.stringify(details.mainCrops) : null,
          details.landSize || null,
          now,
          now
        ]
      );
    }
  } else if (user.role === 'expert') {
    const existingExpert = await queryOne('SELECT id FROM expert_profiles WHERE user_id = ?', [userId]);
    if (existingExpert) {
      await execute(
        `UPDATE expert_profiles 
         SET qualifications = COALESCE(?, qualifications),
             specialization = COALESCE(?, specialization),
             current_role_org = COALESCE(?, current_role_org),
             years_experience = COALESCE(?, years_experience),
             credentials = COALESCE(?, credentials),
             crop_expertise = COALESCE(?, crop_expertise),
             updated_at = ?
         WHERE user_id = ?`,
        [
          details.qualifications || null,
          details.specialization || null,
          details.currentRoleOrg || null,
          details.yearsExperience !== undefined ? details.yearsExperience : null,
          details.credentials || null,
          details.cropExpertise ? JSON.stringify(details.cropExpertise) : null,
          now,
          userId
        ]
      );
    }
  }

  await logAdminActivity({
    title: 'প্রোফাইল তথ্য আপডেট',
    description: `"${user.name}" (${user.role}) তার ব্যক্তিগত তথ্য হালনাগাদ করেছেন।`,
    category: user.role === 'farmer' ? 'farmer' : 'expert',
    level: 'info',
    actorName: actorName || user.name,
    targetName: user.name,
    targetId: user.id
  });

  return getUserById(userId);
}

function formatUserRecord(row: any) {
  let mainCrops: string[] = [];
  try {
    mainCrops = row.mainCrops ? JSON.parse(row.mainCrops) : [];
  } catch { }

  let cropExpertise: string[] = [];
  try {
    cropExpertise = row.cropExpertise ? JSON.parse(row.cropExpertise) : [];
  } catch { }

  return {
    id: row.id,
    name: row.name,
    username: row.username,
    phone: row.phone,
    email: row.email,
    role: row.role,
    accountStatus: row.accountStatus,
    status: row.expertStatus || (row.role === 'farmer' ? row.accountStatus : undefined),
    verificationStatus: row.expertStatus || 'pending',
    preferredLanguage: row.preferredLanguage,
    division: row.division,
    district: row.district,
    upazila: row.upazila,
    unionVillage: row.unionVillage,
    avatarUrl: row.avatarUrl,
    createdAt: row.createdAt,
    // Farmer specific
    farmDetails: row.farmDetails,
    mainCrops,
    landSize: row.landSize,
    // Expert specific
    qualifications: row.qualifications,
    specialization: row.specialization,
    currentRoleOrg: row.currentRoleOrg,
    yearsExperience: row.yearsExperience,
    credentials: row.credentials,
    cropExpertise,
    rejectionReason: row.rejectionReason,
    rating: row.rating ? parseFloat(row.rating) : 5.0,
    totalSolvedCases: row.totalSolvedCases || 0,
    expertProfile: row.role === 'expert' ? {
      verificationStatus: row.expertStatus || 'pending',
      status: row.expertStatus || 'pending',
      qualifications: row.qualifications,
      specialization: row.specialization,
      currentRoleOrg: row.currentRoleOrg,
      yearsExperience: row.yearsExperience,
      credentials: row.credentials,
      cropExpertise,
      rejectionReason: row.rejectionReason,
      rating: row.rating ? parseFloat(row.rating) : 5.0,
      totalSolvedCases: row.totalSolvedCases || 0
    } : undefined
  };
}

export async function changeUserPassword(userId: string, currentPasswordPlain: string, newPasswordPlain: string) {
  const user = await queryOne<{ id: string; name: string; password_hash: string }>(
    'SELECT id, name, password_hash FROM users WHERE id = ?',
    [userId]
  );
  if (!user) throw new Error('ব্যবহারকারী অ্যাকাউন্ট পাওয়া যায়নি।');

  const isValid = await comparePassword(currentPasswordPlain, user.password_hash);
  if (!isValid) {
    throw new Error('বর্তমান পাসওয়ার্ডটি সঠিক নয়।');
  }

  if (!newPasswordPlain || newPasswordPlain.length < 6) {
    throw new Error('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
  }

  const newHash = await hashPassword(newPasswordPlain);
  const now = new Date().toISOString();

  await execute('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [newHash, now, userId]);

  await logAdminActivity({
    title: 'পাসওয়ার্ড সফলভাবে পরিবর্তন',
    description: `ব্যবহারকারী "${user.name}" (${user.id}) নিজের অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করেছেন।`,
    category: 'auth',
    level: 'info',
    actorName: user.name,
    targetName: user.name,
    targetId: userId
  });

  return { success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।' };
}

