import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as userService from '../services/userService.js';
import * as problemService from '../services/problemService.js';
import * as cropService from '../services/cropService.js';
import * as contentService from '../services/contentService.js';
import * as faqService from '../services/faqService.js';
import * as supportService from '../services/supportService.js';
import { successResponse } from '../utils/response.js';

const router = Router();

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'users' | 'farmers' | 'experts' | 'problems' | 'crops' | 'content' | 'faqs' | 'support';
  to: string;
  badge?: string;
}

router.get('/', authenticate, requireRole('admin'), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const q = ((req.query.q as string) || '').trim();
    if (!q) {
      successResponse(res, {
        farmers: [],
        experts: [],
        users: [],
        problems: [],
        crops: [],
        content: [],
        faqs: [],
        support: []
      });
      return;
    }

    // Run parallel searches across database entities
    const [allUsers, problems, crops, contents, faqs, tickets] = await Promise.all([
      userService.getAllUsers({ search: q }).catch(() => []),
      problemService.getAllProblems({ search: q }).catch(() => []),
      cropService.getAllCrops({ search: q }).catch(() => []),
      contentService.getAllContents({ search: q }).catch(() => []),
      faqService.getAllFaqs({ search: q }).catch(() => []),
      supportService.getAllSupportTickets({ search: q }).catch(() => [])
    ]);

    // Categorize users into farmers, experts, and general users
    const farmers: SearchResultItem[] = [];
    const experts: SearchResultItem[] = [];
    const users: SearchResultItem[] = [];

    for (const u of allUsers) {
      if (u.role === 'farmer') {
        farmers.push({
          id: u.id,
          title: u.name,
          subtitle: `${u.phone || ''}${u.district ? ` • ${u.district}` : ''}`,
          category: 'farmers',
          to: '/admin/farmers',
          badge: 'কৃষক'
        });
      } else if (u.role === 'expert') {
        const isExpVerified = (u as any).expertStatus === 'verified' || u.status === 'verified' || u.verificationStatus === 'verified';
        experts.push({
          id: u.id,
          title: u.name,
          subtitle: `${(u as any).specialization || (u as any).qualifications || ''}${u.phone ? ` • ${u.phone}` : ''}`,
          category: 'experts',
          to: '/admin/experts',
          badge: isExpVerified ? 'যাচাইকৃত' : 'অপেক্ষমাণ'
        });
      } else {
        users.push({
          id: u.id,
          title: u.name,
          subtitle: `${u.role || 'user'}${u.phone ? ` • ${u.phone}` : ''}`,
          category: 'users',
          to: '/admin/users',
          badge: u.role
        });
      }
    }

    const problemItems: SearchResultItem[] = (problems || []).map((p: any) => ({
      id: p.id,
      title: p.title,
      subtitle: `${p.cropName || 'ফসল'}${p.farmerName ? ` • ${p.farmerName}` : ''}`,
      category: 'problems',
      to: '/admin/problems',
      badge: p.status === 'resolved' ? 'সমাধানকৃত' : p.status === 'assigned' ? 'অ্যাসাইনকৃত' : 'অপেক্ষমাণ'
    }));

    const cropItems: SearchResultItem[] = (crops || []).map((c: any) => ({
      id: c.id,
      title: `${c.nameBn || c.nameEn || ''}${c.nameEn && c.nameBn ? ` (${c.nameEn})` : ''}`,
      subtitle: `${c.categoryNameBn || c.categorySlug || 'ফসল'}${c.season ? ` • ${c.season}` : ''}`,
      category: 'crops',
      to: '/admin/crops',
      badge: c.season || 'ফসল'
    }));

    const contentItems: SearchResultItem[] = (contents || []).map((ct: any) => ({
      id: ct.id,
      title: ct.title || ct.titleBn || 'নিবন্ধ',
      subtitle: `${ct.category || 'পরামর্শ'}${ct.excerpt ? ` • ${ct.excerpt.slice(0, 45)}...` : ''}`,
      category: 'content',
      to: '/admin/content',
      badge: ct.status === 'published' ? 'প্রকাশিত' : 'ড্রাফট'
    }));

    const faqItems: SearchResultItem[] = (faqs || []).map((f: any) => ({
      id: f.id,
      title: f.questionBn || f.questionEn || 'জিজ্ঞাসা',
      subtitle: f.answerBn ? `${f.answerBn.slice(0, 50)}...` : (f.categoryName || 'সাধারণ জিজ্ঞাসা'),
      category: 'faqs',
      to: '/admin/faqs',
      badge: f.categoryName || 'FAQ'
    }));

    const supportItems: SearchResultItem[] = (tickets || []).map((t: any) => ({
      id: t.id,
      title: t.subject || 'সহায়তা টিকেট',
      subtitle: `${t.userName || 'ইউজার'}${t.category ? ` • ${t.category}` : ''}`,
      category: 'support',
      to: '/admin/support',
      badge: t.status === 'resolved' ? 'সমাধানকৃত' : t.status === 'in_progress' ? 'চলমান' : 'উন্মুক্ত'
    }));

    successResponse(res, {
      farmers: farmers.slice(0, 5),
      experts: experts.slice(0, 5),
      users: users.slice(0, 5),
      problems: problemItems.slice(0, 5),
      crops: cropItems.slice(0, 5),
      content: contentItems.slice(0, 5),
      faqs: faqItems.slice(0, 5),
      support: supportItems.slice(0, 5)
    });
  } catch (err) {
    next(err);
  }
});

export default router;
