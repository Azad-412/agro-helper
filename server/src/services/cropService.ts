import { query, queryOne, execute } from '../database/connection.js';
import { logAdminActivity } from './auditService.js';

export async function getAllCrops(filter?: { categorySlug?: string; status?: string; search?: string }) {
  let sql = `
    SELECT 
      c.id, c.name_bn as nameBn, c.name_en as nameEn, c.scientific_name as scientificName,
      c.category_slug as categorySlug, cc.name_bn as categoryNameBn, cc.name_en as categoryNameEn,
      c.season, c.ideal_soil as idealSoil, c.irrigation, c.fertilizer, c.pest_management as pestManagement,
      c.image_url as imageUrl, c.varieties_count as varietiesCount, c.status, c.views_count as viewsCount,
      c.created_at as createdAt, c.updated_at as updatedAt
    FROM crops c
    LEFT JOIN crop_categories cc ON c.category_slug = cc.slug
    WHERE 1=1
  `;
  const params: any[] = [];

  if (filter?.categorySlug && filter.categorySlug !== 'all') {
    sql += ' AND c.category_slug = ?';
    params.push(filter.categorySlug);
  }

  if (filter?.status && filter.status !== 'all') {
    sql += ' AND c.status = ?';
    params.push(filter.status);
  }

  if (filter?.search) {
    sql += ' AND (c.name_bn LIKE ? OR c.name_en LIKE ? OR c.scientific_name LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY c.created_at DESC';

  return query(sql, params);
}

export async function getCropById(id: string) {
  const sql = `
    SELECT 
      c.id, c.name_bn as nameBn, c.name_en as nameEn, c.scientific_name as scientificName,
      c.category_slug as categorySlug, cc.name_bn as categoryNameBn, cc.name_en as categoryNameEn,
      c.season, c.ideal_soil as idealSoil, c.irrigation, c.fertilizer, c.pest_management as pestManagement,
      c.image_url as imageUrl, c.varieties_count as varietiesCount, c.status, c.views_count as viewsCount,
      c.created_at as createdAt, c.updated_at as updatedAt
    FROM crops c
    LEFT JOIN crop_categories cc ON c.category_slug = cc.slug
    WHERE c.id = ?
  `;
  return queryOne(sql, [id]);
}

export async function addCrop(data: any, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const id = `crop-${Date.now().toString(36)}`;
  const now = new Date().toISOString();

  await execute(
    `INSERT INTO crops (id, name_bn, name_en, scientific_name, category_slug, season, ideal_soil, irrigation, fertilizer, pest_management, image_url, varieties_count, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      data.nameBn,
      data.nameEn || data.nameBn,
      data.scientificName || null,
      data.categorySlug,
      data.season || null,
      data.idealSoil || null,
      data.irrigation || null,
      data.fertilizer || null,
      data.pestManagement || null,
      data.imageUrl || null,
      data.varietiesCount || 0,
      data.status || 'active',
      now,
      now
    ]
  );

  await logAdminActivity({
    title: 'নতুন ফসল ক্যাটালগে যুক্ত করা হয়েছে',
    description: `"${data.nameBn}" ফসলটি সফলভাবে ক্যাটালগে অন্তর্ভুক্ত করা হয়েছে।`,
    category: 'crop',
    level: 'success',
    actorName: adminActorName,
    targetName: data.nameBn,
    targetId: id
  });

  return getCropById(id);
}

export async function updateCrop(id: string, data: any, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const existing = await getCropById(id);
  if (!existing) throw new Error('ফসল পাওয়া যায়নি।');

  const now = new Date().toISOString();
  await execute(
    `UPDATE crops 
     SET name_bn = COALESCE(?, name_bn),
         name_en = COALESCE(?, name_en),
         scientific_name = COALESCE(?, scientific_name),
         category_slug = COALESCE(?, category_slug),
         season = COALESCE(?, season),
         ideal_soil = COALESCE(?, ideal_soil),
         irrigation = COALESCE(?, irrigation),
         fertilizer = COALESCE(?, fertilizer),
         pest_management = COALESCE(?, pest_management),
         status = COALESCE(?, status),
         updated_at = ?
     WHERE id = ?`,
    [
      data.nameBn || null,
      data.nameEn || null,
      data.scientificName || null,
      data.categorySlug || null,
      data.season || null,
      data.idealSoil || null,
      data.irrigation || null,
      data.fertilizer || null,
      data.pestManagement || null,
      data.status || null,
      now,
      id
    ]
  );

  return getCropById(id);
}

export async function deleteCrop(id: string, adminActorName: string = 'আজাদ (সিস্টেম অ্যাডমিন)') {
  const existing = await getCropById(id);
  if (!existing) throw new Error('ফসল পাওয়া যায়নি।');

  await execute('DELETE FROM crops WHERE id = ?', [id]);

  await logAdminActivity({
    title: 'ফসল ক্যাটালগ থেকে অপসারিত',
    description: `"${existing.nameBn}" ফসলটি ক্যাটালগ থেকে মুছে ফেলা হয়েছে।`,
    category: 'crop',
    level: 'warning',
    actorName: adminActorName,
    targetName: existing.nameBn,
    targetId: id
  });
}

export async function getCropCategories() {
  return query('SELECT * FROM crop_categories ORDER BY order_index ASC');
}
