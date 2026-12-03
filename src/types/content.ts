export type ContentCategory = 
  | 'advisory'         // কৃষি পরামর্শ
  | 'farming-guide'     // চাষাবাদ গাইড
  | 'pest-disease'      // রোগ ও বালাই প্রতিরোধ
  | 'fertilizer-soil'   // সার ও মাটি বিষয়ক তথ্য
  | 'weather'           // আবহাওয়া পরামর্শ
  | 'seasonal-tips';    // মৌসুমি কৃষি টিপস

export type ContentStatus = 'draft' | 'pending' | 'published';

export interface AdminContent {
  id: string;
  title: string;
  category: ContentCategory;
  shortDesc: string;
  fullContent: string;
  coverImage: string;
  relatedCropId?: string;
  relatedCropName?: string;
  tags: string[];
  authorName: string;
  authorRole: string;
  status: ContentStatus;
  views: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

