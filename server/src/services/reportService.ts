import { query, queryOne } from '../database/connection.js';

export async function getOverviewReport() {
  const farmersCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = \'farmer\''))?.count || 0;
  const activeFarmersCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = \'farmer\' AND account_status = \'active\''))?.count || 0;
  
  const expertsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM users WHERE role = \'expert\''))?.count || 0;
  const verifiedExpertsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM expert_profiles WHERE status = \'verified\''))?.count || 0;
  const pendingExpertsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM expert_profiles WHERE status = \'pending\''))?.count || 0;
  const rejectedExpertsCount = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM expert_profiles WHERE status = \'rejected\''))?.count || 0;

  const totalProblems = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems'))?.count || 0;
  const resolvedProblems = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems WHERE status = \'resolved\''))?.count || 0;
  const inProgressProblems = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems WHERE status = \'in-progress\''))?.count || 0;
  const newProblems = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM problems WHERE status = \'new\''))?.count || 0;

  const totalCrops = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM crops'))?.count || 0;
  const totalContents = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM contents WHERE status = \'published\''))?.count || 0;
  const totalNotifications = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM notifications'))?.count || 0;

  const openTickets = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM support_tickets WHERE status != \'resolved\' AND status != \'closed\''))?.count || 0;
  const totalTickets = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM support_tickets'))?.count || 0;

  const feedbackStats = await queryOne<{ avgRating: number; totalCount: number }>('SELECT AVG(rating) as avgRating, COUNT(*) as totalCount FROM user_feedbacks');
  const totalAudits = (await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM audit_logs'))?.count || 0;

  const resolutionRate = totalProblems > 0 ? `${((resolvedProblems / totalProblems) * 100).toFixed(1)}%` : '০%';

  return {
    totalFarmers: farmersCount,
    activeFarmers: activeFarmersCount,
    totalExperts: expertsCount,
    totalProblems,
    totalResolved: resolvedProblems,
    users: {
      totalFarmers: farmersCount,
      activeFarmers: activeFarmersCount,
      totalExperts: expertsCount,
      verifiedExperts: verifiedExpertsCount,
      pendingExperts: pendingExpertsCount,
      rejectedExperts: rejectedExpertsCount,
      totalUsers: farmersCount + expertsCount + 1
    },
    problems: {
      total: totalProblems,
      resolved: resolvedProblems,
      inProgress: inProgressProblems,
      new: newProblems,
      resolutionRate
    },
    crops: {
      totalCrops
    },
    contents: {
      totalContents
    },
    notifications: {
      totalNotifications
    },
    support: {
      openTickets,
      totalTickets,
      avgRating: feedbackStats?.avgRating ? Number(feedbackStats.avgRating).toFixed(1) : '5.0',
      totalFeedbacks: feedbackStats?.totalCount || 0
    },
    platform: {
      totalAudits
    }
  };
}

export async function getProblemAnalytics() {
  const byCategory = await query(`
    SELECT category, COUNT(*) as count 
    FROM problems 
    GROUP BY category 
    ORDER BY count DESC
  `);

  const byCrop = await query(`
    SELECT crop_name as cropName, COUNT(*) as count 
    FROM problems 
    WHERE crop_name IS NOT NULL AND crop_name != ''
    GROUP BY crop_name 
    ORDER BY count DESC 
    LIMIT 10
  `);

  const byStatus = await query(`
    SELECT status, COUNT(*) as count 
    FROM problems 
    GROUP BY status
  `);

  const byDivision = await query(`
    SELECT u.division, COUNT(*) as count 
    FROM problems p
    JOIN users u ON p.farmer_id = u.id
    WHERE u.division IS NOT NULL 
    GROUP BY u.division
  `);

  return {
    byCategory,
    byCrop,
    byStatus,
    byDivision
  };
}

export async function getExpertAnalytics() {
  const topExperts = await query(`
    SELECT u.id, u.name, ep.specialization, ep.current_role_org as organization, 
           ep.years_experience as experience, ep.rating, ep.total_solved_cases as totalSolvedCases
    FROM expert_profiles ep
    JOIN users u ON ep.user_id = u.id
    WHERE ep.status = 'verified'
    ORDER BY ep.total_solved_cases DESC, ep.rating DESC
    LIMIT 10
  `);

  const stats = await query(`
    SELECT ep.status, COUNT(*) as count
    FROM expert_profiles ep
    GROUP BY ep.status
  `);

  return { topExperts, stats };
}

export async function getUserGrowthReport(range: string = '30d') {
  // Query all users with registration date and role
  const users = await query<{ role: string; created_at: string }>(
    'SELECT role, created_at FROM users ORDER BY created_at ASC'
  );

  const now = new Date();
  const pointsCount = range === '7d' ? 7 : range === '90d' ? 12 : range === '12m' ? 12 : 30;
  const isMonthly = range === '12m';
  const isWeekly = range === '90d';

  const result: Array<{
    date: string;
    label: string;
    farmers: number;
    experts: number;
    total: number;
    newRegistrations: number;
  }> = [];

  for (let i = pointsCount - 1; i >= 0; i--) {
    let stepStart: Date;
    let endOfDay: Date;
    let label: string;

    if (isMonthly) {
      stepStart = new Date(now.getFullYear(), now.getMonth() - i, 1, 0, 0, 0, 0);
      if (i === 0) {
        endOfDay = new Date(now);
      } else {
        endOfDay = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
      }
      label = stepStart.toLocaleDateString('bn-BD', { month: 'short', year: '2-digit' });
    } else if (isWeekly) {
      endOfDay = i === 0
        ? new Date(now)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7, 23, 59, 59, 999);
      stepStart = new Date(endOfDay);
      stepStart.setDate(stepStart.getDate() - 7);
      stepStart.setHours(0, 0, 0, 0);
      label = endOfDay.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    } else {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      stepStart = new Date(d);
      stepStart.setHours(0, 0, 0, 0);
      endOfDay = i === 0 ? new Date(now) : new Date(d);
      endOfDay.setHours(23, 59, 59, 999);
      label = d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    }

    const isoDateStr = endOfDay.toISOString().split('T')[0];

    let farmers = 0;
    let experts = 0;
    let newRegs = 0;

    for (const u of users) {
      const uDate = new Date(u.created_at || now);
      if (uDate <= endOfDay) {
        if (u.role === 'farmer') farmers++;
        else if (u.role === 'expert') experts++;
      }
      if (uDate >= stepStart && uDate <= endOfDay) {
        newRegs++;
      }
    }

    result.push({
      date: isoDateStr,
      label,
      farmers,
      experts,
      total: farmers + experts,
      newRegistrations: newRegs
    });
  }

  return { points: result, range };
}

export async function getProblemTrendsReport(range: string = '30d') {
  const problems = await query<{
    status: string;
    submitted_at: string;
    resolved_at?: string;
  }>('SELECT status, submitted_at, resolved_at FROM problems ORDER BY submitted_at ASC');

  const now = new Date();
  const pointsCount = range === '7d' ? 7 : range === '90d' ? 12 : range === '12m' ? 12 : 30;
  const isMonthly = range === '12m';
  const isWeekly = range === '90d';

  const result: Array<{
    date: string;
    label: string;
    newCases: number;
    inProgress: number;
    resolved: number;
    totalActive: number;
  }> = [];

  for (let i = pointsCount - 1; i >= 0; i--) {
    let stepStart: Date;
    let endOfDay: Date;
    let label: string;

    if (isMonthly) {
      stepStart = new Date(now.getFullYear(), now.getMonth() - i, 1, 0, 0, 0, 0);
      if (i === 0) {
        endOfDay = new Date(now);
      } else {
        endOfDay = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
      }
      label = stepStart.toLocaleDateString('bn-BD', { month: 'short', year: '2-digit' });
    } else if (isWeekly) {
      endOfDay = i === 0
        ? new Date(now)
        : new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7, 23, 59, 59, 999);
      stepStart = new Date(endOfDay);
      stepStart.setDate(stepStart.getDate() - 7);
      stepStart.setHours(0, 0, 0, 0);
      label = endOfDay.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    } else {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      stepStart = new Date(d);
      stepStart.setHours(0, 0, 0, 0);
      endOfDay = i === 0 ? new Date(now) : new Date(d);
      endOfDay.setHours(23, 59, 59, 999);
      label = d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    }

    const isoDateStr = endOfDay.toISOString().split('T')[0];

    let newCount = 0;
    let inProgCount = 0;
    let resolvedCount = 0;

    for (const p of problems) {
      const sDate = new Date(p.submitted_at || now);
      if (sDate <= endOfDay) {
        if (p.status === 'resolved') {
          resolvedCount++;
        } else if (p.status === 'in-progress') {
          inProgCount++;
        } else {
          newCount++;
        }
      }
    }

    result.push({
      date: isoDateStr,
      label,
      newCases: newCount,
      inProgress: inProgCount,
      resolved: resolvedCount,
      totalActive: newCount + inProgCount
    });
  }

  return { points: result, range };
}

export async function getMonthlyResolutionReport() {
  const problems = await query<{
    status: string;
    submitted_at: string;
    resolved_at?: string;
  }>('SELECT status, submitted_at, resolved_at FROM problems');

  const now = new Date();
  const months: Array<{
    month: string;
    label: string;
    received: number;
    resolved: number;
    rate: number;
  }> = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' });

    let received = 0;
    let resolved = 0;

    for (const p of problems) {
      const sDate = new Date(p.submitted_at || now);
      if (sDate.getFullYear() === d.getFullYear() && sDate.getMonth() === d.getMonth()) {
        received++;
        if (p.status === 'resolved') resolved++;
      }
    }

    // Rate is 0 if no problems received; otherwise calculate resolution percentage
    const rate = received > 0 ? Math.round((resolved / received) * 100) : 0;
    months.push({
      month: monthKey,
      label,
      received,
      resolved,
      rate
    });
  }

  return { months };
}

export async function getRegionalReport() {
  const farmersByDistrict = await query<{
    district: string;
    division: string;
    count: number;
  }>(`
    SELECT district, division, COUNT(*) as count 
    FROM users 
    WHERE role = 'farmer' AND district IS NOT NULL AND district != ''
    GROUP BY district 
    ORDER BY count DESC 
    LIMIT 8
  `);

  const problemsByDistrict = await query<{
    district: string;
    division: string;
    count: number;
  }>(`
    SELECT u.district, u.division, COUNT(p.id) as count 
    FROM problems p
    JOIN users u ON p.farmer_id = u.id
    WHERE u.district IS NOT NULL AND u.district != ''
    GROUP BY u.district 
    ORDER BY count DESC 
    LIMIT 8
  `);

  const divisionStats = await query<{
    division: string;
    farmersCount: number;
    problemsCount: number;
  }>(`
    SELECT 
      u.division,
      COUNT(DISTINCT u.id) as farmersCount,
      COUNT(DISTINCT p.id) as problemsCount
    FROM users u
    LEFT JOIN problems p ON p.farmer_id = u.id
    WHERE u.role = 'farmer' AND u.division IS NOT NULL AND u.division != ''
    GROUP BY u.division
    ORDER BY farmersCount DESC
  `);

  return {
    farmersByDistrict,
    problemsByDistrict,
    divisionStats
  };
}

export async function getSupportAnalyticsReport() {
  const byStatus = await query<{ status: string; count: number }>(`
    SELECT status, COUNT(*) as count 
    FROM support_tickets 
    GROUP BY status
  `);

  const byCategory = await query<{ category: string; count: number }>(`
    SELECT category, COUNT(*) as count 
    FROM support_tickets 
    GROUP BY category 
    ORDER BY count DESC
  `);

  const ratingDistribution = await query<{ rating: number; count: number }>(`
    SELECT rating, COUNT(*) as count 
    FROM user_feedbacks 
    GROUP BY rating 
    ORDER BY rating DESC
  `);

  const summary = await queryOne<{ avgRating: number; totalFeedback: number; totalTickets: number }>(`
    SELECT 
      (SELECT AVG(rating) FROM user_feedbacks) as avgRating,
      (SELECT COUNT(*) FROM user_feedbacks) as totalFeedback,
      (SELECT COUNT(*) FROM support_tickets) as totalTickets
  `);

  return {
    byStatus,
    byCategory,
    ratingDistribution,
    avgRating: summary?.avgRating ? Number(summary.avgRating).toFixed(1) : '5.0',
    totalFeedback: summary?.totalFeedback || 0,
    totalTickets: summary?.totalTickets || 0
  };
}
