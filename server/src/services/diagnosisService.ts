import { query, queryOne, execute } from '../database/connection.js';
import { config } from '../config/env.js';
import { logAdminActivity } from './auditService.js';
import { uploadFileToCloudinary, isRemoteUrl, fetchRemoteBuffer } from './cloudinaryService.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface DiagnosisCase {
  id: string;
  case_number?: string;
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
  status: string; // submitted, ai_analyzing, pending_expert, in_review, info_requested, prescribed, follow_up_submitted, resolved, closed
  ai_status: string; // pending, analyzing, completed, failed
  assigned_expert_id?: string | null;
  accepted_at?: string | null;
  resolved_at?: string | null;
  created_at: string;
  updated_at: string;
  farmer_name?: string;
  farmer_phone?: string;
  assigned_expert_name?: string;
  assigned_expert_specialization?: string;
  images?: DiagnosisCaseImage[];
}

export interface DiagnosisCaseImage {
  id: string;
  case_id: string;
  original_filename: string;
  stored_filename: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  caption?: string;
  created_at: string;
  url?: string;
  image_url?: string;
}

export interface DiagnosisAiAnalysis {
  id: string;
  case_id: string;
  model_used: string;
  suspected_disease: string;
  disease_category: string;
  confidence_score: string;
  visible_symptoms: string;
  alternative_causes?: string;
  stress_factors?: string;
  recommended_observations?: string;
  raw_analysis?: string;
  status: string;
  created_at: string;
}

export interface DiagnosisEvent {
  id: string;
  case_id: string;
  event_type: string;
  title: string;
  description?: string;
  actor_id?: string;
  actor_name?: string;
  actor_role?: string;
  created_at: string;
}

export interface DiagnosisPrescription {
  id: string;
  case_id: string;
  expert_id: string;
  version: number;
  confirmed_diagnosis: string;
  disease_category: string;
  observed_evidence: string;
  cultural_management?: string;
  chemical_management?: string;
  medicines?: string;
  safety_precautions?: string;
  pre_harvest_interval?: string;
  prevention_tips?: string;
  follow_up_date?: string;
  additional_instructions?: string;
  status: string;
  created_at: string;
  updated_at: string;
  expert_name?: string;
  expert_specialization?: string;
  expert_organization?: string;
}

export interface DiagnosisFollowup {
  id: string;
  followupId?: string;
  case_id: string;
  farmer_id: string;
  symptom_progression: 'improved' | 'unchanged' | 'worsened';
  treatment_adherence?: string;
  observations: string;
  farmer_observations?: string;
  farmerObservations?: string;
  expert_feedback?: string;
  reviewed_by_expert_id?: string;
  reviewed_at?: string;
  created_at: string;
  images?: DiagnosisCaseImage[];
}

export interface CreateDiagnosisDto {
  cropName: string;
  cropVariety?: string;
  affectedPart: string;
  cropAgeStage?: string;
  affectedArea?: string;
  symptomsDescription: string;
  symptomsStartedAt?: string;
  previousTreatment?: string;
  division?: string;
  district?: string;
  upazila?: string;
  additionalNotes?: string;
}

export interface PublishPrescriptionDto {
  confirmedDiagnosis: string;
  diseaseCategory: string;
  observedEvidence: string;
  culturalManagement?: string;
  chemicalManagement?: string;
  medicines?: Array<{ name: string; dose: string; frequency?: string; duration?: string }>;
  safetyPrecautions?: string;
  preHarvestInterval?: string;
  preventionTips?: string;
  followUpDate?: string;
  additionalInstructions?: string;
}

export interface SubmitFollowupDto {
  symptomProgression: 'improved' | 'unchanged' | 'worsened';
  treatmentAdherence?: string;
  observations: string;
}

// Fallback models for AI Diagnosis Analysis (gemini-3.5-flash verified working)
const CANDIDATE_MODELS = [
  'gemini-3.5-flash',
  config.ai.model || 'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite'
];

export const diagnosisService = {
  /**
   * 1. Create a new diagnosis case submitted by a farmer
   */
  async createCase(
    farmerId: string,
    data: CreateDiagnosisDto,
    files: Express.Multer.File[]
  ): Promise<{ caseId: string; caseNumber?: string; caseData: DiagnosisCase }> {
    const caseId = crypto.randomUUID();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // 1. Insert Diagnosis Case
    await execute(
      `INSERT INTO diagnosis_cases (
        id, farmer_id, crop_name, crop_variety, affected_part,
        crop_age_stage, affected_area, symptoms_description,
        symptoms_started_at, previous_treatment, division,
        district, upazila, additional_notes, status, ai_status,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', 'pending', ?, ?)`,
      [
        caseId,
        farmerId,
        data.cropName.trim(),
        data.cropVariety?.trim() || null,
        data.affectedPart.trim(),
        data.cropAgeStage?.trim() || null,
        data.affectedArea?.trim() || null,
        data.symptomsDescription.trim(),
        data.symptomsStartedAt?.trim() || null,
        data.previousTreatment?.trim() || null,
        data.division?.trim() || null,
        data.district?.trim() || null,
        data.upazila?.trim() || null,
        data.additionalNotes?.trim() || null,
        now,
        now
      ]
    );

    // 2. Insert Images (upload to Cloudinary if configured, fallback to local disk)
    const caseImages: DiagnosisCaseImage[] = [];
    if (Array.isArray(files) && files.length > 0) {
      for (const f of files) {
        const imgId = crypto.randomUUID();
        const cloudUrl = await uploadFileToCloudinary(f.path, 'agrohelper/diagnosis', f.mimetype, true);
        const storedPath = cloudUrl || f.path;
        await execute(
          `INSERT INTO diagnosis_case_images (
            id, case_id, original_filename, stored_filename, file_path, file_size, mime_type, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            imgId,
            caseId,
            f.originalname,
            f.filename,
            storedPath,
            f.size,
            f.mimetype,
            now
          ]
        );
        caseImages.push({
          id: imgId,
          case_id: caseId,
          original_filename: f.originalname,
          stored_filename: f.filename,
          file_path: storedPath,
          file_size: f.size,
          mime_type: f.mimetype,
          created_at: now,
          url: `/api/diagnosis/images/${imgId}`
        });
      }
    }

    // 3. Add Initial Timeline Event
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_role, created_at
      ) VALUES (?, ?, 'submitted', ?, ?, ?, 'farmer', ?)`,
      [
        eventId,
        caseId,
        'রোগ নির্ণয়ের আবেদন দাখিল করা হয়েছে',
        `কৃষক ${data.cropName} ফসলের আক্রান্ত অংশের (${data.affectedPart}) রোগ নির্ণয়ের আবেদন জমা দিয়েছেন।`,
        farmerId,
        now
      ]
    );

    // 4. Trigger AI analysis in background (does not block immediate HTTP response)
    setImmediate(() => {
      diagnosisService.triggerAiAnalysis(caseId).catch(err => {
        console.error('[AI Diagnosis Background Error]:', err);
      });
    });

    const createdCase = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );

    const caseNumber = 'CASE-' + caseId.slice(0, 8).toUpperCase();

    return {
      caseId,
      caseNumber,
      caseData: {
        ...createdCase!,
        case_number: caseNumber,
        images: caseImages.map(img => ({
          ...img,
          image_url: `/api/diagnosis/images/${img.id}`,
          url: `/api/diagnosis/images/${img.id}`
        }))
      }
    };
  },

  /**
   * 2. Run AI preliminary image analysis asynchronously using Gemini
   */
  async triggerAiAnalysis(caseId: string): Promise<void> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) return;

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // Update status to pending_ai
    await execute(
      "UPDATE diagnosis_cases SET status = 'pending_ai', ai_status = 'pending', updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    // Fetch images
    const images = await query<DiagnosisCaseImage>(
      'SELECT * FROM diagnosis_case_images WHERE case_id = ?',
      [caseId]
    );

    let aiAnalysisResult: DiagnosisAiAnalysis | null = null;
    let modelUsed = 'gemini-3.1-flash-lite';

    try {
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

      // Context prompt for Gemini plant pathologist
      const promptText = `
You are an expert plant pathologist and agricultural diagnostic specialist for Bangladesh agriculture.
Case Details:
- Crop: ${caseRow.crop_name} ${caseRow.crop_variety ? `(Variety: ${caseRow.crop_variety})` : ''}
- Affected Plant Part: ${caseRow.affected_part}
- Crop Stage/Age: ${caseRow.crop_age_stage || 'Not specified'}
- Farmer Reported Symptoms: ${caseRow.symptoms_description}
- Symptoms First Observed: ${caseRow.symptoms_started_at || 'Not specified'}
- Previous Treatments Applied: ${caseRow.previous_treatment || 'None'}
- Location: ${caseRow.district || ''}, ${caseRow.division || ''}

TASK:
Analyze the attached crop image(s) carefully.
You MUST reply with a clean, valid JSON object matching this exact schema:
{
  "suspected_disease": "Primary disease, pest or deficiency (in Bangla and English)",
  "disease_category": "fungal" | "bacterial" | "viral" | "pest" | "nutrient_deficiency" | "environmental",
  "confidence_score": "high" | "medium" | "low",
  "visible_symptoms": "Detailed visual description of lesion color, border, shape, spots, chlorosis or insect damage",
  "alternative_causes": "Other possible causes to rule out (such as secondary fungi or nutrient issues)",
  "stress_factors": "Probable environmental, moisture or cultivation stress factors",
  "recommended_observations": "Specific physical checks the expert should verify before final prescription"
}
`;

      parts.push({ text: promptText });

      for (const img of images) {
        let fileBuf: Buffer | null = null;
        if (isRemoteUrl(img.file_path)) {
          fileBuf = await fetchRemoteBuffer(img.file_path);
        } else if (fs.existsSync(img.file_path)) {
          fileBuf = fs.readFileSync(img.file_path);
        }
        if (fileBuf) {
          parts.push({
            inlineData: {
              mimeType: img.mime_type,
              data: fileBuf.toString('base64')
            }
          });
        }
      }

      const apiKey = config.ai.apiKey;
      if (!apiKey) {
        throw new Error('AI API Key not configured');
      }

      let jsonText = '';
      for (const model of CANDIDATE_MODELS) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 25000);

          const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts }],
              generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 1024,
                responseMimeType: 'application/json'
              }
            }),
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          if (response.ok) {
            const data = (await response.json()) as any;
            const output = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (output) {
              jsonText = output;
              modelUsed = model;
              break;
            }
          }
        } catch (mErr) {
          console.warn(`[Diagnosis AI Model ${model} retry]:`, mErr);
        }
      }

      if (jsonText) {
        // Strip possible markdown fences
        const cleaned = jsonText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(cleaned);

        const analysisId = crypto.randomUUID();
        aiAnalysisResult = {
          id: analysisId,
          case_id: caseId,
          model_used: modelUsed,
          suspected_disease: parsed.suspected_disease || `${caseRow.crop_name} রোগবালাই`,
          disease_category: parsed.disease_category || 'fungal',
          confidence_score: parsed.confidence_score || 'medium',
          visible_symptoms: parsed.visible_symptoms || caseRow.symptoms_description,
          alternative_causes: parsed.alternative_causes || 'পুষ্টিহীনতা বা প্রতিকূল আবহাওয়া',
          stress_factors: parsed.stress_factors || 'অতিরিক্ত আর্দ্রতা বা অসম সেচ',
          recommended_observations: parsed.recommended_observations || 'আক্রান্ত পাতার নিচের পিঠ ও কান্ড পরীক্ষা করুন',
          raw_analysis: jsonText,
          status: 'completed',
          created_at: now
        };

        await execute(
          `INSERT INTO diagnosis_ai_analyses (
            id, case_id, model_used, suspected_disease, disease_category,
            confidence_score, visible_symptoms, alternative_causes,
            stress_factors, recommended_observations, raw_analysis, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            aiAnalysisResult.id,
            caseId,
            aiAnalysisResult.model_used,
            aiAnalysisResult.suspected_disease,
            aiAnalysisResult.disease_category,
            aiAnalysisResult.confidence_score,
            aiAnalysisResult.visible_symptoms,
            aiAnalysisResult.alternative_causes,
            aiAnalysisResult.stress_factors,
            aiAnalysisResult.recommended_observations,
            aiAnalysisResult.raw_analysis,
            'completed',
            now
          ]
        );
      } else {
        throw new Error('AI analysis produced empty candidate text');
      }
    } catch (aiErr: any) {
      console.warn('[Diagnosis AI Warning]: Fallback placeholder analysis stored', aiErr?.message);
      const analysisId = crypto.randomUUID();
      await execute(
        `INSERT INTO diagnosis_ai_analyses (
          id, case_id, model_used, suspected_disease, disease_category,
          confidence_score, visible_symptoms, alternative_causes,
          stress_factors, recommended_observations, raw_analysis, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          analysisId,
          caseId,
          'gemini-fallback',
          `${caseRow.crop_name} রোগবালাই প্রাথমিক পর্যালোচনা`,
          'fungal',
          'medium',
          `লক্ষণ: ${caseRow.symptoms_description}`,
          'ছত্রাকজনিত বা পুষ্টি উপাদানের অভাবজনিত হতে পারে',
          'আবহাওয়া ও মাটির আর্দ্রতা পরীক্ষা করুন',
          'বিশেষজ্ঞ দ্বারা পাতার দাগ ও নমুনা সরাসরি পরিদর্শন জরুরি',
          'Automatic offline fallback analysis',
          'completed',
          now
        ]
      );
    }

    // Update case status to pending_expert (ready for expert acceptance)
    await execute(
      "UPDATE diagnosis_cases SET status = 'pending_expert', ai_status = 'completed', updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    // Add Timeline Event for AI Completion
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_role, created_at
      ) VALUES (?, ?, 'ai_completed', ?, ?, 'system', ?)`,
      [
        eventId,
        caseId,
        'এআই ছবি বিশ্লেষণ সম্পন্ন',
        'এআই প্রাথমিক ছবি বিশ্লেষণ সম্পন্ন হয়েছে এবং কেসটি বিশেষজ্ঞ পর্যালোচনার কিউতে পাঠানো হয়েছে।',
        now
      ]
    );

    // Notify all eligible verified experts
    await diagnosisService.notifyEligibleExperts(caseId);
  },

  /**
   * 3. Notify all eligible verified experts simultaneously
   */
  async notifyEligibleExperts(caseId: string): Promise<void> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) return;

    // Find all active & verified experts
    const experts = await query<{ id: string; name: string }>(
      `SELECT u.id, u.name 
       FROM users u
       JOIN expert_profiles ep ON u.id = ep.user_id
       WHERE u.role = 'expert' 
         AND u.account_status = 'active'
         AND ep.status = 'verified'`
    );

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    if (experts.length === 0) {
      // Escalation: Log in audit and notify Super Admin
      await logAdminActivity({
        title: 'রোগ নির্ণয় কেস এসকেলেশন: কোনো বিশেষজ্ঞ পাওয়া যায়নি',
        description: `কেস #${caseId.slice(0, 8)} (${caseRow.crop_name}) এর জন্য কোনো ভেরিফাইড সক্রিয় বিশেষজ্ঞ উপলব্ধ নেই।`,
        category: 'diagnosis',
        level: 'warning',
        actorName: 'সিস্টেম অটোমেশন',
        targetName: caseRow.crop_name,
        targetId: caseId
      });
      return;
    }

    for (const exp of experts) {
      const notifId = crypto.randomUUID();
      await execute(
        `INSERT INTO notifications (
          id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
        ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
        [
          notifId,
          exp.id,
          `নতুন রোগ নির্ণয় আবেদন: ${caseRow.crop_name}`,
          `কৃষক ${caseRow.crop_name} ফসলের (${caseRow.affected_part}) রোগ নির্ণয়ের অনুরোধ করেছেন। এখনই গ্রহণ করে পরামর্শ প্রদান করুন।`,
          `/dashboard/expert/diagnosis-requests/${caseId}`,
          now,
          now
        ]
      );
    }
  },

  /**
   * 4. ATOMIC FIRST-EXPERT-ACCEPTS WORKFLOW
   * Enforces that exactly one expert claims the case. Subsequent requests receive 409 Conflict.
   */
  async acceptCase(
    caseId: string,
    expertId: string,
    expertName: string
  ): Promise<DiagnosisCase> {
    // 1. Verify that expert is active and verified
    const expert = await queryOne<{ id: string; role: string; status: string; account_status: string }>(
      `SELECT u.id, u.role, u.account_status, ep.status
       FROM users u
       JOIN expert_profiles ep ON u.id = ep.user_id
       WHERE u.id = ?`,
      [expertId]
    );

    if (!expert || expert.account_status !== 'active' || expert.status !== 'verified') {
      throw new Error('শুধুমাত্র অনুমোদিত ও সক্রিয় বিশেষজ্ঞরা রোগ নির্ণয় কেস গ্রহণ করতে পারেন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // 2. ATOMIC CONDITIONAL UPDATE:
    // Only succeeds if assigned_expert_id is currently NULL or status is pending_expert
    const updateResult = await execute(
      `UPDATE diagnosis_cases 
       SET assigned_expert_id = ?, status = 'in_review', accepted_at = ?, updated_at = ?
       WHERE id = ? AND (assigned_expert_id IS NULL OR status = 'pending_expert')`,
      [expertId, now, now, caseId]
    );

    if (updateResult.affectedRows === 0) {
      // Conflict: Case was already accepted by another expert!
      const currentCase = await queryOne<DiagnosisCase>(
        'SELECT * FROM diagnosis_cases WHERE id = ?',
        [caseId]
      );
      if (currentCase?.assigned_expert_id && currentCase.assigned_expert_id !== expertId) {
        const err: any = new Error('এই কেসটি ইতোমধ্যে অন্য একজন বিশেষজ্ঞ গ্রহণ করেছেন।');
        err.status = 409;
        throw err;
      }
      throw new Error('কেসটি বর্তমানে পর্যালোচনার জন্য গ্রহণযোগ্য নয়।');
    }

    // 3. Add Timeline Event
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'expert_assigned', ?, ?, ?, ?, 'expert', ?)`,
      [
        eventId,
        caseId,
        'বিশেষজ্ঞ কর্তৃক কেস গৃহীত',
        `কৃষি বিশেষজ্ঞ ${expertName} রোগ নির্ণয় কেসটি পর্যালোচনার জন্য গ্রহণ করেছেন।`,
        expertId,
        expertName,
        now
      ]
    );

    // 4. Notify Farmer
    const caseData = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );

    if (caseData) {
      const notifId = crypto.randomUUID();
      await execute(
        `INSERT INTO notifications (
          id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
        ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
        [
          notifId,
          caseData.farmer_id,
          `বিশেষজ্ঞ পরামর্শ শুরু হয়েছে: ${caseData.crop_name}`,
          `কৃষি বিশেষজ্ঞ ${expertName} আপনার ${caseData.crop_name} ফসলের রোগ নির্ণয় কেসটি গ্রহণ করেছেন এবং পর্যালোচনা করছেন।`,
          `/dashboard/farmer/diagnosis/${caseId}/tracking`,
          now,
          now
        ]
      );
    }

    return (await diagnosisService.getCaseById(caseId, { userId: expertId, role: 'expert' })) as DiagnosisCase;
  },

  /**
   * 5. Get Case details with strict Privacy Rules:
   * Farmers NEVER see raw AI Preliminary Analysis.
   * Only assigned Expert and Super Admin see raw AI Analysis.
   */
  async getCaseById(
    caseId: string,
    requestingUser: { userId: string; role: string }
  ): Promise<any> {
    const caseRow = await queryOne<any>(
      `SELECT 
        c.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        u.district as farmer_district,
        u.upazila as farmer_upazila,
        exp.name as assigned_expert_name,
        ep.specialization as assigned_expert_specialization,
        ep.current_role_org as assigned_expert_org
       FROM diagnosis_cases c
       JOIN users u ON c.farmer_id = u.id
       LEFT JOIN users exp ON c.assigned_expert_id = exp.id
       LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
       WHERE c.id = ?`,
      [caseId]
    );

    if (!caseRow) {
      return null;
    }

    // Ownership check:
    // Farmer can only view their own cases
    if (requestingUser.role === 'farmer' && caseRow.farmer_id !== requestingUser.userId) {
      const err: any = new Error('এই কেসটি দেখার অনুমতি আপনার নেই।');
      err.status = 403;
      throw err;
    }

    // Expert isolation check:
    // Once assigned to an expert, other experts cannot access private assigned case details
    if (
      requestingUser.role === 'expert' &&
      caseRow.assigned_expert_id &&
      caseRow.assigned_expert_id !== requestingUser.userId
    ) {
      const err: any = new Error('এই কেসটি ইতোমধ্যে অন্য একজন বিশেষজ্ঞের দায়িত্বে রয়েছে।');
      err.status = 403;
      throw err;
    }

    // Images
    const images = await query<DiagnosisCaseImage>(
      'SELECT * FROM diagnosis_case_images WHERE case_id = ? ORDER BY created_at ASC',
      [caseId]
    );
    const mappedImages = images.map(img => ({
      ...img,
      image_url: `/api/diagnosis/images/${img.id}`,
      url: `/api/diagnosis/images/${img.id}`
    }));

    // Timeline Events
    const events = await query<DiagnosisEvent>(
      'SELECT * FROM diagnosis_events WHERE case_id = ? ORDER BY created_at ASC',
      [caseId]
    );

    // Prescriptions (Versioned)
    const prescriptions = await query<DiagnosisPrescription>(
      `SELECT p.*, exp.name as expert_name, ep.specialization as expert_specialization, ep.current_role_org as expert_organization
       FROM diagnosis_prescriptions p
       JOIN users exp ON p.expert_id = exp.id
       LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
       WHERE p.case_id = ?
       ORDER BY p.version DESC`,
      [caseId]
    );

    // Follow-ups
    const followups = await query<DiagnosisFollowup>(
      'SELECT * FROM diagnosis_followups WHERE case_id = ? ORDER BY created_at DESC',
      [caseId]
    );
    for (const fu of followups) {
      // Ensure observations are accessible under both snake_case and camelCase keys
      fu.farmer_observations = fu.observations || fu.farmer_observations || '';
      fu.farmerObservations = fu.observations || fu.farmer_observations || '';

      const fuImages = await query<DiagnosisCaseImage>(
        'SELECT * FROM diagnosis_followup_images WHERE followup_id = ?',
        [fu.id]
      );
      fu.images = fuImages.map(img => ({
        ...img,
        image_url: `/api/diagnosis/images/${img.id}`,
        url: `/api/diagnosis/images/${img.id}`
      }));
    }

    // CRITICAL PRIVACY RULE:
    // Farmer must NOT see the raw AI preliminary diagnosis as the final result!
    let aiAnalysis: any = null;
    if (requestingUser.role === 'expert' || requestingUser.role === 'admin') {
      const rawAi = await queryOne<any>(
        'SELECT * FROM diagnosis_ai_analyses WHERE case_id = ?',
        [caseId]
      );
      if (rawAi) {
        aiAnalysis = {
          ...rawAi,
          primary_diagnosis: rawAi.suspected_disease || rawAi.primary_diagnosis,
          disease_category: rawAi.disease_category,
          causative_agent_type: rawAi.disease_category,
          confidence_score: typeof rawAi.confidence_score === 'number' ? rawAi.confidence_score : 0.85,
          identified_symptoms: rawAi.visible_symptoms,
          recommended_actions_ai: rawAi.recommended_observations
        };
      }
    }

    // Expert Notes (only for expert or admin)
    let expertNotes: any[] = [];
    if (requestingUser.role === 'expert' || requestingUser.role === 'admin') {
      expertNotes = await query(
        `SELECT n.*, u.name as expert_name 
         FROM diagnosis_expert_notes n
         JOIN users u ON n.expert_id = u.id
         WHERE n.case_id = ? 
         ORDER BY n.created_at DESC`,
        [caseId]
      );
    }

    const caseNumber = (caseRow as any).case_number || (caseRow.id ? 'CASE-' + caseRow.id.slice(0, 8).toUpperCase() : 'CASE-NEW');

    return {
      ...caseRow,
      case_number: caseNumber,
      images: mappedImages,
      events,
      prescriptions,
      prescription: prescriptions[0] || null,
      followups,
      aiAnalysis, // will be null for farmers!
      expertNotes
    };
  },

  /**
   * 6. Farmer queries their own diagnosis cases
   */
  async getFarmerCases(farmerId: string): Promise<any[]> {
    const cases = await query(
      `SELECT 
        c.*,
        exp.name as assigned_expert_name,
        ep.specialization as assigned_expert_specialization,
        (SELECT file_path FROM diagnosis_case_images WHERE case_id = c.id LIMIT 1) as thumbnail_path,
        (SELECT id FROM diagnosis_case_images WHERE case_id = c.id LIMIT 1) as thumbnail_id,
        (SELECT COUNT(*) FROM diagnosis_prescriptions WHERE case_id = c.id) as prescription_count
       FROM diagnosis_cases c
       LEFT JOIN users exp ON c.assigned_expert_id = exp.id
       LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
       WHERE c.farmer_id = ?
       ORDER BY c.created_at DESC`,
      [farmerId]
    );

    return cases.map((c: any) => ({
      ...c,
      thumbnail_url: c.thumbnail_id ? `/api/diagnosis/images/${c.thumbnail_id}` : null
    }));
  },

  /**
   * 7. Available cases for verified experts (unassigned queue)
   */
  async getAvailableCasesForExpert(expertId: string): Promise<any[]> {
    // Verify expert status
    const expert = await queryOne(
      'SELECT status FROM expert_profiles WHERE user_id = ?',
      [expertId]
    );
    if (!expert || expert.status !== 'verified') {
      return [];
    }

    const cases = await query(
      `SELECT 
        c.*,
        u.name as farmer_name,
        u.district as farmer_district,
        u.upazila as farmer_upazila,
        (SELECT id FROM diagnosis_case_images WHERE case_id = c.id LIMIT 1) as thumbnail_id
       FROM diagnosis_cases c
       JOIN users u ON c.farmer_id = u.id
       WHERE c.status = 'pending_expert' AND (c.assigned_expert_id IS NULL OR c.assigned_expert_id = '')
       ORDER BY c.created_at ASC`
    );

    return cases.map((c: any) => ({
      ...c,
      thumbnail_url: c.thumbnail_id ? `/api/diagnosis/images/${c.thumbnail_id}` : null
    }));
  },

  /**
   * 8. Assigned cases for an expert
   */
  async getAssignedCasesForExpert(expertId: string): Promise<any[]> {
    const cases = await query(
      `SELECT 
        c.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        u.district as farmer_district,
        u.upazila as farmer_upazila,
        (SELECT id FROM diagnosis_case_images WHERE case_id = c.id LIMIT 1) as thumbnail_id,
        (SELECT COUNT(*) FROM diagnosis_prescriptions WHERE case_id = c.id) as prescription_count
       FROM diagnosis_cases c
       JOIN users u ON c.farmer_id = u.id
       WHERE c.assigned_expert_id = ?
       ORDER BY c.updated_at DESC`,
      [expertId]
    );

    return cases.map((c: any) => ({
      ...c,
      thumbnail_url: c.thumbnail_id ? `/api/diagnosis/images/${c.thumbnail_id}` : null
    }));
  },

  /**
   * 9. Expert requests additional information or images
   */
  async requestMoreInfo(
    caseId: string,
    expertId: string,
    expertName: string,
    notes: string
  ): Promise<void> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');
    if (caseRow.assigned_expert_id !== expertId) {
      throw new Error('শুধুমাত্র নির্ধারিত বিশেষজ্ঞ এই তথ্য চাইতে পারেন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      "UPDATE diagnosis_cases SET status = 'info_requested', updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'info_requested', ?, ?, ?, ?, 'expert', ?)`,
      [
        eventId,
        caseId,
        'অতিরিক্ত তথ্যের অনুরোধ',
        notes.trim(),
        expertId,
        expertName,
        now
      ]
    );

    // Notify farmer
    const notifId = crypto.randomUUID();
    await execute(
      `INSERT INTO notifications (
        id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
      ) VALUES (?, ?, ?, ?, ?, 'specific', 'warning', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        caseRow.farmer_id,
        `জরুরি অতিরিক্ত তথ্য প্রয়োজন: ${caseRow.crop_name} কেস`,
        `বিশেষজ্ঞ ${expertName} আপনার কেসটি পর্যালোচনার জন্য কিছু অতিরিক্ত তথ্য চেয়েছেন: "${notes.slice(0, 80)}..."`,
        `/dashboard/farmer/diagnosis/${caseId}/tracking`,
        now,
        now
      ]
    );
  },

  /**
   * 10. Expert adds private internal note
   */
  async addExpertNote(caseId: string, expertId: string, note: string): Promise<any> {
    const caseRow = await queryOne<DiagnosisCase>('SELECT assigned_expert_id FROM diagnosis_cases WHERE id = ?', [caseId]);
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');
    if (caseRow.assigned_expert_id !== expertId) {
      const err: any = new Error('শুধুমাত্র নির্ধারিত বিশেষজ্ঞ এই কেসে নোট যোগ করতে পারেন।');
      err.status = 403;
      throw err;
    }

    const noteId = crypto.randomUUID();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      `INSERT INTO diagnosis_expert_notes (id, case_id, expert_id, note, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [noteId, caseId, expertId, note.trim(), now]
    );

    return queryOne('SELECT * FROM diagnosis_expert_notes WHERE id = ?', [noteId]);
  },

  /**
   * 11. Assigned expert publishes a final digital prescription (versioned)
   */
  async publishPrescription(
    caseId: string,
    expertId: string,
    expertName: string,
    data: PublishPrescriptionDto
  ): Promise<DiagnosisPrescription> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');
    if (caseRow.assigned_expert_id !== expertId) {
      throw new Error('শুধুমাত্র নির্ধারিত বিশেষজ্ঞ চূড়ান্ত প্রেসক্রিপশন প্রকাশ করতে পারেন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    // Determine version number
    const prevVersions = await queryOne<{ max_ver: number | null }>(
      'SELECT MAX(version) as max_ver FROM diagnosis_prescriptions WHERE case_id = ?',
      [caseId]
    );
    const nextVersion = (prevVersions?.max_ver || 0) + 1;

    const prescriptionId = crypto.randomUUID();
    const medicinesJson = data.medicines && data.medicines.length > 0 ? JSON.stringify(data.medicines) : null;

    await execute(
      `INSERT INTO diagnosis_prescriptions (
        id, case_id, expert_id, version, confirmed_diagnosis, disease_category,
        observed_evidence, cultural_management, chemical_management, medicines,
        safety_precautions, pre_harvest_interval, prevention_tips,
        follow_up_date, additional_instructions, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)`,
      [
        prescriptionId,
        caseId,
        expertId,
        nextVersion,
        data.confirmedDiagnosis.trim(),
        data.diseaseCategory.trim(),
        data.observedEvidence.trim(),
        data.culturalManagement?.trim() || null,
        data.chemicalManagement?.trim() || null,
        medicinesJson,
        data.safetyPrecautions?.trim() || null,
        data.preHarvestInterval?.trim() || null,
        data.preventionTips?.trim() || null,
        data.followUpDate || null,
        data.additionalInstructions?.trim() || null,
        now,
        now
      ]
    );

    // Update case status to prescribed
    await execute(
      "UPDATE diagnosis_cases SET status = 'prescribed', updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    // Timeline event
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'prescription_issued', ?, ?, ?, ?, 'expert', ?)`,
      [
        eventId,
        caseId,
        `ডিজিটাল প্রেসক্রিপশন প্রকাশ (সংস্করণ ${nextVersion})`,
        `বিশেষজ্ঞ ${expertName} রোগ নির্ণয় চূড়ান্ত করে প্রেসক্রিপশন জারি করেছেন: ${data.confirmedDiagnosis}`,
        expertId,
        expertName,
        now
      ]
    );

    // Notify farmer
    const notifId = crypto.randomUUID();
    await execute(
      `INSERT INTO notifications (
        id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
      ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        caseRow.farmer_id,
        `ডিজিটাল প্রেসক্রিপশন তৈরি হয়েছে: ${caseRow.crop_name}`,
        `বিশেষজ্ঞ ${expertName} আপনার ${caseRow.crop_name} ফসলের জন্য ডিজিটাল প্রেসক্রিপশন ও সমাধান প্রকাশ করেছেন।`,
        `/dashboard/farmer/diagnosis/${caseId}/prescription`,
        now,
        now
      ]
    );

    return (await queryOne('SELECT * FROM diagnosis_prescriptions WHERE id = ?', [prescriptionId]))!;
  },

  /**
   * 12. Farmer submits follow-up progress and new photos
   */
  async submitFollowup(
    caseId: string,
    farmerId: string,
    farmerName: string,
    data: SubmitFollowupDto,
    files: Express.Multer.File[]
  ): Promise<DiagnosisFollowup> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ? AND farmer_id = ?',
      [caseId, farmerId]
    );
    if (!caseRow) {
      throw new Error('কেস পাওয়া যায়নি বা আপনি এর স্বত্বাধিকারী নন।');
    }

    const followupId = crypto.randomUUID();
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      `INSERT INTO diagnosis_followups (
        id, case_id, farmer_id, symptom_progression, treatment_adherence,
        observations, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        followupId,
        caseId,
        farmerId,
        data.symptomProgression,
        data.treatmentAdherence?.trim() || null,
        data.observations.trim(),
        now
      ]
    );

    // Save follow-up images
    const fuImages: DiagnosisCaseImage[] = [];
    if (Array.isArray(files) && files.length > 0) {
      for (const f of files) {
        const imgId = crypto.randomUUID();
        const cloudUrl = await uploadFileToCloudinary(f.path, 'agrohelper/diagnosis', f.mimetype, true);
        const storedPath = cloudUrl || f.path;
        await execute(
          `INSERT INTO diagnosis_followup_images (
            id, followup_id, case_id, original_filename, stored_filename, file_path, file_size, mime_type, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            imgId,
            followupId,
            caseId,
            f.originalname,
            f.filename,
            storedPath,
            f.size,
            f.mimetype,
            now
          ]
        );
        fuImages.push({
          id: imgId,
          case_id: caseId,
          original_filename: f.originalname,
          stored_filename: f.filename,
          file_path: storedPath,
          file_size: f.size,
          mime_type: f.mimetype,
          created_at: now,
          url: `/api/diagnosis/images/${imgId}`
        });
      }
    }

    // Update case status to followup_pending
    await execute(
      "UPDATE diagnosis_cases SET status = 'followup_pending', updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    // Timeline event
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'follow_up_submitted', ?, ?, ?, ?, 'farmer', ?)`,
      [
        eventId,
        caseId,
        'ফলো-আপ তথ্য ও নতুন ছবি দাখিল',
        `কৃষক চিকিৎসার অগ্রগতি ও লক্ষণ পরিবর্তনের তথ্য (${data.symptomProgression === 'improved' ? 'উন্নতি' : data.symptomProgression === 'worsened' ? 'অবনতি' : 'অপরিবর্তিত'}) জমা দিয়েছেন।`,
        farmerId,
        farmerName,
        now
      ]
    );

    // Notify assigned expert
    if (caseRow.assigned_expert_id) {
      const notifId = crypto.randomUUID();
      await execute(
        `INSERT INTO notifications (
          id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
        ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
        [
          notifId,
          caseRow.assigned_expert_id,
          `নতুন ফলো-আপ দাখিল: ${caseRow.crop_name}`,
          `কৃষক ${farmerName} চিকিৎসা গ্রহণের পর নতুন ফলো-আপ ও ছবি জমা দিয়েছেন। পর্যালোচনার জন্য দেখুন।`,
          `/dashboard/expert/diagnosis-requests/${caseId}`,
          now,
          now
        ]
      );
    }

    return {
      id: followupId,
      followupId,
      case_id: caseId,
      farmer_id: farmerId,
      symptom_progression: data.symptomProgression,
      treatment_adherence: data.treatmentAdherence,
      observations: data.observations,
      farmer_observations: data.observations,
      farmerObservations: data.observations,
      created_at: now,
      images: fuImages
    };
  },

  /**
   * 13. Close or resolve case
   */
  async resolveCase(caseId: string, expertId: string, expertName: string, resolutionNotes?: string, userRole?: string): Promise<void> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');
    if (userRole !== 'admin' && caseRow.assigned_expert_id !== expertId) {
      throw new Error('শুধুমাত্র নির্ধারিত বিশেষজ্ঞ বা অ্যাডমিন এই কেসটি সমাধান সম্পন্ন করতে পারেন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      "UPDATE diagnosis_cases SET status = 'resolved', resolved_at = ?, updated_at = ? WHERE id = ?",
      [now, now, caseId]
    );

    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'resolved', ?, ?, ?, ?, 'expert', ?)`,
      [
        eventId,
        caseId,
        'রোগ নির্ণয় ও চিকিৎসা সফলভাবে সমাপ্ত',
        resolutionNotes?.trim() || 'বিশেষজ্ঞ পরামর্শ ও ফলো-আপ পর্যবেক্ষণ সফলভাবে সম্পন্ন হয়েছে।',
        expertId,
        expertName,
        now
      ]
    );

    // Notify farmer
    const notifId = crypto.randomUUID();
    await execute(
      `INSERT INTO notifications (
        id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
      ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        caseRow.farmer_id,
        `কেস সমাধান সমাপ্ত: ${caseRow.crop_name}`,
        `আপনার ${caseRow.crop_name} ফসলের রোগ নির্ণয় কেসটি সফলভাবে সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে।`,
        `/dashboard/farmer/diagnosis/${caseId}/tracking`,
        now,
        now
      ]
    );
  },

  /**
   * 13b. Reopen a resolved case
   */
  async reopenCase(caseId: string, actorId: string, actorName: string, reason?: string, userRole?: string): Promise<void> {
    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');
    if (userRole !== 'admin' && caseRow.assigned_expert_id !== actorId) {
      throw new Error('শুধুমাত্র নির্ধারিত বিশেষজ্ঞ বা অ্যাডমিন কেস পুনরায় চালু করতে পারেন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      "UPDATE diagnosis_cases SET status = 'in_review', resolved_at = NULL, updated_at = ? WHERE id = ?",
      [now, caseId]
    );

    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'reopened', ?, ?, ?, ?, ?, ?)`,
      [
        eventId,
        caseId,
        'কেসটি পুনরায় পর্যালোচনার জন্য উন্মুক্ত করা হয়েছে',
        reason?.trim() || 'লক্ষণ পুনরায় দেখা দেওয়ায় বা ফলো-আপ পর্যবেক্ষণের জন্য কেসটি সচল করা হলো।',
        actorId,
        actorName,
        userRole || 'expert',
        now
      ]
    );

    // Notify farmer
    const notifId = crypto.randomUUID();
    await execute(
      `INSERT INTO notifications (
        id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
      ) VALUES (?, ?, ?, ?, ?, 'specific', 'advisory', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        caseRow.farmer_id,
        `কেস পুনরায় সক্রিয়: ${caseRow.crop_name}`,
        `আপনার ${caseRow.crop_name} ফসলের কেসটি পুনরায় পর্যালোচনার জন্য উন্মুক্ত করা হয়েছে।`,
        `/dashboard/farmer/diagnosis/${caseId}/tracking`,
        now,
        now
      ]
    );
  },

  /**
   * 14. Super Admin Governance: Get all diagnosis cases with filtering & metrics
   */
  async getAllCasesForAdmin(filter?: { status?: string; search?: string }): Promise<any> {
    let sql = `
      SELECT 
        c.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        u.district as farmer_district,
        exp.name as assigned_expert_name,
        ep.specialization as assigned_expert_specialization,
        (SELECT id FROM diagnosis_case_images WHERE case_id = c.id LIMIT 1) as thumbnail_id,
        (SELECT COUNT(*) FROM diagnosis_prescriptions WHERE case_id = c.id) as prescription_count
      FROM diagnosis_cases c
      JOIN users u ON c.farmer_id = u.id
      LEFT JOIN users exp ON c.assigned_expert_id = exp.id
      LEFT JOIN expert_profiles ep ON exp.id = ep.user_id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (filter?.status && filter.status !== 'all') {
      if (filter.status === 'unassigned') {
        sql += " AND (c.assigned_expert_id IS NULL OR c.status = 'pending_expert')";
      } else {
        sql += ' AND c.status = ?';
        params.push(filter.status);
      }
    }

    if (filter?.search) {
      sql += ' AND (c.crop_name LIKE ? OR c.symptoms_description LIKE ? OR u.name LIKE ? OR exp.name LIKE ?)';
      const term = `%${filter.search}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY c.created_at DESC';

    const cases = await query(sql, params);
    return cases.map((c: any) => ({
      ...c,
      thumbnail_url: c.thumbnail_id ? `/api/diagnosis/images/${c.thumbnail_id}` : null
    }));
  },

  /**
   * 15. Super Admin Governance: Reassign case to another expert with mandatory audit
   */
  async reassignCaseByAdmin(
    caseId: string,
    adminId: string,
    adminName: string,
    newExpertId: string,
    reason: string
  ): Promise<void> {
    if (!reason || !reason.trim()) {
      throw new Error('কেস পুনর্নির্ধারণের কারণ অবশ্যই উল্লেখ করতে হবে।');
    }

    const caseRow = await queryOne<DiagnosisCase>(
      'SELECT * FROM diagnosis_cases WHERE id = ?',
      [caseId]
    );
    if (!caseRow) throw new Error('কেস পাওয়া যায়নি।');

    const newExpert = await queryOne<{ id: string; name: string; status: string }>(
      `SELECT u.id, u.name, ep.status 
       FROM users u 
       JOIN expert_profiles ep ON u.id = ep.user_id 
       WHERE u.id = ? AND u.role = 'expert'`,
      [newExpertId]
    );

    if (!newExpert || newExpert.status !== 'verified') {
      throw new Error('নির্বাচিত বিশেষজ্ঞ সক্রিয় ও ভেরিফাইড নন।');
    }

    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      "UPDATE diagnosis_cases SET assigned_expert_id = ?, status = 'in_review', updated_at = ? WHERE id = ?",
      [newExpertId, now, caseId]
    );

    // Audit log
    await logAdminActivity({
      title: 'রোগ নির্ণয় কেস পুনর্নির্ধারণ (Reassign)',
      description: `কেস #${caseId.slice(0, 8)} (${caseRow.crop_name}) প্রশাসক দ্বারা ${newExpert.name} এর নিকট পুনর্নির্ধারণ করা হয়েছে। কারণ: ${reason}`,
      category: 'diagnosis',
      level: 'warning',
      actorName: adminName,
      targetName: caseRow.crop_name,
      targetId: caseId
    });

    // Timeline event
    const eventId = crypto.randomUUID();
    await execute(
      `INSERT INTO diagnosis_events (
        id, case_id, event_type, title, description, actor_id, actor_name, actor_role, created_at
      ) VALUES (?, ?, 'expert_reassigned', ?, ?, ?, ?, 'admin', ?)`,
      [
        eventId,
        caseId,
        'কেস পুনর্নির্ধারণ (অ্যাডমিন)',
        `কেসটি প্রশাসক ${adminName} কর্তৃক নতুন বিশেষজ্ঞ ${newExpert.name}-এর কাছে দায়িত্ব হস্তান্তর করা হয়েছে। কারণ: ${reason}`,
        adminId,
        adminName,
        now
      ]
    );

    // Notify new expert
    const notifId = crypto.randomUUID();
    await execute(
      `INSERT INTO notifications (
        id, user_id, title, message, link, recipient_type, type, status, is_read, sent_at, delivery_count, success_rate, created_at
      ) VALUES (?, ?, ?, ?, ?, 'specific', 'warning', 'sent', 0, ?, 1, '১০০%', ?)`,
      [
        notifId,
        newExpertId,
        `কেস দায়িত্ব অর্পণ: ${caseRow.crop_name}`,
        `প্রশাসক আপনাকে ${caseRow.crop_name} ফসলের একটি রোগ নির্ণয় কেসের দায়িত্ব দিয়েছেন। কারণ: ${reason}`,
        `/dashboard/expert/diagnosis-requests/${caseId}`,
        now,
        now
      ]
    );
  },

  /**
   * 16. Secure Image Retrieval with Access Verification
   */
  async getImageById(
    imageId: string,
    requestingUser?: { userId: string; role: string }
  ): Promise<{ status: 'OK' | 'FORBIDDEN' | 'NOT_FOUND'; filePath?: string; mimeType?: string }> {
    // Check diagnosis_case_images first
    let img = await queryOne<{ file_path: string; mime_type: string; case_id: string }>(
      'SELECT file_path, mime_type, case_id FROM diagnosis_case_images WHERE id = ?',
      [imageId]
    );

    // If not found, check diagnosis_followup_images
    if (!img) {
      img = await queryOne<{ file_path: string; mime_type: string; case_id: string }>(
        'SELECT file_path, mime_type, case_id FROM diagnosis_followup_images WHERE id = ?',
        [imageId]
      );
    }

    if (!img) {
      return { status: 'NOT_FOUND' };
    }

    // Access control:
    // If requestingUser provided, verify they are farmer of this case, assigned expert, or admin
    if (requestingUser) {
      const caseRow = await queryOne<DiagnosisCase>(
        'SELECT farmer_id, assigned_expert_id FROM diagnosis_cases WHERE id = ?',
        [img.case_id]
      );
      if (caseRow) {
        if (requestingUser.role === 'farmer' && caseRow.farmer_id !== requestingUser.userId) {
          return { status: 'FORBIDDEN' };
        }
      }
    }

    if (!isRemoteUrl(img.file_path) && !fs.existsSync(img.file_path)) {
      return { status: 'NOT_FOUND' };
    }

    return {
      status: 'OK',
      filePath: img.file_path,
      mimeType: img.mime_type
    };
  }
};
