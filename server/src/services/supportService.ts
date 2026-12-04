import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export async function getAllSupportTickets(filter?: { status?: string; priority?: string; category?: string; search?: string }) {
  let sql = 'SELECT * FROM support_tickets WHERE 1=1';
  const params: any[] = [];

  if (filter?.status && filter.status !== 'all') {
    sql += ' AND status = ?';
    params.push(filter.status);
  }

  if (filter?.priority && filter.priority !== 'all') {
    sql += ' AND priority = ?';
    params.push(filter.priority);
  }

  if (filter?.category && filter.category !== 'all') {
    sql += ' AND category = ?';
    params.push(filter.category);
  }

  if (filter?.search) {
    sql += ' AND (subject LIKE ? OR description LIKE ? OR user_name LIKE ? OR id LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY created_at DESC';

  const rows = await query(sql, params);
  return rows.map(formatTicket);
}

export async function getSupportTicketById(id: string) {
  const row = await queryOne('SELECT * FROM support_tickets WHERE id = ?', [id]);
  if (!row) return null;

  const timeline = await query(
    'SELECT * FROM support_timeline WHERE ticket_id = ? ORDER BY timestamp ASC',
    [id]
  );

  return {
    ...formatTicket(row),
    timeline: timeline.map((t: any) => ({
      id: t.id,
      action: t.action,
      actor: t.actor,
      note: t.note,
      timestamp: t.timestamp
    }))
  };
}

export async function createSupportTicket(data: {
  userId: string;
  userName: string;
  userRole: string;
  userPhone?: string;
  userEmail?: string;
  subject: string;
  description: string;
  category: string;
  priority?: 'high' | 'medium' | 'normal';
}) {
  const id = `tkt-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO support_tickets (id, user_id, user_name, user_role, user_phone, user_email, subject, description, category, priority, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`,
    [
      id,
      data.userId,
      data.userName,
      data.userRole,
      data.userPhone || null,
      data.userEmail || null,
      data.subject,
      data.description,
      data.category,
      data.priority || 'normal',
      now,
      now
    ]
  );

  // Initial timeline
  await execute(
    `INSERT INTO support_timeline (id, ticket_id, action, actor, note, timestamp)
     VALUES (?, ?, 'টিকেট তৈরি করা হয়েছে', ?, ?, ?)`,
    [`st-${id}-01`, id, data.userName, data.description, now]
  );

  return getSupportTicketById(id);
}

export async function updateTicketStatus(
  id: string,
  newStatus: 'open' | 'in-progress' | 'resolved' | 'closed',
  resolutionNote?: string,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const ticket = await getSupportTicketById(id);
  if (!ticket) throw new Error('টিকেট পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    `UPDATE support_tickets 
     SET status = ?, resolution_note = COALESCE(?, resolution_note), resolved_at = ?, updated_at = ?
     WHERE id = ?`,
    [newStatus, resolutionNote || null, newStatus === 'resolved' ? now : null, now, id]
  );

  await execute(
    `INSERT INTO support_timeline (id, ticket_id, action, actor, note, timestamp)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      `st-${id}-${Date.now().toString(36)}`,
      id,
      `স্ট্যাটাস পরিবর্তন: ${newStatus}`,
      adminActorName,
      resolutionNote || null,
      now
    ]
  );

  await logAdminActivity({
    title: `সাপোর্ট টিকেট স্ট্যাটাস পরিবর্তন: ${newStatus}`,
    description: `টিকেট #${id} ("${ticket.subject}")-এর স্ট্যাটাস পরিবর্তন করা হয়েছে।`,
    category: 'support',
    level: newStatus === 'resolved' ? 'success' : 'info',
    actorName: adminActorName,
    targetName: ticket.userName,
    targetId: id
  });

  return getSupportTicketById(id);
}

export async function updateTicketPriority(
  id: string,
  newPriority: 'high' | 'medium' | 'normal',
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const ticket = await getSupportTicketById(id);
  if (!ticket) throw new Error('টিকেট পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    'UPDATE support_tickets SET priority = ?, updated_at = ? WHERE id = ?',
    [newPriority, now, id]
  );

  await execute(
    `INSERT INTO support_timeline (id, ticket_id, action, actor, note, timestamp)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      `st-${id}-${Date.now().toString(36)}`,
      id,
      `অগ্রাধিকার পরিবর্তন: ${newPriority}`,
      adminActorName,
      `অগ্রাধিকার পরিবর্তন করে ${newPriority} করা হয়েছে।`,
      now
    ]
  );

  return getSupportTicketById(id);
}

export async function addTicketResolutionNote(
  id: string,
  note: string,
  adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)'
) {
  const ticket = await getSupportTicketById(id);
  if (!ticket) throw new Error('টিকেট পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    'UPDATE support_tickets SET resolution_note = ?, updated_at = ? WHERE id = ?',
    [note.trim(), now, id]
  );

  await execute(
    `INSERT INTO support_timeline (id, ticket_id, action, actor, note, timestamp)
     VALUES (?, ?, 'অভ্যন্তরীণ সমাধান নোট যুক্ত করা হয়েছে', ?, ?, ?)`,
    [`st-${id}-${Date.now().toString(36)}`, id, adminActorName, note.trim(), now]
  );

  return getSupportTicketById(id);
}

// --- Feedbacks ---

export async function getAllFeedbacks(filter?: { rating?: number; attentionOnly?: boolean; search?: string }) {
  let sql = 'SELECT * FROM user_feedbacks WHERE 1=1';
  const params: any[] = [];

  if (filter?.rating) {
    sql += ' AND rating = ?';
    params.push(filter.rating);
  }

  if (filter?.attentionOnly) {
    sql += ' AND needs_attention = 1';
  }

  if (filter?.search) {
    sql += ' AND (message LIKE ? OR user_name LIKE ? OR user_location LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY created_at DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => ({
    id: r.id,
    userId: r.user_id,
    userName: r.user_name,
    userRole: r.user_role,
    userLocation: r.user_location,
    rating: r.rating,
    message: r.message,
    needsAttention: Boolean(r.needs_attention),
    createdAt: r.created_at
  }));
}

export async function toggleFeedbackAttention(id: string, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const fb = await queryOne<{ id: string; user_name: string; needs_attention: number }>(
    'SELECT id, user_name, needs_attention FROM user_feedbacks WHERE id = ?',
    [id]
  );
  if (!fb) throw new Error('মতামত পাওয়া যায়নি।');

  const newStatus = fb.needs_attention ? 0 : 1;
  await execute('UPDATE user_feedbacks SET needs_attention = ? WHERE id = ?', [newStatus, id]);

  await logAdminActivity({
    title: newStatus ? 'মতামত "বিশেষ দৃষ্টি আকর্ষণ" হিসেবে চিহ্নিত' : 'মতামতের দৃষ্টি আকর্ষণ ফ্ল্যাগ সরানো হয়েছে',
    description: `"${fb.user_name}"-এর প্রতিক্রিয়ায় অ্যাডমিন দৃষ্টি আকর্ষণ ফ্ল্যাগ পরিবর্তন করা হয়েছে।`,
    category: 'support',
    level: newStatus ? 'warning' : 'info',
    actorName: adminActorName,
    targetName: fb.user_name,
    targetId: id
  });

  return { id, needsAttention: Boolean(newStatus) };
}

function formatTicket(r: any) {
  return {
    id: r.id,
    userId: r.user_id,
    userName: r.user_name,
    userRole: r.user_role,
    userPhone: r.user_phone,
    userEmail: r.user_email,
    subject: r.subject,
    description: r.description,
    category: r.category,
    priority: r.priority,
    status: r.status,
    resolutionNote: r.resolution_note,
    resolvedAt: r.resolved_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}
