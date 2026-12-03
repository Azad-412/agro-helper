export type UserRole = 'farmer' | 'expert' | 'admin';

export type ExpertStatus = 'pending' | 'verified' | 'rejected';

export interface User {
  id: string;
  name: string;
  username?: string;
  phone: string;
  email?: string;
  role: UserRole;
  avatar?: string;
  preferredLanguage: 'bn' | 'en';
  createdAt: string;

  // Account status (active/inactive/suspended/deleted/archived)
  accountStatus?: 'active' | 'inactive' | 'suspended' | 'deleted' | 'archived';
  updatedAt?: string;

  // Farmer specific fields
  division?: string;
  district?: string;
  upazila?: string;
  unionVillage?: string;
  farmDetails?: string;
  landSize?: string;
  avatarUrl?: string;
  mainCrops?: string[];

  // Expert specific fields
  status?: ExpertStatus;
  verificationStatus?: ExpertStatus;
  rating?: number;
  totalSolvedCases?: number;
  qualifications?: string;
  specialization?: string;
  currentRoleOrg?: string;
  yearsExperience?: number;
  cropExpertise?: string[];
  credentials?: string;
  rejectionReason?: string;
  verifiedAt?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

