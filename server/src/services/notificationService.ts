import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export async function getAllNotifications(filter?: {
  type?: string;
  recipientType?: string;
  search?: string;
  userId?: string;
  userRole?: string;
}) {
  let sql = 'SELECT * FROM notifications WHERE 1=1';
  const params: any[] = [];

  if (filter?.userId && filter?.userRole && filter.userRole !== 'admin') {
    const rolePlural = filter.userRole === 'farmer' ? 'farmers' : (filter.userRole === 'expert' ? 'experts' : filter.userRole);
    sql += ` AND (user_id = ? OR recipient_type IN ('all', ?))`;
    params.push(filter.userId, rolePlural);
  }

  if (filter?.type && filter.type !== 'all') {
    sql += ' AND type = ?';
    params.push(filter.type);
  }

  if (filter?.recipientType && filter.recipientType !== 'all') {
    sql += ' AND recipient_type = ?';
    params.push(filter.recipientType);
  }

  if (filter?.search) {
    sql += ' AND (title LIKE ? OR message LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY created_at DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => ({
    id: r.id,
    userId: r.user_id,
    link: r.link,
    title: r.title,
    message: r.message,
    recipientType: r.recipient_type,
    type: r.type,
    status: r.status,
    isRead: Boolean(r.is_read),
    sentAt: r.sent_at,
    scheduledFor: r.scheduled_for,
    deliveryCount: r.delivery_count,
    successRate: r.success_rate,
    createdAt: r.created_at
  }));
}

export async function createNotification(
  data: {
    title: string;
    message: string;
    recipientType: string;
    type: string;
    scheduledFor?: string;
  },
  isImmediateSend: boolean = true,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const id = `notif-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  let estCount = 0;
  if (data.recipientType === 'all') estCount = 5200;
  else if (data.recipientType === 'farmers') estCount = 2500;
  else if (data.recipientType === 'experts') estCount = 50;
  else estCount = 1;

  await execute(
    `INSERT INTO notifications (id, title, message, recipient_type, type, status, is_read, sent_at, scheduled_for, delivery_count, success_rate, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
    [
      id,
      data.title,
      data.message,
      data.recipientType,
      data.type,
      isImmediateSend ? 'sent' : 'scheduled',
      isImmediateSend ? now : null,
      isImmediateSend ? null : data.scheduledFor || null,
      isImmediateSend ? estCount : 0,
      isImmediateSend ? '৯৯.৫%' : 'অপেক্ষমাণ',
      now
    ]
  );

  await logAdminActivity({
    title: isImmediateSend ? 'নতুন পুশ নোটিফিকেশন পাঠানো হয়েছে' : 'নোটিফিকেশন শিডিউল করা হয়েছে',
    description: `"${data.title}" বার্তাটি ${data.recipientType} বরাবর সফলভাবে পাঠানো হয়েছে।`,
    category: 'notification',
    level: isImmediateSend ? 'success' : 'info',
    actorName: adminActorName,
    targetName: data.title,
    targetId: id
  });

  return queryOne('SELECT * FROM notifications WHERE id = ?', [id]);
}

export async function markAsRead(id: string) {
  const notif = await queryOne('SELECT id FROM notifications WHERE id = ?', [id]);
  if (!notif) throw new Error('নোটিফিকেশন পাওয়া যায়নি।');
  await execute('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
  return { success: true, id };
}

export async function markAsUnread(id: string) {
  const notif = await queryOne('SELECT id FROM notifications WHERE id = ?', [id]);
  if (!notif) throw new Error('নোটিফিকেশন পাওয়া যায়নি।');
  await execute('UPDATE notifications SET is_read = 0 WHERE id = ?', [id]);
  return { success: true, id };
}

export async function markAllAsRead(userId?: string, userRole?: string) {
  if (userId && userRole && userRole !== 'admin') {
    const rolePlural = userRole === 'farmer' ? 'farmers' : (userRole === 'expert' ? 'experts' : userRole);
    await execute('UPDATE notifications SET is_read = 1 WHERE user_id = ? OR recipient_type IN (\'all\', ?)', [userId, rolePlural]);
  } else {
    await execute('UPDATE notifications SET is_read = 1');
  }
  return { success: true };
}

export async function deleteNotification(id: string, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const notif = await queryOne<{ title: string }>('SELECT title FROM notifications WHERE id = ?', [id]);
  if (!notif) throw new Error('নোটিফিকেশন পাওয়া যায়নি।');

  await execute('DELETE FROM notifications WHERE id = ?', [id]);

  await logAdminActivity({
    title: 'নোটিফিকেশন অপসারিত',
    description: `"${notif.title}" নোটিফিকেশন রেকর্ড মুছে ফেলা হয়েছে।`,
    category: 'notification',
    level: 'warning',
    actorName: adminActorName,
    targetName: notif.title,
    targetId: id
  });
}
