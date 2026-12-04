import { query, queryOne, execute } from '../database/connection.js';

export interface AuditLogDto {
  title: string;
  description: string;
  category: string;
  level?: 'info' | 'success' | 'warning' | 'error';
  actorId?: string;
  actorName: string;
  targetName?: string;
  targetId?: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function logAdminActivity(dto: AuditLogDto): Promise<void> {
  const id = `log-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  try {
    await execute(
      `INSERT INTO audit_logs (id, title, description, category, level, actor_id, actor_name, target_name, target_id, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        dto.title,
        dto.description,
        dto.category,
        dto.level || 'info',
        dto.actorId || null,
        dto.actorName,
        dto.targetName || null,
        dto.targetId || null,
        dto.ipAddress || null,
        dto.userAgent || null
      ]
    );
  } catch (err) {
    console.error('[Audit Service Error] Failed to write audit log:', err);
  }
}

export async function getAuditLogs(filter?: { category?: string; search?: string; limit?: number }) {
  let sql = 'SELECT * FROM audit_logs WHERE 1=1';
  const params: any[] = [];

  if (filter?.category && filter.category !== 'all') {
    sql += ' AND category = ?';
    params.push(filter.category);
  }

  if (filter?.search) {
    sql += ' AND (title LIKE ? OR description LIKE ? OR actor_name LIKE ? OR target_name LIKE ?)';
    const term = `%${filter.search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY timestamp DESC';

  if (filter?.limit) {
    sql += ' LIMIT ?';
    params.push(filter.limit);
  }

  return query(sql, params);
}

export async function getSystemHealthMetrics() {
  const usersCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users'))?.count || 0;
  const problemsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems'))?.count || 0;
  const cropsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM crops'))?.count || 0;
  const ticketsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM support_tickets'))?.count || 0;
  const logsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM audit_logs'))?.count || 0;

  return {
    status: 'operational',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      engine: 'Relational Database Engine',
      status: 'healthy',
      metrics: {
        users: usersCount,
        problems: problemsCount,
        crops: cropsCount,
        supportTickets: ticketsCount,
        auditLogs: logsCount
      }
    },
    memory: process.memoryUsage(),
    system: {
      uptime: Math.floor(process.uptime()),
      memory: process.memoryUsage()
    }
  };
}
