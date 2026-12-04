import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export interface CreateProblemDto {
  farmerId: string;
  cropName: string;
  cropId?: string;
  title: string;
  description: string;
  category: string;
  priority?: 'high' | 'medium' | 'normal';
  imageUrl?: string;
}

export interface ResolveProblemDto {
  problemId: string;
  expertId: string;
  diagnosis: string;
  advice: string;
  medicines?: Array<{ name: string; dose: string; times: string }>;
  preventionTips?: string;
  followUpDate?: string;
}

export async function getAllProblems(filter?: {
  status?: string;
  priority?: string;
  category?: string;
  farmerId?: string;
  expertId?: string;
  search?: string;
}) {
  let sql = `
    SELECT * FROM (
      SELECT 
        p.id, p.farmer_id as farmerId, p.crop_id as cropId, p.crop_name as cropName,
        p.title, p.description, p.category, p.status, p.priority, p.image_url as imageUrl,
        p.assigned_expert_id as assignedExpertId, p.solution_note as solutionNote,
        p.resolved_at as resolvedAt, p.submitted_at as submittedAt, p.updated_at as updatedAt,
        u.name as farmerName, u.phone as farmerPhone, u.district as farmerDistrict, u.upazila as farmerUpazila,
        exp.name as assignedExpertName,
        ep.specialization as assignedExpertSpecialization,
        (SELECT COUNT(*) FROM prescriptions pr WHERE pr.problem_id = p.id) as prescriptionCount,
        (SELECT pr.diagnosis FROM prescriptions pr WHERE pr.problem_id = p.id ORDER BY pr.created_at DESC LIMIT 1) as latestDiagnosis,
        (SELECT pr.advice FROM prescriptions pr WHERE pr.problem_id = p.id ORDER BY pr.created_at DESC LIMIT 1) as latestAdvice,
        (SELECT pr.created_at FROM prescriptions pr WHERE pr.problem_id = p.id ORDER BY pr.created_at DESC LIMIT 1) as latestPrescriptionDate,
        0 as isDiagnosisCase
      FROM problems p
      JOIN users u ON p.farmer_id = u.id
      LEFT JOIN users exp ON p.assigned_expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id

      UNION ALL

      SELECT
        dc.id, dc.farmer_id as farmerId, NULL as cropId, dc.crop_name as cropName,
        (dc.crop_name || ' - ' || dc.affected_part) as title,
        dc.symptoms_description as description,
        'pest-disease' as category,
        CASE 
          WHEN dc.status IN ('prescribed', 'resolved', 'closed') THEN 'resolved'
          WHEN dc.status IN ('in_review', 'info_requested', 'follow_up_submitted') THEN 'in-progress'
          ELSE 'new'
        END as status,
        'normal' as priority,
        (SELECT '/api/diagnosis/images/' || img.id FROM diagnosis_case_images img WHERE img.case_id = dc.id LIMIT 1) as imageUrl,
        dc.assigned_expert_id as assignedExpertId,
        (SELECT dp.confirmed_diagnosis FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id ORDER BY dp.version DESC LIMIT 1) as solutionNote,
        dc.resolved_at as resolvedAt,
        dc.created_at as submittedAt,
        dc.updated_at as updatedAt,
        u.name as farmerName, u.phone as farmerPhone, u.district as farmerDistrict, u.upazila as farmerUpazila,
        exp.name as assignedExpertName,
        ep.specialization as assignedExpertSpecialization,
        (SELECT COUNT(*) FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id) as prescriptionCount,
        (SELECT dp.confirmed_diagnosis FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id ORDER BY dp.version DESC LIMIT 1) as latestDiagnosis,
        (SELECT COALESCE(dp.cultural_management, dp.chemical_management, dp.additional_instructions) FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id ORDER BY dp.version DESC LIMIT 1) as latestAdvice,
        (SELECT dp.created_at FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id ORDER BY dp.version DESC LIMIT 1) as latestPrescriptionDate,
        1 as isDiagnosisCase
      FROM diagnosis_cases dc
      JOIN users u ON dc.farmer_id = u.id
      LEFT JOIN users exp ON dc.assigned_expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
    ) combined
    WHERE 1=1
  `;
  const params: any[] = [];

  if (filter?.status && filter.status !== 'all') {
    if (filter.status === 'in-progress' || filter.status === 'in_progress') {
      sql += " AND (combined.status = 'in-progress' OR combined.status = 'in_progress')";
    } else if (filter.status === 'pending') {
      sql += " AND (combined.status = 'new' OR combined.assignedExpertId IS NULL)";
    } else if (filter.status === 'answered') {
      sql += " AND (combined.prescriptionCount > 0 OR combined.solutionNote IS NOT NULL)";
    } else {
      sql += ' AND combined.status = ?';
      params.push(filter.status);
    }
  }

  if (filter?.priority && filter.priority !== 'all') {
    sql += ' AND combined.priority = ?';
    params.push(filter.priority);
  }

  if (filter?.category && filter.category !== 'all') {
    sql += ' AND (combined.category = ? OR combined.category = \'pest-disease\')';
    params.push(filter.category);
  }

  if (filter?.farmerId) {
    sql += ' AND combined.farmerId = ?';
    params.push(filter.farmerId);
  }

  if (filter?.expertId) {
    sql += ' AND combined.assignedExpertId = ?';
    params.push(filter.expertId);
  }

  if (filter?.search) {
    sql += ' AND (combined.title LIKE ? OR combined.description LIKE ? OR combined.cropName LIKE ? OR combined.farmerName LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY combined.submittedAt DESC';

  return query(sql, params);
}

export async function getProblemById(id: string) {
  const sql = `
    SELECT 
      p.id, p.farmer_id as farmerId, p.crop_id as cropId, p.crop_name as cropName,
      p.title, p.description, p.category, p.status, p.priority, p.image_url as imageUrl,
      p.assigned_expert_id as assignedExpertId, p.solution_note as solutionNote,
      p.resolved_at as resolvedAt, p.submitted_at as submittedAt, p.updated_at as updatedAt,
      u.name as farmerName, u.phone as farmerPhone, u.district as farmerDistrict, u.upazila as farmerUpazila,
      exp.name as assignedExpertName,
      ep.specialization as assignedExpertSpecialization,
      ep.current_role_org as assignedExpertOrganization
    FROM problems p
    JOIN users u ON p.farmer_id = u.id
    LEFT JOIN users exp ON p.assigned_expert_id = exp.id
    LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
    WHERE p.id = ?
  `;
  const problem = await queryOne<any>(sql, [id]);
  if (problem) {
    // Fetch timeline
    const timeline = await query(
      'SELECT id, action, actor, note, timestamp FROM problem_timeline WHERE problem_id = ? ORDER BY timestamp ASC',
      [id]
    );

    // Fetch prescriptions
    const prescriptions = await query(
      `SELECT rx.*, exp.name as expertName 
       FROM prescriptions rx 
       JOIN users exp ON rx.expert_id = exp.id 
       WHERE rx.problem_id = ? ORDER BY rx.created_at DESC`,
      [id]
    );

    const formattedPrescriptions = prescriptions.map((rx: any) => {
      let medicines = [];
      try {
        medicines = rx.medicines ? JSON.parse(rx.medicines) : [];
      } catch {}
      return {
        id: rx.id,
        problemId: rx.problem_id,
        expertId: rx.expert_id,
        expertName: rx.expertName,
        diagnosis: rx.diagnosis,
        advice: rx.advice,
        medicines,
        preventionTips: rx.prevention_tips,
        followUpDate: rx.follow_up_date,
        createdAt: rx.created_at
      };
    });

    return {
      ...problem,
      farmerLocation: [problem.farmerUpazila, problem.farmerDistrict].filter(Boolean).join(', ') || 'অনির্দিষ্ট',
      timeline,
      prescription: formattedPrescriptions[0] || null,
      prescriptions: formattedPrescriptions,
      isDiagnosisCase: 0
    };
  }

  // Fallback: check diagnosis_cases
  const dcSql = `
    SELECT 
      dc.id, dc.farmer_id as farmerId, NULL as cropId, dc.crop_name as cropName,
      (dc.crop_name || ' - ' || dc.affected_part) as title,
      dc.symptoms_description as description,
      'pest-disease' as category,
      CASE 
        WHEN dc.status IN ('prescribed', 'resolved', 'closed') THEN 'resolved'
        WHEN dc.status IN ('in_review', 'info_requested', 'follow_up_submitted') THEN 'in-progress'
        ELSE 'new'
      END as status,
      'normal' as priority,
      (SELECT '/api/diagnosis/images/' || img.id FROM diagnosis_case_images img WHERE img.case_id = dc.id LIMIT 1) as imageUrl,
      dc.assigned_expert_id as assignedExpertId,
      (SELECT dp.confirmed_diagnosis FROM diagnosis_prescriptions dp WHERE dp.case_id = dc.id ORDER BY dp.version DESC LIMIT 1) as solutionNote,
      dc.resolved_at as resolvedAt,
      dc.created_at as submittedAt,
      dc.updated_at as updatedAt,
      u.name as farmerName, u.phone as farmerPhone, u.district as farmerDistrict, u.upazila as farmerUpazila,
      exp.name as assignedExpertName,
      ep.specialization as assignedExpertSpecialization,
      ep.current_role_org as assignedExpertOrganization
    FROM diagnosis_cases dc
    JOIN users u ON dc.farmer_id = u.id
    LEFT JOIN users exp ON dc.assigned_expert_id = exp.id
    LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
    WHERE dc.id = ?
  `;
  const dc = await queryOne<any>(dcSql, [id]);
  if (!dc) return null;

  const events = await query<any>(
    'SELECT id, title as action, actor_role as actor, description as note, created_at as timestamp FROM diagnosis_events WHERE case_id = ? ORDER BY created_at ASC',
    [id]
  );

  const dPrescriptions = await query<any>(
    `SELECT dp.*, exp.name as expertName 
     FROM diagnosis_prescriptions dp 
     JOIN users exp ON dp.expert_id = exp.id 
     WHERE dp.case_id = ? ORDER BY dp.version DESC`,
    [id]
  );

  const formattedPrescriptions = dPrescriptions.map((rx: any) => {
    let medicines = [];
    try {
      medicines = rx.medicines ? JSON.parse(rx.medicines) : [];
    } catch {}
    return {
      id: rx.id,
      problemId: rx.case_id,
      caseId: rx.case_id,
      expertId: rx.expert_id,
      expertName: rx.expertName,
      diagnosis: rx.confirmed_diagnosis,
      advice: [rx.cultural_management, rx.chemical_management, rx.additional_instructions].filter(Boolean).join('\n'),
      medicines,
      preventionTips: rx.prevention_tips,
      followUpDate: rx.follow_up_date,
      createdAt: rx.created_at
    };
  });

  return {
    ...dc,
    farmerLocation: [dc.farmerUpazila, dc.farmerDistrict].filter(Boolean).join(', ') || 'অনির্দিষ্ট',
    timeline: events,
    prescription: formattedPrescriptions[0] || null,
    prescriptions: formattedPrescriptions,
    isDiagnosisCase: 1
  };
}

export async function createProblem(dto: CreateProblemDto) {
  const id = `prob-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO problems (id, farmer_id, crop_id, crop_name, title, description, category, status, priority, image_url, submitted_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, ?)`,
    [
      id,
      dto.farmerId,
      dto.cropId || null,
      dto.cropName,
      dto.title,
      dto.description,
      dto.category,
      dto.priority || 'normal',
      dto.imageUrl || null,
      now,
      now
    ]
  );

  // Add initial timeline entry
  await execute(
    `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [`pt-${id}-01`, id, 'কৃষক কর্তৃক সমস্যা দাখিল', 'কৃষক', 'মাঠের বিবরণ ও লক্ষণাদি জমা দেওয়া হয়েছে।', now]
  );

  // Notify active verified experts
  const experts = await query<{ id: string }>(
    `SELECT u.id FROM users u 
     JOIN expert_profiles ep ON u.id = ep.user_id 
     WHERE u.role = 'expert' AND u.account_status = 'active' AND ep.status = 'verified'`
  );
  for (const exp of experts) {
    const notifId = `notif-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    await execute(
      `INSERT INTO notifications (id, user_id, link, title, message, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at)
       VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        exp.id,
        `/dashboard/expert/requests/${id}`,
        `নতুন পরামর্শ অনুরোধ: ${dto.cropName}`,
        `কৃষক ${dto.cropName} ফসলের নতুন সমস্যা জমা দিয়েছেন: "${dto.title}"। পর্যালোচনা করে পরামর্শ দিন।`,
        now,
        now
      ]
    );
  }

  // Also broadcast to experts channel so any active expert sees it in their notification bar
  const broadcastNotifId = `notif-exp-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  await execute(
    `INSERT INTO notifications (id, user_id, link, title, message, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at)
     VALUES (?, NULL, ?, ?, ?, 'experts', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
    [
      broadcastNotifId,
      `/dashboard/expert/requests/${id}`,
      `নতুন পরামর্শ অনুরোধ: ${dto.cropName}`,
      `কৃষক ${dto.cropName} ফসলের নতুন সমস্যা জমা দিয়েছেন: "${dto.title}"। পর্যালোচনা করে পরামর্শ দিন।`,
      now,
      now
    ]
  );

  return getProblemById(id);
}

export async function assignExpertToProblem(
  problemId: string,
  expertId: string,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const problem = await getProblemById(problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const expert = await queryOne<{ id: string; name: string }>(
    'SELECT id, name FROM users WHERE id = ? AND role = \'expert\'',
    [expertId]
  );
  if (!expert) throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');

  const now = new Date().toISOString();

  if (problem.isDiagnosisCase) {
    await execute(
      "UPDATE diagnosis_cases SET assigned_expert_id = ?, status = 'in_review', accepted_at = ?, updated_at = ? WHERE id = ?",
      [expert.id, now, now, problemId]
    );
    await execute(
      `INSERT INTO diagnosis_events (id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at)
       VALUES (?, ?, 'case_assigned', 'বিশেষজ্ঞ দায়িত্ব অর্পণ', ?, ?, ?, 'admin', ?)`,
      [`de-${Date.now().toString(36)}`, problemId, `অ্যাডমিন কর্তৃক বিশেষজ্ঞ হিসেবে ${expert.name}-কে দায়িত্ব দেওয়া হয়েছে।`, expert.id, adminActorName, now]
    );
  } else {
    await execute(
      `UPDATE problems 
       SET assigned_expert_id = ?, status = 'in-progress', updated_at = ? 
       WHERE id = ?`,
      [expert.id, now, problemId]
    );
    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${problemId}-${Date.now().toString(36)}`,
        problemId,
        'বিশেষজ্ঞ নিয়োগ',
        adminActorName,
        `কৃষি বিশেষজ্ঞ হিসেবে ${expert.name}-কে দায়িত্ব দেওয়া হয়েছে।`,
        now
      ]
    );
  }

  await logAdminActivity({
    title: 'সমস্যায় বিশেষজ্ঞ নিয়োগ',
    description: `"${problem.title}" সমস্যায় কৃষি বিশেষজ্ঞ হিসেবে ${expert.name}-কে নিযুক্ত করা হয়েছে।`,
    category: 'expert',
    level: 'info',
    actorName: adminActorName,
    targetName: expert.name,
    targetId: problemId
  });

  return getProblemById(problemId);
}

export async function updateProblemStatus(
  problemId: string,
  status: 'new' | 'in-progress' | 'resolved',
  solutionNote?: string,
  actorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const problem = await getProblemById(problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const now = new Date().toISOString();

  if (problem.isDiagnosisCase) {
    const diagStatus = status === 'resolved' ? 'resolved' : (status === 'in-progress' ? 'in_review' : 'pending_expert');
    await execute(
      "UPDATE diagnosis_cases SET status = ?, resolved_at = ?, updated_at = ? WHERE id = ?",
      [diagStatus, status === 'resolved' ? now : null, now, problemId]
    );
    await execute(
      `INSERT INTO diagnosis_events (id, case_id, event_type, title, description, actor_role, created_at)
       VALUES (?, ?, 'status_change', ?, ?, 'admin', ?)`,
      [`de-${Date.now().toString(36)}`, problemId, `স্ট্যাটাস পরিবর্তন: ${status}`, solutionNote || `কেসের স্ট্যাটাস ${status} নির্ধারণ করা হয়েছে।`, now]
    );
  } else {
    await execute(
      `UPDATE problems 
       SET status = ?, solution_note = COALESCE(?, solution_note), resolved_at = ?, updated_at = ?
       WHERE id = ?`,
      [status, solutionNote || null, status === 'resolved' ? now : null, now, problemId]
    );
    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${problemId}-${Date.now().toString(36)}`,
        problemId,
        `স্ট্যাটাস পরিবর্তন: ${status}`,
        actorName,
        solutionNote || `সমস্যার স্ট্যাটাস ${status} নির্ধারণ করা হয়েছে।`,
        now
      ]
    );
  }

  return getProblemById(problemId);
}

export async function updateProblemPriority(
  problemId: string,
  priority: 'high' | 'medium' | 'normal',
  actorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const problem = await getProblemById(problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const now = new Date().toISOString();
  if (!problem.isDiagnosisCase) {
    await execute(
      'UPDATE problems SET priority = ?, updated_at = ? WHERE id = ?',
      [priority, now, problemId]
    );

    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${problemId}-${Date.now().toString(36)}`,
        problemId,
        `অগ্রাধিকার পরিবর্তন: ${priority}`,
        actorName,
        `অগ্রাধিকার ${priority} নির্ধারণ করা হয়েছে।`,
        now
      ]
    );
  }

  return getProblemById(problemId);
}

export async function providePrescription(dto: ResolveProblemDto) {
  const problem = await getProblemById(dto.problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const expert = await queryOne<{ id: string; name: string; status: string }>(
    `SELECT u.id, u.name, ep.status 
     FROM users u 
     LEFT JOIN expert_profiles ep ON u.id = ep.user_id 
     WHERE u.id = ? AND u.role = 'expert'`,
    [dto.expertId]
  );
  if (!expert) throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  if (expert.status !== 'verified') {
    throw new Error('আপনার বিশেষজ্ঞ অ্যাকাউন্টটি এখনো অনুমোদিত বা ভেরিফাইড নয়। শুধুমাত্র ভেরিফাইড বিশেষজ্ঞরা প্রেসক্রিপশন প্রদান করতে পারেন।');
  }

  const rxId = `rx-${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const isDiag = Boolean(problem.isDiagnosisCase);

  if (isDiag) {
    const prevVersions = await queryOne<{ max_ver: number | null }>(
      'SELECT MAX(version) as max_ver FROM diagnosis_prescriptions WHERE case_id = ?',
      [dto.problemId]
    );
    const nextVersion = (prevVersions?.max_ver || 0) + 1;
    const medicinesJson = dto.medicines && dto.medicines.length > 0 ? JSON.stringify(dto.medicines) : null;

    await execute(
      `INSERT INTO diagnosis_prescriptions (
        id, case_id, expert_id, version, confirmed_diagnosis, disease_category,
        observed_evidence, cultural_management, chemical_management, medicines,
        safety_precautions, prevention_tips, follow_up_date, additional_instructions, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'fungal', 'বিশেষজ্ঞ পর্যবেক্ষণ সম্পন্ন', ?, NULL, ?, 'সুরক্ষামূলক পোশাক ব্যবহার করুন', ?, ?, NULL, 'published', ?, ?)`,
      [
        rxId,
        dto.problemId,
        dto.expertId,
        nextVersion,
        dto.diagnosis.trim(),
        dto.advice.trim(),
        medicinesJson,
        dto.preventionTips || null,
        dto.followUpDate || null,
        now,
        now
      ]
    );

    await execute(
      "UPDATE diagnosis_cases SET status = 'prescribed', resolved_at = ?, updated_at = ? WHERE id = ?",
      [now, now, dto.problemId]
    );

    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'prescription_issued', ?, ?, ?, ?, 'expert', ?)`,
      [
        `de-${Date.now().toString(36)}`,
        dto.problemId,
        `ডিজিটাল প্রেসক্রিপশন প্রকাশ (সংস্করণ ${nextVersion})`,
        `বিশেষজ্ঞ ${expert.name} রোগ নির্ণয় চূড়ান্ত করে প্রেসক্রিপশন জারি করেছেন: ${dto.diagnosis}`,
        dto.expertId,
        expert.name,
        now
      ]
    );
  } else {
    // Insert prescription into prescriptions
    await execute(
      `INSERT INTO prescriptions (id, problem_id, expert_id, diagnosis, advice, medicines, prevention_tips, follow_up_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        rxId,
        dto.problemId,
        dto.expertId,
        dto.diagnosis,
        dto.advice,
        dto.medicines ? JSON.stringify(dto.medicines) : null,
        dto.preventionTips || null,
        dto.followUpDate || null,
        now,
        now
      ]
    );

    await execute(
      `UPDATE problems 
       SET status = 'resolved', solution_note = ?, resolved_at = ?, updated_at = ?
       WHERE id = ?`,
      [dto.advice, now, now, dto.problemId]
    );

    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${dto.problemId}-${Date.now().toString(36)}`,
        dto.problemId,
        'ডিজিটাল প্রেসক্রিপশন ও সমাধান প্রদান',
        expert.name,
        `রোগ নির্ণয়: ${dto.diagnosis}। পরামর্শ প্রদান করা হয়েছে।`,
        now
      ]
    );
  }

  // Increment expert solved cases count
  await execute(
    'UPDATE expert_profiles SET total_solved_cases = total_solved_cases + 1, updated_at = ? WHERE user_id = ?',
    [now, dto.expertId]
  );

  // Send direct notification to farmer
  const notifId = `notif-${Date.now().toString(36)}`;
  const notifLink = isDiag
    ? `/dashboard/farmer/diagnosis/${dto.problemId}/prescription`
    : `/dashboard/farmer/expert-advice?tab=prescriptions`;

  await execute(
    `INSERT INTO notifications (id, user_id, link, title, message, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at)
     VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
    [
      notifId,
      problem.farmerId,
      notifLink,
      `আপনার ফসলের প্রেসক্রিপশন প্রস্তুত: ${problem.cropName}`,
      `বিশেষজ্ঞ ${expert.name} আপনার ${problem.cropName} ফসলের সমস্যার জন্য ডিজিটাল প্রেসক্রিপশন ও সমাধান দিয়েছেন।`,
      now,
      now
    ]
  );

  await logAdminActivity({
    title: 'বিশেষজ্ঞ সমাধান ও প্রেসক্রিপশন দাখিল',
    description: `"${problem.title}" সমস্যার সমাধান করে প্রেসক্রিপশন দাখিল করেছেন ${expert.name}।`,
    category: 'expert',
    level: 'success',
    actorName: expert.name,
    targetName: problem.title,
    targetId: problem.id
  });

  return getProblemById(dto.problemId);
}

export async function getFarmerPrescriptions(farmerId: string, filter?: { search?: string; cropName?: string }) {
  let sql = `
    SELECT * FROM (
      SELECT 
        rx.id,
        rx.problem_id as problemId,
        rx.problem_id as caseId,
        rx.expert_id as expertId,
        rx.diagnosis,
        rx.advice,
        rx.medicines,
        rx.prevention_tips as preventionTips,
        rx.follow_up_date as followUpDate,
        NULL as safetyPrecautions,
        NULL as preHarvestInterval,
        rx.created_at as createdAt,
        rx.updated_at as updatedAt,
        p.crop_name as cropName,
        p.title as problemTitle,
        p.category as problemCategory,
        p.status as problemStatus,
        p.image_url as problemImageUrl,
        p.submitted_at as problemSubmittedAt,
        exp.name as expertName,
        exp.phone as expertPhone,
        exp.avatar_url as expertAvatar,
        ep.specialization as expertSpecialization,
        ep.qualifications as expertQualifications,
        ep.current_role_org as expertOrg,
        ep.rating as expertRating,
        0 as isDiagnosisCase
      FROM prescriptions rx
      JOIN problems p ON rx.problem_id = p.id
      JOIN users exp ON rx.expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
      WHERE p.farmer_id = ?

      UNION ALL

      SELECT
        dp.id,
        dp.case_id as problemId,
        dp.case_id as caseId,
        dp.expert_id as expertId,
        dp.confirmed_diagnosis as diagnosis,
        TRIM(
          COALESCE(dp.cultural_management, '') || 
          CASE WHEN dp.chemical_management IS NOT NULL AND dp.chemical_management != '' THEN '\n\nরাসায়নিক বালাই ব্যবস্থাপনা:\n' || dp.chemical_management ELSE '' END ||
          CASE WHEN dp.additional_instructions IS NOT NULL AND dp.additional_instructions != '' THEN '\n\nবিশেষ নির্দেশনা:\n' || dp.additional_instructions ELSE '' END
        ) as advice,
        dp.medicines,
        dp.prevention_tips as preventionTips,
        dp.follow_up_date as followUpDate,
        dp.safety_precautions as safetyPrecautions,
        dp.pre_harvest_interval as preHarvestInterval,
        dp.created_at as createdAt,
        dp.updated_at as updatedAt,
        dc.crop_name as cropName,
        (dc.crop_name || ' - ' || dc.affected_part) as problemTitle,
        'pest-disease' as problemCategory,
        CASE WHEN dc.status IN ('prescribed', 'resolved') THEN 'resolved' ELSE 'in-progress' END as problemStatus,
        (SELECT '/api/diagnosis/images/' || img.id FROM diagnosis_case_images img WHERE img.case_id = dc.id LIMIT 1) as problemImageUrl,
        dc.created_at as problemSubmittedAt,
        exp.name as expertName,
        exp.phone as expertPhone,
        exp.avatar_url as expertAvatar,
        ep.specialization as expertSpecialization,
        ep.qualifications as expertQualifications,
        ep.current_role_org as expertOrg,
        ep.rating as expertRating,
        1 as isDiagnosisCase
      FROM diagnosis_prescriptions dp
      JOIN diagnosis_cases dc ON dp.case_id = dc.id
      JOIN users exp ON dp.expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
      WHERE dc.farmer_id = ?
    ) combined
    WHERE 1=1
  `;
  const params: any[] = [farmerId, farmerId];

  if (filter?.cropName && filter.cropName !== 'all') {
    sql += ' AND combined.cropName = ?';
    params.push(filter.cropName);
  }

  if (filter?.search) {
    sql += ' AND (combined.problemTitle LIKE ? OR combined.cropName LIKE ? OR combined.diagnosis LIKE ? OR combined.advice LIKE ? OR combined.expertName LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term, term);
  }

  sql += ' ORDER BY combined.createdAt DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => {
    let medicines = [];
    try {
      medicines = r.medicines ? JSON.parse(r.medicines) : [];
    } catch {}
    return {
      id: r.id,
      problemId: r.problemId,
      caseId: r.caseId,
      expertId: r.expertId,
      expertName: r.expertName,
      expertPhone: r.expertPhone,
      expertAvatar: r.expertAvatar,
      expertSpecialization: r.expertSpecialization,
      expertQualifications: r.expertQualifications,
      expertOrg: r.expertOrg,
      expertRating: r.expertRating,
      cropName: r.cropName,
      problemTitle: r.problemTitle,
      problemCategory: r.problemCategory,
      problemStatus: r.problemStatus,
      problemImageUrl: r.problemImageUrl,
      problemSubmittedAt: r.problemSubmittedAt,
      diagnosis: r.diagnosis,
      advice: r.advice,
      medicines,
      preventionTips: r.preventionTips,
      followUpDate: r.followUpDate,
      safetyPrecautions: r.safetyPrecautions || null,
      preHarvestInterval: r.preHarvestInterval || null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      isDiagnosisCase: r.isDiagnosisCase
    };
  });
}

export async function acceptProblem(problemId: string, expertId: string) {
  const problem = await getProblemById(problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const expert = await queryOne<{ id: string; name: string; status: string }>(
    `SELECT u.id, u.name, ep.status 
     FROM users u 
     LEFT JOIN expert_profiles ep ON u.id = ep.user_id 
     WHERE u.id = ? AND u.role = 'expert'`,
    [expertId]
  );
  if (!expert) throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  if (expert.status !== 'verified') {
    throw new Error('আপনার বিশেষজ্ঞ অ্যাকাউন্টটি এখনো অনুমোদিত বা ভেরিফাইড নয়। শুধুমাত্র ভেরিফাইড বিশেষজ্ঞরা অনুরোধ গ্রহণ করতে পারেন।');
  }

  const now = new Date().toISOString();

  if (problem.isDiagnosisCase) {
    await execute(
      "UPDATE diagnosis_cases SET assigned_expert_id = ?, status = 'in_review', accepted_at = ?, updated_at = ? WHERE id = ?",
      [expert.id, now, now, problemId]
    );
    await execute(
      `INSERT INTO diagnosis_events (id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at)
       VALUES (?, ?, 'case_accepted', 'পরামর্শ অনুরোধ গ্রহণ', ?, ?, ?, 'expert', ?)`,
      [`de-${Date.now().toString(36)}`, problemId, `বিশেষজ্ঞ ${expert.name} পরামর্শ অনুরোধটি গ্রহণ করেছেন এবং সমাধান প্রস্তুত করছেন।`, expert.id, expert.name, now]
    );
  } else {
    await execute(
      `UPDATE problems 
       SET assigned_expert_id = ?, status = 'in-progress', updated_at = ? 
       WHERE id = ?`,
      [expert.id, now, problemId]
    );

    // Add timeline entry
    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${problemId}-${Date.now().toString(36)}`,
        problemId,
        'পরামর্শ অনুরোধ গ্রহণ',
        expert.name,
        `বিশেষজ্ঞ ${expert.name} পরামর্শ অনুরোধটি গ্রহণ করেছেন এবং সমাধান প্রস্তুত করছেন।`,
        now
      ]
    );
  }

  // Send direct notification to farmer about case acceptance
  const acceptNotifId = `notif-${Date.now().toString(36)}`;
  await execute(
    `INSERT INTO notifications (id, user_id, link, title, message, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at)
     VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
    [
      acceptNotifId,
      problem.farmerId,
      `/dashboard/farmer/problems/${problemId}`,
      `পরামর্শ অনুরোধ গৃহীত হয়েছে: ${problem.cropName}`,
      `বিশেষজ্ঞ ${expert.name} আপনার ${problem.cropName} ফসলের সমস্যার অনুরোধটি গ্রহণ করেছেন এবং পর্যালোচনা করছেন।`,
      now,
      now
    ]
  );

  return getProblemById(problemId);
}

export async function submitFeedback(
  problemId: string,
  expertId: string,
  feedbackText: string,
  needMoreInfo: boolean = false
) {
  const problem = await getProblemById(problemId);
  if (!problem) throw new Error('সমস্যা পাওয়া যায়নি।');

  const expert = await queryOne<{ id: string; name: string; status: string }>(
    `SELECT u.id, u.name, ep.status 
     FROM users u 
     LEFT JOIN expert_profiles ep ON u.id = ep.user_id 
     WHERE u.id = ? AND u.role = 'expert'`,
    [expertId]
  );
  if (!expert) throw new Error('বিশেষজ্ঞ অ্যাকাউন্ট পাওয়া যায়নি।');
  if (expert.status !== 'verified') {
    throw new Error('শুধুমাত্র ভেরিফাইড বিশেষজ্ঞরা মতামত প্রদান করতে পারেন।');
  }

  const now = new Date().toISOString();
  const actionTitle = needMoreInfo ? 'অতিরিক্ত তথ্য চাওয়া হয়েছে' : 'বিশেষজ্ঞ মতামত প্রদান';

  if (problem.isDiagnosisCase) {
    await execute(
      "UPDATE diagnosis_cases SET assigned_expert_id = ?, status = 'in_review', updated_at = ? WHERE id = ?",
      [expert.id, now, problemId]
    );
    await execute(
      `INSERT INTO diagnosis_expert_notes (id, case_id, expert_id, note, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [`den-${Date.now().toString(36)}`, problemId, expert.id, feedbackText, now]
    );
    await execute(
      `INSERT INTO diagnosis_events (id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at)
       VALUES (?, ?, 'expert_feedback', ?, ?, ?, ?, 'expert', ?)`,
      [`de-${Date.now().toString(36)}`, problemId, actionTitle, feedbackText, expert.id, expert.name, now]
    );
  } else {
    await execute(
      `UPDATE problems 
       SET assigned_expert_id = ?, status = 'in-progress', solution_note = ?, updated_at = ? 
       WHERE id = ?`,
      [expert.id, feedbackText, now, problemId]
    );

    // Add timeline entry
    await execute(
      `INSERT INTO problem_timeline (id, problem_id, action, actor, note, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `pt-${problemId}-${Date.now().toString(36)}`,
        problemId,
        actionTitle,
        expert.name,
        feedbackText,
        now
      ]
    );
  }

  // Notify farmer
  const notifId = `notif-${Date.now().toString(36)}`;
  const notifLink = problem.isDiagnosisCase
    ? `/dashboard/farmer/diagnosis/${problemId}`
    : `/dashboard/farmer/problems/${problemId}`;

  await execute(
    `INSERT INTO notifications (id, user_id, link, title, message, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at)
     VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
    [
      notifId,
      problem.farmerId,
      notifLink,
      `বিশেষজ্ঞের মতামত: ${problem.cropName} ফসল`,
      `বিশেষজ্ঞ ${expert.name} আপনার ${problem.cropName} ফসলের সমস্যার বিষয়ে মতামত ও নির্দেশনা দিয়েছেন: "${feedbackText.slice(0, 80)}..."`,
      now,
      now
    ]
  );

  return getProblemById(problemId);
}

export async function getExpertPrescriptions(expertId?: string, filter?: { search?: string; cropName?: string }) {
  let sql = `
    SELECT * FROM (
      SELECT 
        rx.id,
        rx.problem_id as problemId,
        rx.problem_id as caseId,
        rx.expert_id as expertId,
        rx.diagnosis,
        rx.advice,
        rx.medicines,
        rx.prevention_tips as preventionTips,
        rx.follow_up_date as followUpDate,
        NULL as safetyPrecautions,
        NULL as preHarvestInterval,
        rx.created_at as createdAt,
        rx.updated_at as updatedAt,
        p.crop_name as cropName,
        p.title as problemTitle,
        p.category as problemCategory,
        p.status as problemStatus,
        p.priority as problemPriority,
        p.image_url as problemImageUrl,
        p.submitted_at as problemSubmittedAt,
        u.name as farmerName,
        u.phone as farmerPhone,
        u.district as farmerDistrict,
        u.upazila as farmerUpazila,
        exp.name as expertName,
        exp.phone as expertPhone,
        exp.avatar_url as expertAvatar,
        ep.specialization as expertSpecialization,
        ep.qualifications as expertQualifications,
        ep.current_role_org as expertOrg,
        ep.rating as expertRating,
        0 as isDiagnosisCase
      FROM prescriptions rx
      JOIN problems p ON rx.problem_id = p.id
      JOIN users u ON p.farmer_id = u.id
      JOIN users exp ON rx.expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id

      UNION ALL

      SELECT
        dp.id,
        dp.case_id as problemId,
        dp.case_id as caseId,
        dp.expert_id as expertId,
        dp.confirmed_diagnosis as diagnosis,
        TRIM(
          COALESCE(dp.cultural_management, '') || 
          CASE WHEN dp.chemical_management IS NOT NULL AND dp.chemical_management != '' THEN '\n\nরাসায়নিক বালাই ব্যবস্থাপনা:\n' || dp.chemical_management ELSE '' END ||
          CASE WHEN dp.additional_instructions IS NOT NULL AND dp.additional_instructions != '' THEN '\n\nবিশেষ নির্দেশনা:\n' || dp.additional_instructions ELSE '' END
        ) as advice,
        dp.medicines,
        dp.prevention_tips as preventionTips,
        dp.follow_up_date as followUpDate,
        dp.safety_precautions as safetyPrecautions,
        dp.pre_harvest_interval as preHarvestInterval,
        dp.created_at as createdAt,
        dp.updated_at as updatedAt,
        dc.crop_name as cropName,
        (dc.crop_name || ' - ' || dc.affected_part) as problemTitle,
        'pest-disease' as problemCategory,
        CASE WHEN dc.status IN ('prescribed', 'resolved') THEN 'resolved' ELSE 'in-progress' END as problemStatus,
        'normal' as problemPriority,
        (SELECT '/api/diagnosis/images/' || img.id FROM diagnosis_case_images img WHERE img.case_id = dc.id LIMIT 1) as problemImageUrl,
        dc.created_at as problemSubmittedAt,
        u.name as farmerName,
        u.phone as farmerPhone,
        u.district as farmerDistrict,
        u.upazila as farmerUpazila,
        exp.name as expertName,
        exp.phone as expertPhone,
        exp.avatar_url as expertAvatar,
        ep.specialization as expertSpecialization,
        ep.qualifications as expertQualifications,
        ep.current_role_org as expertOrg,
        ep.rating as expertRating,
        1 as isDiagnosisCase
      FROM diagnosis_prescriptions dp
      JOIN diagnosis_cases dc ON dp.case_id = dc.id
      JOIN users u ON dc.farmer_id = u.id
      JOIN users exp ON dp.expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
    ) combined
    WHERE 1=1
  `;
  const params: any[] = [];

  if (expertId) {
    sql += ' AND combined.expertId = ?';
    params.push(expertId);
  }

  if (filter?.cropName && filter.cropName !== 'all') {
    sql += ' AND combined.cropName = ?';
    params.push(filter.cropName);
  }

  if (filter?.search) {
    sql += ' AND (combined.problemTitle LIKE ? OR combined.cropName LIKE ? OR combined.diagnosis LIKE ? OR combined.advice LIKE ? OR combined.farmerName LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term, term);
  }

  sql += ' ORDER BY combined.createdAt DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => {
    let medicines = [];
    try {
      medicines = r.medicines ? JSON.parse(r.medicines) : [];
    } catch {}
    return {
      id: r.id,
      problemId: r.problemId,
      caseId: r.caseId,
      expertId: r.expertId,
      expertName: r.expertName,
      expertPhone: r.expertPhone,
      expertAvatar: r.expertAvatar,
      expertSpecialization: r.expertSpecialization,
      expertQualifications: r.expertQualifications,
      expertOrg: r.expertOrg,
      expertRating: r.expertRating,
      farmerName: r.farmerName,
      farmerPhone: r.farmerPhone,
      farmerLocation: [r.farmerUpazila, r.farmerDistrict].filter(Boolean).join(', ') || 'অনির্দিষ্ট',
      cropName: r.cropName,
      problemTitle: r.problemTitle,
      problemCategory: r.problemCategory,
      problemStatus: r.problemStatus,
      problemPriority: r.problemPriority,
      problemImageUrl: r.problemImageUrl,
      problemSubmittedAt: r.problemSubmittedAt,
      diagnosis: r.diagnosis,
      advice: r.advice,
      medicines,
      preventionTips: r.preventionTips,
      followUpDate: r.followUpDate,
      safetyPrecautions: r.safetyPrecautions || null,
      preHarvestInterval: r.preHarvestInterval || null,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      isDiagnosisCase: r.isDiagnosisCase
    };
  });
}
