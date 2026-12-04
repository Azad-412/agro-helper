import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export async function getAllFaqs(filter?: { categoryId?: string; targetRole?: string; search?: string }) {
  let sql = 'SELECT * FROM faqs WHERE 1=1';
  const params: any[] = [];

  if (filter?.categoryId && filter.categoryId !== 'all') {
    sql += ' AND category_id = ?';
    params.push(filter.categoryId);
  }

  if (filter?.targetRole && filter.targetRole !== 'all') {
    sql += ' AND target_role = ?';
    params.push(filter.targetRole);
  }

  if (filter?.search) {
    sql += ' AND (question_bn LIKE ? OR question_en LIKE ? OR answer_bn LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY order_index ASC, created_at DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => ({
    id: r.id,
    categoryId: r.category_id,
    categoryName: r.category_name,
    questionBn: r.question_bn,
    questionEn: r.question_en,
    answerBn: r.answer_bn,
    answerEn: r.answer_en,
    targetRole: r.target_role,
    status: r.status,
    orderIndex: r.order_index,
    helpfulCount: r.helpful_count,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  }));
}

export async function getFaqById(id: string) {
  const r = await queryOne('SELECT * FROM faqs WHERE id = ?', [id]);
  if (!r) return null;
  return {
    id: r.id,
    categoryId: r.category_id,
    categoryName: r.category_name,
    questionBn: r.question_bn,
    questionEn: r.question_en,
    answerBn: r.answer_bn,
    answerEn: r.answer_en,
    targetRole: r.target_role,
    status: r.status,
    orderIndex: r.order_index,
    helpfulCount: r.helpful_count,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

export async function addFaq(data: any, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const id = `faq-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO faqs (id, category_id, category_name, question_bn, question_en, answer_bn, answer_en, target_role, status, order_index, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.categoryId,
      data.categoryName || 'সাধারণ',
      data.questionBn,
      data.questionEn || null,
      data.answerBn,
      data.answerEn || null,
      data.targetRole || 'all',
      data.status || 'published',
      data.orderIndex || 0,
      now,
      now
    ]
  );

  await logAdminActivity({
    title: 'নতুন FAQ যুক্ত করা হয়েছে',
    description: `"${data.questionBn}" প্রশ্নটি নলেজবেজে সফলভাবে যুক্ত হয়েছে।`,
    category: 'faq',
    level: 'info',
    actorName: adminActorName,
    targetName: data.questionBn,
    targetId: id
  });

  return getFaqById(id);
}

export async function deleteFaq(id: string, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const faq = await queryOne<{ question_bn: string }>('SELECT question_bn FROM faqs WHERE id = ?', [id]);
  if (!faq) throw new Error('FAQ পাওয়া যায়নি।');

  await execute('DELETE FROM faqs WHERE id = ?', [id]);

  await logAdminActivity({
    title: 'FAQ অপসারিত',
    description: `"${faq.question_bn}" প্রশ্নটি নলেজবেজ থেকে মুছে ফেলা হয়েছে।`,
    category: 'faq',
    level: 'warning',
    actorName: adminActorName,
    targetName: faq.question_bn,
    targetId: id
  });
}

export async function getFaqCategories() {
  return query('SELECT * FROM faq_categories ORDER BY order_index ASC');
}
