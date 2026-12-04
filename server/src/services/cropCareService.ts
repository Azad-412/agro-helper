import { query, queryOne, execute } from '../database/connection.js';

export interface CropCareActivityDto {
  id?: string;
  farmerId: string;
  cropName: string;
  activityType: 'irrigation' | 'fertilizer' | 'protection' | 'inspection' | 'weed_management' | 'harvest' | 'general_task';
  title: string;
  description?: string;
  scheduledDate: string;
  scheduledTime?: string;
  completedDate?: string;
  status?: 'pending' | 'in-progress' | 'completed' | 'overdue' | 'cancelled';
  priority?: 'high' | 'medium' | 'normal';
  irrigationMethod?: string;
  waterAmount?: string;
  durationMinutes?: number;
  fertilizerName?: string;
  recommendedAmount?: string;
  appliedAmount?: string;
  fertilizerUnit?: string;
  pestOrDiseaseName?: string;
  riskLevel?: 'low' | 'medium' | 'high';
  preventionNotes?: string;
  observationNotes?: string;
  plotName?: string;
  notes?: string;
}

const mapRowToDto = (row: any) => ({
  id: row.id,
  farmerId: row.farmer_id,
  cropName: row.crop_name,
  activityType: row.activity_type,
  title: row.title,
  description: row.description,
  scheduledDate: row.scheduled_date,
  scheduledTime: row.scheduled_time,
  completedDate: row.completed_date,
  status: row.status,
  priority: row.priority,
  irrigationMethod: row.irrigation_method,
  waterAmount: row.water_amount,
  durationMinutes: row.duration_minutes,
  fertilizerName: row.fertilizer_name,
  recommendedAmount: row.recommended_amount,
  appliedAmount: row.applied_amount,
  fertilizerUnit: row.fertilizer_unit,
  pestOrDiseaseName: row.pest_or_disease_name,
  riskLevel: row.risk_level,
  preventionNotes: row.prevention_notes,
  observationNotes: row.observation_notes,
  plotName: row.plot_name,
  notes: row.notes,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

export async function getAllActivities(filter: {
  farmerId: string;
  cropName?: string;
  activityType?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}) {
  const today = new Date().toISOString().split('T')[0];

  // Auto-flag overdue pending activities
  await execute(
    `UPDATE crop_care_activities 
     SET status = 'overdue', updated_at = CURRENT_TIMESTAMP 
     WHERE farmer_id = ? AND status = 'pending' AND scheduled_date < ?`,
    [filter.farmerId, today]
  );

  let sql = `
    SELECT * FROM crop_care_activities
    WHERE farmer_id = ?
  `;
  const params: any[] = [filter.farmerId];

  if (filter.cropName && filter.cropName !== 'all') {
    sql += ' AND crop_name = ?';
    params.push(filter.cropName);
  }

  if (filter.activityType && filter.activityType !== 'all') {
    sql += ' AND activity_type = ?';
    params.push(filter.activityType);
  }

  if (filter.status && filter.status !== 'all') {
    if (filter.status === 'pending_or_overdue') {
      sql += " AND (status = 'pending' OR status = 'overdue')";
    } else {
      sql += ' AND status = ?';
      params.push(filter.status);
    }
  }

  if (filter.dateFrom) {
    sql += ' AND scheduled_date >= ?';
    params.push(filter.dateFrom);
  }

  if (filter.dateTo) {
    sql += ' AND scheduled_date <= ?';
    params.push(filter.dateTo);
  }

  if (filter.search && filter.search.trim()) {
    sql += ' AND (title LIKE ? OR description LIKE ? OR crop_name LIKE ? OR fertilizer_name LIKE ? OR pest_or_disease_name LIKE ?)';
    const term = `%${filter.search.trim()}%`;
    params.push(term, term, term, term, term);
  }

  sql += ' ORDER BY scheduled_date ASC, priority DESC, created_at DESC';

  const rows = await query(sql, params);
  return rows.map(mapRowToDto);
}

export async function getStats(farmerId: string, cropName?: string) {
  const today = new Date().toISOString().split('T')[0];

  // Auto-flag overdue pending activities
  await execute(
    `UPDATE crop_care_activities 
     SET status = 'overdue', updated_at = CURRENT_TIMESTAMP 
     WHERE farmer_id = ? AND status = 'pending' AND scheduled_date < ?`,
    [farmerId, today]
  );

  let cropCondition = '';
  const params: any[] = [farmerId];
  if (cropName && cropName !== 'all') {
    cropCondition = ' AND crop_name = ?';
    params.push(cropName);
  }

  const rows = await query(
    `SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN scheduled_date = ? AND status != 'cancelled' THEN 1 ELSE 0 END) as todayCount,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completedCount,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingCount,
      SUM(CASE WHEN status = 'overdue' THEN 1 ELSE 0 END) as overdueCount,
      SUM(CASE WHEN status = 'in-progress' THEN 1 ELSE 0 END) as inProgressCount
     FROM crop_care_activities
     WHERE farmer_id = ? ${cropCondition}`,
    [today, ...params]
  );

  const stat: any = rows[0] || {};
  return {
    total: Number(stat.total || 0),
    todayCount: Number(stat.todayCount || 0),
    completedCount: Number(stat.completedCount || 0),
    pendingCount: Number(stat.pendingCount || 0),
    overdueCount: Number(stat.overdueCount || 0),
    inProgressCount: Number(stat.inProgressCount || 0)
  };
}

export async function getActivityById(id: string, farmerId: string) {
  const row = await queryOne<any>(
    'SELECT * FROM crop_care_activities WHERE id = ? AND farmer_id = ?',
    [id, farmerId]
  );
  if (!row) return null;
  return mapRowToDto(row);
}

export async function createActivity(dto: CropCareActivityDto) {
  const id = `act-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  const now = new Date().toISOString();
  const today = now.split('T')[0];

  let initialStatus = dto.status || 'pending';
  if (initialStatus === 'pending' && dto.scheduledDate < today) {
    initialStatus = 'overdue';
  }

  await execute(
    `INSERT INTO crop_care_activities (
      id, farmer_id, crop_name, activity_type, title, description,
      scheduled_date, scheduled_time, completed_date, status, priority,
      irrigation_method, water_amount, duration_minutes,
      fertilizer_name, recommended_amount, applied_amount, fertilizer_unit,
      pest_or_disease_name, risk_level, prevention_notes, observation_notes,
      plot_name, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      dto.farmerId,
      dto.cropName,
      dto.activityType,
      dto.title,
      dto.description || null,
      dto.scheduledDate,
      dto.scheduledTime || null,
      dto.completedDate || null,
      initialStatus,
      dto.priority || 'normal',
      dto.irrigationMethod || null,
      dto.waterAmount || null,
      dto.durationMinutes || null,
      dto.fertilizerName || null,
      dto.recommendedAmount || null,
      dto.appliedAmount || null,
      dto.fertilizerUnit || null,
      dto.pestOrDiseaseName || null,
      dto.riskLevel || null,
      dto.preventionNotes || null,
      dto.observationNotes || null,
      dto.plotName || null,
      dto.notes || null,
      now,
      now
    ]
  );

  // If activity is today or high priority, insert a helpful notification for the farmer
  if (dto.scheduledDate === today || dto.priority === 'high') {
    const notifId = `notif-${Date.now().toString(36)}`;
    await execute(
      `INSERT INTO notifications (id, title, message, recipient_type, type, status, is_read, sent_at)
       VALUES (?, ?, ?, 'farmers', 'advisory', 'sent', 0, ?)`,
      [
        notifId,
        `আজকের কৃষি করণীয়: ${dto.title}`,
        `${dto.cropName} ফসলের জন্য "${dto.title}" নির্ধারিত রয়েছে। সময়মতো সম্পন্ন করুন।`,
        now
      ]
    ).catch(() => {});
  }

  return getActivityById(id, dto.farmerId);
}

export async function updateActivity(id: string, farmerId: string, dto: Partial<CropCareActivityDto>) {
  const existing = await getActivityById(id, farmerId);
  if (!existing) {
    throw new Error('কার্যক্রমটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।');
  }

  const now = new Date().toISOString();
  const scheduledDate = dto.scheduledDate || existing.scheduledDate;
  const today = now.split('T')[0];

  let status = dto.status || existing.status;
  if (status === 'pending' && scheduledDate < today) {
    status = 'overdue';
  }

  await execute(
    `UPDATE crop_care_activities SET
      crop_name = COALESCE(?, crop_name),
      activity_type = COALESCE(?, activity_type),
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      scheduled_date = COALESCE(?, scheduled_date),
      scheduled_time = COALESCE(?, scheduled_time),
      status = ?,
      priority = COALESCE(?, priority),
      irrigation_method = COALESCE(?, irrigation_method),
      water_amount = COALESCE(?, water_amount),
      duration_minutes = COALESCE(?, duration_minutes),
      fertilizer_name = COALESCE(?, fertilizer_name),
      recommended_amount = COALESCE(?, recommended_amount),
      applied_amount = COALESCE(?, applied_amount),
      fertilizer_unit = COALESCE(?, fertilizer_unit),
      pest_or_disease_name = COALESCE(?, pest_or_disease_name),
      risk_level = COALESCE(?, risk_level),
      prevention_notes = COALESCE(?, prevention_notes),
      observation_notes = COALESCE(?, observation_notes),
      plot_name = COALESCE(?, plot_name),
      notes = COALESCE(?, notes),
      updated_at = ?
    WHERE id = ? AND farmer_id = ?`,
    [
      dto.cropName || null,
      dto.activityType || null,
      dto.title || null,
      dto.description || null,
      dto.scheduledDate || null,
      dto.scheduledTime || null,
      status,
      dto.priority || null,
      dto.irrigationMethod || null,
      dto.waterAmount || null,
      dto.durationMinutes || null,
      dto.fertilizerName || null,
      dto.recommendedAmount || null,
      dto.appliedAmount || null,
      dto.fertilizerUnit || null,
      dto.pestOrDiseaseName || null,
      dto.riskLevel || null,
      dto.preventionNotes || null,
      dto.observationNotes || null,
      dto.plotName || null,
      dto.notes || null,
      now,
      id,
      farmerId
    ]
  );

  return getActivityById(id, farmerId);
}

export async function updateActivityStatus(
  id: string,
  farmerId: string,
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled',
  completionNotes?: string
) {
  const existing = await getActivityById(id, farmerId);
  if (!existing) {
    throw new Error('কার্যক্রমটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।');
  }

  const now = new Date().toISOString();
  const completedDate = status === 'completed' ? now : null;
  const cNotes = completionNotes || null;

  await execute(
    `UPDATE crop_care_activities SET
      status = ?,
      completed_date = ?,
      notes = CASE WHEN ? IS NOT NULL AND ? != '' THEN ? ELSE notes END,
      updated_at = ?
     WHERE id = ? AND farmer_id = ?`,
    [status, completedDate, cNotes, cNotes, cNotes, now, id, farmerId]
  );

  return getActivityById(id, farmerId);
}

export async function deleteActivity(id: string, farmerId: string) {
  const existing = await getActivityById(id, farmerId);
  if (!existing) {
    throw new Error('কার্যক্রমটি পাওয়া যায়নি বা আপনার দেখার অনুমতি নেই।');
  }

  await execute(
    'DELETE FROM crop_care_activities WHERE id = ? AND farmer_id = ?',
    [id, farmerId]
  );

  return { success: true, deletedId: id };
}
