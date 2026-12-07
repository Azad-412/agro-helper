import { CropProblem, ProblemStatus, ProblemPriority, ProblemCategory } from '../types/problem';
import { logAdminActivity } from './auditStorage';
import { problemsApi } from './api';

export const STORAGE_KEY_PROBLEMS = 'agrohelper_crop_problems';

export const CATEGORY_LABELS_BN: Record<ProblemCategory, string> = {
  'pest-disease': 'রোগ ও বালাই',
  'fertilizer-soil': 'সার ও মাটি',
  'irrigation': 'সেচ সমস্যা',
  'weather': 'আবহাওয়া',
  'crop-selection': 'ফসল নির্বাচন',
  'other': 'অন্যান্য'
};

export const STATUS_LABELS_BN: Record<ProblemStatus, string> = {
  'new': 'নতুন সমস্যা',
  'in-progress': 'সমাধানাধীন',
  'resolved': 'সমাধান হয়েছে'
};

export const PRIORITY_LABELS_BN: Record<ProblemPriority, string> = {
  'high': 'উচ্চ অগ্রাধিকার',
  'medium': 'মাঝারি',
  'normal': 'সাধারণ'
};

const SEED_PROBLEMS: CropProblem[] = [
  {
    id: 'prob-101',
    farmerId: 'user-farmer-01',
    farmerName: 'মো. আব্দুল করিম',
    farmerPhone: '01700000001',
    farmerLocation: 'শিবগঞ্জ, বগুড়া',
    cropName: 'ধান',
    title: 'ধান গাছের গোড়া পচা ও পাতা হলুদ হয়ে শুকিয়ে যাওয়া',
    description: 'বোরো ধানের চারা রোপণের ২০ দিন পর থেকে বেশ কিছু গাছের গোড়ায় বাদামি পচন দেখা যাচ্ছে এবং পাতার ডগা তামাটে হয়ে শুকিয়ে যাচ্ছে। জমিতে সেচ দেওয়ার পরও সমস্যা বাড়ছে।',
    category: 'pest-disease',
    status: 'new',
    priority: 'high',
    submittedAt: '2026-11-11T09:30:00Z'
  },
  {
    id: 'prob-102',
    farmerId: 'user-farmer-02',
    farmerName: 'মোসাঃ রহিমা খাতুন',
    farmerPhone: '01711223344',
    farmerLocation: 'বীরগঞ্জ, দিনাজপুর',
    cropName: 'আলু',
    title: 'শীতকালীন আলুর পাতায় গোল গোল বাদামি দাগ ও পাতা কোঁকড়ানো',
    description: 'আলু ক্ষেতে দ্রুত রোগ ছড়াচ্ছে। পাতার নিচের অংশে ছাই রঙের ছত্রাকের মতো আস্তরণ দেখা যাচ্ছে এবং পাতা নুয়ে পড়ছে। আগাম ধ্বসা রোগের আশঙ্কা করছি।',
    category: 'pest-disease',
    status: 'in-progress',
    priority: 'high',
    submittedAt: '2026-11-10T14:15:00Z',
    assignedExpertId: 'user-expert-02',
    assignedExpertName: 'ড. তানভীর আহমেদ'
  },
  {
    id: 'prob-103',
    farmerId: 'user-farmer-03',
    farmerName: 'আবুল কালাম আজাদ',
    farmerPhone: '01812345678',
    farmerLocation: 'চান্দিনা, কুমিল্লা',
    cropName: 'টমেটো',
    title: 'টমেটো গাছে অতিরিক্ত ফুল ঝরে পড়া ও ফলন ব্যাহত হওয়া',
    description: 'হাইব্রিড টমেটো গাছে প্রচুর ফুল আসছে কিন্তু গুটি বাঁধার আগেই ফুল হলুদ হয়ে ঝরে পড়ে যাচ্ছে। মাটির আর্দ্রতা ঠিক আছে কিন্তু সুষম সারের ঘাটতি হতে পারে।',
    category: 'fertilizer-soil',
    status: 'in-progress',
    priority: 'medium',
    submittedAt: '2026-11-09T11:00:00Z',
    assignedExpertId: 'user-expert-03',
    assignedExpertName: 'কৃষিবিদ মোঃ নাজমুল হাসান'
  },
  {
    id: 'prob-104',
    farmerId: 'user-farmer-04',
    farmerName: 'সুভাষ চন্দ্র বর্মন',
    farmerPhone: '01919887766',
    farmerLocation: 'ঝিকরগাছা, যশোর',
    cropName: 'গম',
    title: 'গমের জমিতে আকস্মিক জলাবদ্ধতা ও পানি নিষ্কাশন সংকট',
    description: 'অসময়ের বৃষ্টির কারণে নিচু জমিতে পানি জমে গেছে। গাছের বৃদ্ধি থেমে গেছে এবং পাতার রঙ ফ্যাকাসে হয়ে আসছে। জরুরি নিষ্কাশন ও করণীয় প্রয়োজন।',
    category: 'irrigation',
    status: 'resolved',
    priority: 'normal',
    submittedAt: '2026-11-06T08:20:00Z',
    assignedExpertId: 'user-expert-02',
    assignedExpertName: 'ড. তানভীর আহমেদ',
    solutionNote: 'দ্রুত নালা কেটে জমে থাকা পানি নিষ্কাশন করতে হবে এবং মাটি সামান্য শুকালে প্রতি শতকে ১০০ গ্রাম ইউরিয়া উপরিপ্রয়োগ করতে হবে।',
    resolvedAt: '2026-11-08T16:00:00Z'
  },
  {
    id: 'prob-105',
    farmerId: 'user-farmer-05',
    farmerName: 'মো. শফিকুল ইসলাম',
    farmerPhone: '01615544332',
    farmerLocation: 'ত্রিশাল, ময়মনসিংহ',
    cropName: 'সরিষা',
    title: 'হলুদ সরিষা ক্ষেতে জাবপোকা (Aphid) দমন ও স্প্রে মাত্রা',
    description: 'সরিষার ফুলে ও কচি ডগায় প্রচুর কালো জাবপোকা আক্রমণ করেছে। ফুল নষ্ট হচ্ছে এবং মধু সংগ্রহ ব্যাহত হচ্ছে। পরিবেশবান্ধব স্প্রে বা কীটনাশক পরামর্শ দরকার।',
    category: 'pest-disease',
    status: 'new',
    priority: 'medium',
    submittedAt: '2026-11-11T13:40:00Z'
  },
  {
    id: 'prob-106',
    farmerId: 'user-farmer-06',
    farmerName: 'মোঃ হারুনুর রশিদ',
    farmerPhone: '01309876543',
    farmerLocation: 'শেরপুর, বগুড়া',
    cropName: 'মরিচ',
    title: 'শীতের কুয়াশায় মরিচ গাছের ডাল মরা রোগ (Die-back)',
    description: 'কুয়াশার পর মরিচের ডগা উপর থেকে শুকিয়ে নিচের দিকে কালো হয়ে আসছে। পাতা ঝরে যাচ্ছে। উপযুক্ত ছত্রাকনাশক স্প্রে এর পরামর্শ প্রয়োজন।',
    category: 'weather',
    status: 'resolved',
    priority: 'high',
    submittedAt: '2026-11-05T10:00:00Z',
    assignedExpertId: 'user-expert-02',
    assignedExpertName: 'ড. তানভীর আহমেদ',
    solutionNote: 'আক্রান্ত ডাল কেটে ধ্বংস করতে হবে এবং কপার অক্সিক্লোরাইড (যেমন: কুপ্রোভিট) প্রতি লিটার পানিতে ২ গ্রাম হারে স্প্রে করতে হবে।',
    resolvedAt: '2026-11-07T12:00:00Z'
  }
];

export function getProblems(): CropProblem[] {
  try {
    if (typeof localStorage === 'undefined') {
      return [];
    }
    const raw = localStorage.getItem(STORAGE_KEY_PROBLEMS);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as CropProblem[];
  } catch (err) {
    console.error('Failed to load crop problems:', err);
    return [];
  }
}

export function saveProblems(problems: CropProblem[]): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_PROBLEMS, JSON.stringify(problems));
    }
  } catch (err) {
    console.error('Failed to save crop problems:', err);
  }
}

/**
 * Update Problem Status (new -> in-progress -> resolved)
 */
export function updateProblemStatus(
  problemId: string,
  newStatus: ProblemStatus,
  solutionNote?: string
): CropProblem {
  const problems = getProblems();
  const index = problems.findIndex(p => p.id === problemId);
  if (index === -1) {
    throw new Error('সমস্যাটি পাওয়া যায়নি।');
  }

  const problem = problems[index];
  problem.status = newStatus;
  if (newStatus === 'resolved') {
    problem.resolvedAt = new Date().toISOString();
    if (solutionNote) problem.solutionNote = solutionNote.trim();
  } else if (newStatus === 'in-progress' && solutionNote) {
    problem.solutionNote = solutionNote.trim();
  }

  problems[index] = problem;
  saveProblems(problems);

  // Sync with real backend REST API
  try {
    problemsApi.updateStatus(problemId, newStatus, solutionNote).catch(err => {
      console.warn('Backend problem status sync notice:', err?.message || err);
    });
  } catch { }

  // Automatic Audit Logging
  try {
    logAdminActivity({
      title: `সমস্যার স্ট্যাটাস পরিবর্তন: ${STATUS_LABELS_BN[newStatus]}`,
      description: `"${problem.title}" সমস্যার স্ট্যাটাস পরিবর্তন করে "${STATUS_LABELS_BN[newStatus]}" নির্ধারণ করা হয়েছে।`,
      category: 'system',
      level: newStatus === 'resolved' ? 'success' : 'info',
      targetName: problem.farmerName,
      targetId: problem.id
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return problem;
}

/**
 * Assign an Expert to a Crop Problem
 */
export function assignExpertToProblem(
  problemId: string,
  expertId: string,
  expertName: string
): CropProblem {
  const problems = getProblems();
  const index = problems.findIndex(p => p.id === problemId);
  if (index === -1) {
    throw new Error('সমস্যাটি পাওয়া যায়নি।');
  }

  const problem = problems[index];
  problem.assignedExpertId = expertId;
  problem.assignedExpertName = expertName;
  if (problem.status === 'new') {
    problem.status = 'in-progress';
  }

  problems[index] = problem;
  saveProblems(problems);

  // Sync with real backend REST API
  try {
    problemsApi.assignExpert(problemId, expertId, expertName).catch(err => {
      console.warn('Backend expert assign sync notice:', err?.message || err);
    });
  } catch { }

  // Automatic Audit Logging
  try {
    logAdminActivity({
      title: 'সমস্যায় বিশেষজ্ঞ নিয়োগ',
      description: `"${problem.title}" সমস্যায় কৃষি বিশেষজ্ঞ হিসেবে ${expertName}-কে নিযুক্ত করা হয়েছে।`,
      category: 'expert',
      level: 'info',
      targetName: expertName,
      targetId: problem.id
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return problem;
}

/**
 * Update Problem Priority (high, medium, normal)
 */
export function updateProblemPriority(
  problemId: string,
  priority: ProblemPriority
): CropProblem {
  const problems = getProblems();
  const index = problems.findIndex(p => p.id === problemId);
  if (index === -1) {
    throw new Error('সমস্যাটি পাওয়া যায়নি।');
  }

  const problem = problems[index];
  problem.priority = priority;

  problems[index] = problem;
  saveProblems(problems);

  // Sync with real backend REST API
  try {
    problemsApi.updatePriority(problemId, priority).catch(err => {
      console.warn('Backend problem priority sync notice:', err?.message || err);
    });
  } catch { }

  // Automatic Audit Logging
  try {
    logAdminActivity({
      title: `সমস্যার অগ্রাধিকার পরিবর্তন: ${PRIORITY_LABELS_BN[priority]}`,
      description: `"${problem.title}" সমস্যার অগ্রাধিকার পরিবর্তন করে "${PRIORITY_LABELS_BN[priority]}" নির্ধারণ করা হয়েছে।`,
      category: 'system',
      level: priority === 'high' ? 'warning' : 'info',
      targetName: problem.title,
      targetId: problem.id
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }

  return problem;
}

/**
 * Live API integration helpers
 */
export async function fetchProblemsFromApi(filter?: any): Promise<CropProblem[]> {
  try {
    const list = await problemsApi.getProblems(filter);
    if (Array.isArray(list) && list.length > 0) {
      saveProblems(list);
      return list;
    }
  } catch (err) {
    console.warn('Backend problems fetch notice:', err);
  }
  return getProblems();
}

export async function createProblemApi(dto: any): Promise<CropProblem> {
  try {
    const created = await problemsApi.createProblem(dto);
    if (created) {
      const current = getProblems();
      saveProblems([created, ...current]);
      return created;
    }
  } catch (err) {
    console.warn('Backend create problem notice:', err);
  }

  const fallback: CropProblem = {
    id: `prob-${Date.now().toString(36)}`,
    farmerId: dto.farmerId || 'user-farmer-01',
    farmerName: dto.farmerName || 'মো. আব্দুল করিম',
    farmerPhone: dto.farmerPhone || '01700000001',
    farmerLocation: dto.farmerLocation || 'বাংলাদেশ',
    cropName: dto.cropName,
    title: dto.title,
    description: dto.description,
    category: dto.category || 'pest-disease',
    status: 'new',
    priority: dto.priority || 'normal',
    submittedAt: new Date().toISOString()
  };
  const current = getProblems();
  saveProblems([fallback, ...current]);
  return fallback;
}

export async function resolveProblemWithPrescription(
  problemId: string,
  prescriptionData: any
): Promise<CropProblem> {
  try {
    const resolved = await problemsApi.resolveWithPrescription(problemId, prescriptionData);
    if (resolved) {
      const current = getProblems();
      const idx = current.findIndex(p => p.id === problemId);
      if (idx !== -1) {
        current[idx] = { ...current[idx], status: 'resolved', resolvedAt: new Date().toISOString(), ...resolved };
        saveProblems(current);
      }
      return current[idx] || resolved;
    }
  } catch (err) {
    console.warn('Backend prescription resolve notice:', err);
  }
  return updateProblemStatus(problemId, 'resolved', prescriptionData.advice || prescriptionData.recommendations);
}


