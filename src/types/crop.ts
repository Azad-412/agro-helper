export type CropStatus = 'active' | 'inactive';

export interface CropCategory {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  status: CropStatus;
  cropCount?: number;
  createdAt: string;
}

export interface AdminCrop {
  id: string;
  nameBn: string;
  nameEn: string;
  botanicalName: string;
  categoryId: string;
  categoryBn: string;
  categoryEn: string;
  image: string;
  seasonBn: string;
  seasonEn: string;
  cultivationPeriodBn: string;
  soilTypeBn: string;
  shortDescBn: string;
  fullDescBn: string;
  fertilizerAndIrrigationBn: string;
  commonDiseasesBn: string[];
  status: CropStatus;
  views: number;
  createdAt: string;
  updatedAt: string;
}

