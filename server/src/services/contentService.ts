import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export async function getAllContents(filter?: { category?: string; status?: string; search?: string }) {
  let sql = 'SELECT * FROM contents WHERE 1=1';
  const params: any[] = [];

  if (filter?.category && filter.category !== 'all') {
    sql += ' AND category = ?';
    params.push(filter.category);
  }

  if (filter?.status && filter.status !== 'all') {
    sql += ' AND status = ?';
    params.push(filter.status);
  }

  if (filter?.search) {
    sql += ' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ? OR author LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY created_at DESC';

  const rows = await query(sql, params);
  return rows.map((r: any) => {
    let tags: string[] = [];
    try {
      tags = r.tags ? JSON.parse(r.tags) : [];
    } catch {}
    return {
      id: r.id,
      title: r.title,
      titleBn: r.title,
      slug: r.slug,
      category: r.category,
      excerpt: r.excerpt,
      summaryBn: r.excerpt,
      content: r.content,
      contentBn: r.content,
      author: r.author,
      status: r.status,
      imageUrl: r.image_url,
      tags,
      viewsCount: r.views_count,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    };
  });
}

export async function getContentById(id: string) {
  const r = await queryOne('SELECT * FROM contents WHERE id = ? OR slug = ?', [id, id]);
  if (!r) return null;

  let tags: string[] = [];
  try {
    tags = r.tags ? JSON.parse(r.tags) : [];
  } catch {}

  return {
    id: r.id,
    title: r.title,
    titleBn: r.title,
    slug: r.slug,
    category: r.category,
    excerpt: r.excerpt,
    summaryBn: r.excerpt,
    content: r.content,
    contentBn: r.content,
    author: r.author,
    status: r.status,
    imageUrl: r.image_url,
    tags,
    viewsCount: r.views_count,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

export async function addContent(data: any, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const id = `cont-${Date.now().toString(36)}`;
  const slug = data.slug || `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO contents (id, title, slug, category, excerpt, content, author, status, image_url, tags, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.title,
      slug,
      data.category,
      data.excerpt || null,
      data.content,
      data.author,
      data.status || 'published',
      data.imageUrl || null,
      data.tags ? JSON.stringify(data.tags) : null,
      now,
      now
    ]
  );

  await logAdminActivity({
    title: 'নতুন কৃষি কনটেন্ট প্রকাশিত',
    description: `"${data.title}" শীর্ষক নিবন্ধ সফলভাবে লাইব্রেরিতে অন্তর্ভুক্ত করা হয়েছে।`,
    category: 'content',
    level: 'success',
    actorName: adminActorName,
    targetName: data.title,
    targetId: id
  });

  return getContentById(id);
}

export async function updateContent(id: string, data: any, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const existing = await getContentById(id);
  if (!existing) throw new Error('কনটেন্ট পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    `UPDATE contents
     SET title = COALESCE(?, title),
         category = COALESCE(?, category),
         excerpt = COALESCE(?, excerpt),
         content = COALESCE(?, content),
         author = COALESCE(?, author),
         status = COALESCE(?, status),
         tags = COALESCE(?, tags),
         updated_at = ?
     WHERE id = ?`,
    [
      data.title || null,
      data.category || null,
      data.excerpt || null,
      data.content || null,
      data.author || null,
      data.status || null,
      data.tags ? JSON.stringify(data.tags) : null,
      now,
      id
    ]
  );

  return getContentById(id);
}

export async function deleteContent(id: string, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const existing = await getContentById(id);
  if (!existing) throw new Error('কনটেন্ট পাওয়া যায়নি।');

  await execute('DELETE FROM contents WHERE id = ?', [id]);

  await logAdminActivity({
    title: 'কৃষি কনটেন্ট অপসারিত',
    description: `"${existing.title}" নিবন্ধটি মুছে ফেলা হয়েছে।`,
    category: 'content',
    level: 'warning',
    actorName: adminActorName,
    targetName: existing.title,
    targetId: id
  });
}

export async function getBookmarks(userId: string) {
  const sql = `
    SELECT c.*, b.created_at as bookmarked_at
    FROM saved_articles b
    JOIN contents c ON b.article_id = c.id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC
  `;
  const rows = await query(sql, [userId]);
  return rows.map((r: any) => {
    let tags: string[] = [];
    try {
      tags = r.tags ? JSON.parse(r.tags) : [];
    } catch {}
    return {
      id: r.id,
      title: r.title,
      titleBn: r.title,
      slug: r.slug,
      category: r.category,
      excerpt: r.excerpt,
      summaryBn: r.excerpt,
      content: r.content,
      contentBn: r.content,
      author: r.author,
      status: r.status,
      imageUrl: r.image_url,
      tags,
      viewsCount: r.views_count,
      createdAt: r.created_at,
      bookmarkedAt: r.bookmarked_at
    };
  });
}

export async function toggleBookmark(userId: string, articleId: string) {
  const existing = await queryOne('SELECT id FROM saved_articles WHERE user_id = ? AND article_id = ?', [userId, articleId]);
  if (existing) {
    await execute('DELETE FROM saved_articles WHERE user_id = ? AND article_id = ?', [userId, articleId]);
    return { bookmarked: false };
  } else {
    const id = `bm-${Date.now().toString(36)}`;
    await execute('INSERT INTO saved_articles (id, user_id, article_id) VALUES (?, ?, ?)', [id, userId, articleId]);
    return { bookmarked: true };
  }
}

export async function removeBookmark(userId: string, articleId: string) {
  await execute('DELETE FROM saved_articles WHERE user_id = ? AND article_id = ?', [userId, articleId]);
  return { bookmarked: false };
}

