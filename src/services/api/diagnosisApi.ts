import { apiClient, ApiResponse, getAuthToken } from './apiClient';

export interface DiagnosisCaseImage {
  id: string;
  case_id: string;
  image_url: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}

export interface DiagnosisAiAnalysis {
  id: string;
  case_id: string;
  primary_diagnosis: string;
  confidence_score: number;
  identified_symptoms: string; // JSON array or string
  causative_agent_type: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutritional' | 'environmental' | 'unknown';
  severity_level: 'mild' | 'moderate' | 'severe' | 'critical';
  recommended_actions_ai: string;
  differential_diagnoses: string;
  raw_gemini_response?: string;
  created_at: string;
}

export interface DiagnosisEvent {
  id: string;
  case_id: string;
  actor_id?: string;
  actor_role: string;
  actor_name: string;
  event_type: string;
  event_title_bn: string;
  event_description_bn: string;
  metadata?: string;
  created_at: string;
}

export interface DiagnosisExpertNote {
  id: string;
  case_id: string;
  expert_id: string;
  expert_name: string;
  note: string;
  created_at: string;
}

export interface PrescriptionMedication {
  brandName: string;
  genericName?: string;
  dosage: string;
  frequency: string;
  duration: string;
  sprayInstructions?: string;
}

export interface DiagnosisPrescription {
  id: string;
  case_id: string;
  expert_id: string;
  expert_name: string;
  expert_specialty?: string;
  version: number;
  confirmed_diagnosis: string;
  disease_category: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutritional' | 'environmental' | 'other';
  observed_evidence?: string;
  cultural_management?: string;
  chemical_management?: string;
  medications?: PrescriptionMedication[] | string;
  safety_precautions?: string;
  pre_harvest_interval_days?: number;
  follow_up_recommended_date?: string;
  created_at: string;
  updated_at: string;
}

export interface DiagnosisFollowupImage {
  id: string;
  followup_id: string;
  image_url: string;
  file_size: number;
  created_at: string;
}

export interface DiagnosisFollowup {
  id: string;
  case_id: string;
  farmer_id: string;
  symptom_progression: 'improved' | 'unchanged' | 'worsened';
  farmer_observations?: string;
  observations?: string;
  farmerObservations?: string;
  expert_feedback?: string;
  status?: 'submitted' | 'reviewed';
  created_at: string;
  images?: DiagnosisFollowupImage[];
}

export interface DiagnosisCase {
  id: string;
  case_number: string;
  farmer_id: string;
  crop_name: string;
  crop_variety?: string;
  affected_part: string;
  crop_age_stage?: string;
  affected_area?: string;
  symptoms_description: string;
  symptoms_started_at?: string;
  previous_treatment?: string;
  division?: string;
  district?: string;
  upazila?: string;
  additional_notes?: string;
  status: 'pending_ai' | 'pending_expert' | 'in_review' | 'prescribed' | 'followup_pending' | 'resolved' | 'rejected';
  ai_status: 'pending' | 'completed' | 'failed';
  assigned_expert_id?: string;
  accepted_at?: string;
  resolved_at?: string;
  resolution_summary?: string;
  created_at: string;
  updated_at: string;
  // Joins & associations
  farmer_name?: string;
  farmer_phone?: string;
  expert_name?: string;
  expert_specialty?: string;
  thumbnail_url?: string;
  images?: DiagnosisCaseImage[];
  aiAnalysis?: DiagnosisAiAnalysis | null;
  events?: DiagnosisEvent[];
  expertNotes?: DiagnosisExpertNote[];
  prescriptions?: DiagnosisPrescription[];
  followups?: DiagnosisFollowup[];
}

export const diagnosisApi = {
  // 1. Farmer creates new diagnosis case
  async createCase(formData: FormData): Promise<ApiResponse<{ caseId: string; caseNumber: string }>> {
    return apiClient.postFormData<{ caseId: string; caseNumber: string }>('/diagnosis/cases', formData);
  },

  // 2. Get case details (safe role-based view)
  async getCaseDetails(caseId: string): Promise<ApiResponse<DiagnosisCase>> {
    return apiClient.get<DiagnosisCase>(`/diagnosis/cases/${caseId}`);
  },

  // 3. Farmer case history list
  async getFarmerCases(): Promise<ApiResponse<DiagnosisCase[]>> {
    return apiClient.get<DiagnosisCase[]>('/diagnosis/farmer/cases');
  },

  // 4. Expert unassigned available queue
  async getAvailableCasesForExpert(): Promise<ApiResponse<DiagnosisCase[]>> {
    return apiClient.get<DiagnosisCase[]>('/diagnosis/expert/available');
  },

  // 5. Expert assigned/in-review cases
  async getAssignedCasesForExpert(): Promise<ApiResponse<DiagnosisCase[]>> {
    return apiClient.get<DiagnosisCase[]>('/diagnosis/expert/assigned');
  },

  // 6. Expert atomic claim
  async acceptCase(caseId: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/cases/${caseId}/accept`);
  },

  // 7. Expert request more info
  async requestMoreInfo(caseId: string, notes: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/cases/${caseId}/request-info`, { notes });
  },

  // 8. Add expert note
  async addExpertNote(caseId: string, note: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/cases/${caseId}/notes`, { note });
  },

  // 9. Expert publish or update prescription
  async publishPrescription(
    caseId: string,
    data: {
      confirmedDiagnosis: string;
      diseaseCategory: string;
      observedEvidence?: string;
      culturalManagement?: string;
      chemicalManagement?: string;
      medications: PrescriptionMedication[];
      safetyPrecautions?: string;
      preHarvestIntervalDays?: number;
      followUpRecommendedDate?: string;
    }
  ): Promise<ApiResponse<{ prescriptionId: string; version: number }>> {
    return apiClient.post<{ prescriptionId: string; version: number }>(`/diagnosis/cases/${caseId}/prescription`, data);
  },

  // 10. Farmer submit follow-up
  async submitFollowup(caseId: string, formData: FormData): Promise<ApiResponse<{ followupId: string }>> {
    return apiClient.postFormData<{ followupId: string }>(`/diagnosis/cases/${caseId}/follow-up`, formData);
  },

  // 11. Expert or Admin resolve case
  async resolveCase(caseId: string, resolutionSummary?: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/cases/${caseId}/resolve`, { resolutionSummary });
  },

  // 11b. Expert or Admin reopen case
  async reopenCase(caseId: string, reason?: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/cases/${caseId}/reopen`, { reason });
  },

  // 12. Super Admin get all cases
  async getAllCasesForAdmin(params?: { status?: string; search?: string }): Promise<ApiResponse<DiagnosisCase[]>> {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.search) query.append('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiClient.get<DiagnosisCase[]>(`/diagnosis/admin/cases${qs}`);
  },

  // 13. Super Admin reassign case
  async reassignCaseByAdmin(caseId: string, newExpertId: string, reason: string): Promise<ApiResponse<void>> {
    return apiClient.post<void>(`/diagnosis/admin/cases/${caseId}/reassign`, { newExpertId, reason });
  },

  // 14. Get image authenticated stream URL with query token
  getImageStreamUrl(imageId: string): string {
    const token = getAuthToken();
    const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
    return `${API_BASE_URL}/diagnosis/images/${imageId}${token ? `?token=${encodeURIComponent(token)}` : ''}`;
  }
};
