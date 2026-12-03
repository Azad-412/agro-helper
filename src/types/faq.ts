export type FaqStatus = 'draft' | 'published';

export interface FaqCategory {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
}

export interface AdminFaq {
  id: string;
  question: string;
  answer: string;
  categoryId: string;
  categoryName: string;
  status: FaqStatus;
  displayOrder: number;
  views: number;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
}

