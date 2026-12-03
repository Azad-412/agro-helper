export interface Expert {
  id: string;
  nameBn: string;
  nameEn: string;
  titleBn: string;
  titleEn: string;
  institutionBn: string;
  institutionEn: string;
  specializationBn: string;
  specializationEn: string;
  cropsExpertiseBn: string[];
  cropsExpertiseEn: string[];
  experienceYears: number;
  totalConsultations: number;
  rating: number;
  image: string;
  verified: boolean;
  educationBn: string;
  educationEn: string;
  bioBn: string;
  bioEn: string;
  availableDaysBn: string;
  availableDaysEn: string;
  isDemo?: boolean;
}

export const EXPERTS_DATA: Expert[] = [];
