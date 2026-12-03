export type ProblemCategory = 
  | 'pest-disease'    // রোগ ও বালাই
  | 'fertilizer-soil' // সার ও মাটি
  | 'irrigation'      // সেচ সমস্যা
  | 'weather'         // আবহাওয়া
  | 'crop-selection'  // ফসল নির্বাচন
  | 'other';          // অন্যান্য

export type ProblemStatus = 'new' | 'in-progress' | 'resolved';

export type ProblemPriority = 'high' | 'medium' | 'normal';

export interface CropProblem {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  farmerLocation: string; // e.g. "শিবগঞ্জ, বগুড়া"
  cropName: string;       // e.g. "ধান", "আলু", "টমেটো"
  title: string;
  description: string;
  category: ProblemCategory;
  status: ProblemStatus;
  priority: ProblemPriority;
  submittedAt: string;    // ISO string
  assignedExpertId?: string;
  assignedExpertName?: string;
  solutionNote?: string;
  resolvedAt?: string;
  imageUrl?: string;
  prescription?: any;
}

