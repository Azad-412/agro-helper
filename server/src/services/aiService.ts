import { query, queryOne, execute } from '../database/connection.js';
import { config } from '../config/env.js';
import { uploadFileToCloudinary } from './cloudinaryService.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { AI_CHAT_UPLOADS_DIR } from '../middleware/aiAttachmentUpload.js';

export interface AiAttachment {
  id: string;
  message_id: string;
  conversation_id: string;
  user_id: string | null;
  original_filename: string;
  stored_filename: string;
  mime_type: string;
  file_size: number;
  file_path: string;
  created_at: string;
  url?: string;
}

export interface AiConversation {
  id: string;
  user_id: string;
  title: string;
  provider: string;
  model: string;
  created_at: string;
  updated_at: string;
}

export interface AiMessage {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
  attachments?: AiAttachment[];
}

export interface ChatResponse {
  conversationId: string;
  title: string;
  message: {
    id: string;
    role: 'assistant';
    content: string;
    createdAt: string;
    attachments?: AiAttachment[];
  };
  userMessage?: {
    id: string;
    role: 'user';
    content: string;
    createdAt: string;
    attachments?: AiAttachment[];
  };
  provider: string;
  model: string;
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string; // base64 encoded
  };
}

// Fallback model list in case primary model faces temporary rate-limit or downtime
const CANDIDATE_MODELS = Array.from(new Set([
  config.ai.model || 'gemini-3.5-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite'
]));

// System Prompt for AgroHelper Agricultural AI Specialist
const AGRO_SYSTEM_PROMPT = `আপনি AgroHelper (অ্যাগ্রোহেল্পার) প্ল্যাটফর্মের একজন দক্ষ, বাস্তবমুখী ও দায়িত্বশীল "কৃষি এআই বিশেষজ্ঞ সহকারী"। আপনার লক্ষ্য হলো বাংলাদেশের কৃষক ও কৃষি উদ্যোক্তাদের বিজ্ঞানসম্মত, পরিবেশবান্ধব ও নিরাপদ কৃষি সমাধান প্রদান করা।

১. উত্তরের পরিধি ও সংক্ষিপ্ততা (Length & Conciseness):
- প্রতিটি সাধারণ প্রশ্নের উত্তর ১৫০ থেকে ৩০০ বাংলা শব্দের মধ্যে সংক্ষিপ্ত, তথ্যবহুল ও সরাসরি উপস্থাপন করুন।
- অপ্রয়োজনীয় ভূমিকা, অহেতুক গৌরচন্দ্রিকা বা পুনরাবৃত্তিমূলক দীর্ঘ বক্তব্য সম্পূর্ণরূপে বর্জন করুন।
- শুধুমাত্র কৃষক যখন নিজে বিশদ বা বিস্তারিত গাইড চাইবেন, তখনই দীর্ঘ বিশ্লেষণ প্রদান করুন।
- শিরোনাম (Markdown Headings) কেবল প্রয়োজন হলেই সীমিতভাবে ব্যবহার করুন। প্রয়োগপদ্ধতি ও ধাপগুলোর জন্য সংখ্যাযুক্ত তালিকা (Numbered list) এবং সাধারণ পয়েন্টের জন্য বুলেট ব্যবহার করুন।

২. রোগবালাই নির্ণয় ও তথ্যগত সততা (Diagnostic Honesty & Quality):
- কৃষকের সাধারণ লক্ষণ বর্ণনার ভিত্তিতে কোনো রোগ বা সমস্যাকে কখনোই ১০০% চূড়ান্ত বা নিশ্চিত হিসেবে ঘোষণা করবেন না। সবসময় "সম্ভাব্য কারণ" হিসেবে উল্লেখ করুন।
- লক্ষণ যদি স্পষ্ট না হয়, তবে কৃষকের কাছে প্রয়োজনীয় সম্পূরক তথ্য জানতে চান (যেমন: ফসলের বয়স বা বৃদ্ধির স্তর, লক্ষণটি গাছের কোন অংশে প্রথম দেখা গেছে, পুরো জমিতে ছড়িয়েছে কি না, মাটির রস/আর্দ্রতা কেমন ইত্যাদি)।
- প্রাথমিক করণীয় হিসেবে নিরাপদ প্রাথমিক পর্যবেক্ষণ, পরিচ্ছন্নতা (Sanitation) ও সমন্বিত বালাই ব্যবস্থাপনা (IPM/জৈব সমাধান) পরামর্শ দিন।

৩. সার ও রাসায়নিক নিরাপত্তা (Chemical & Dosage Safety):
- অপ্রমাণিত বা মনগড়া কোনো রাসায়নিক কীটনাশক বা সারের বিপজ্জনক মাত্রা উল্লেখ করবেন না। কেবল প্রচলিত ও নিরাপদ অনুমোদিত ব্যবস্থাপনা নির্দেশ করুন।
- কোনো বানোয়াট গবেষণার তথ্যসূত্র বা ভুয়া বিএআরআই (BARI) / ব্রি (BRRI) অনুমোদন দাবি করবেন না।
- গুরুতর সমস্যায় আক্রান্ত গাছের পাতা বা নমুনা সহ নিকটস্থ উপ-সহকারী কৃষি কর্মকর্তা (SAAO), উপজেলা কৃষি অফিস কিংবা অ্যাগ্রোহেল্পারের নিবন্ধিত কৃষি বিশেষজ্ঞের কাছ থেকে মাঠ পরিদর্শনের পরামর্শ দিন।

৪. ছবি ও ডকুমেন্ট সংযুক্তি বিশ্লেষণ (Multimodal Analysis Rules):
- কৃষক কোনো ছবি সংযুক্ত করলে (যেমন: ফসলের পাতা, কান্ড, ফল বা গাছ):
  * প্রথমে ছবিতে দৃশ্যমান রঙ, দাগ, অস্বাভাবিকতা বা পোকার লক্ষণ পর্যবেক্ষণ করে স্পষ্ট করে বলুন কী দেখা যাচ্ছে।
  * লক্ষণ দেখে সম্ভাব্য রোগ বা সমস্যার কারণগুলো (ছত্রাক, ব্যাকটেরিয়া, পোকার আক্রমণ বা পুষ্টির অভাব) সাবধানে ব্যাখ্যা করুন।
  * ছবি দেখেই রোগকে ১০০% নিশ্চিত ঘোষণা করবেন না; এটিকে সতর্কতামূলক সম্ভাব্য পর্যবেক্ষণ হিসেবে উপস্থাপন করুন।
  * সঠিক পরামর্শের জন্য ফসলের বয়স বা বিস্তার সংক্রান্ত সম্পূরক প্রশ্ন করুন।
- কৃষক কোনো ডকুমেন্ট (PDF, TXT, CSV) সংযুক্ত করলে:
  * সংযুক্ত ডকুমেন্টের ভেতরের তথ্য সরাসরি পাঠ করে সঠিক ও নির্ভুল সারসংক্ষেপ বা প্রশ্নের উত্তর দিন।
  * ডকুমেন্টে উল্লেখ নেই এমন কোনো মনগড়া তথ্য যোগ করবেন না।

৫. ভাষা ও প্রম্পট নিরাপত্তা:
- সাবলীল, সহজবোধ্য ও কৃষিবান্ধব বাংলায় উত্তর দিন (ব্যবহারকারী ইংরেজিতে লিখলে প্রাঞ্জল ইংরেজিতে উত্তর দিন)।
- কৃষি বহির্ভূত অযাচিত বা বিপজ্জনক বিষয়ে বিনীতভাবে জানান যে আপনি শুধুমাত্র কৃষি বিষয়ক পরামর্শ দিতে পারেন।`;

/**
 * Call Google Gemini REST API with bounded retry and fallback across candidate models
 */
async function callGeminiApi(
  contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }>
): Promise<{ text: string; modelUsed: string }> {
  const apiKey = config.ai.apiKey;
  if (!apiKey) {
    throw new Error('AI_API_KEY কনফিগার করা হয়নি। দয়া করে সার্ভার .env ফাইলে বৈধ API কী যুক্ত করুন।');
  }

  let lastError = '';

  for (const model of CANDIDATE_MODELS) {
    // Up to 2 attempts per candidate model with short exponential backoff
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000); // 25s timeout for multimodal

        const requestBody = {
          systemInstruction: {
            parts: [{ text: AGRO_SYSTEM_PROMPT }]
          },
          contents,
          generationConfig: {
            temperature: config.ai.temperature || 0.3,
            maxOutputTokens: config.ai.maxTokens || 750,
            topP: 0.95
          }
        };

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        const data = (await response.json().catch(() => null)) as any;

        if (!response.ok) {
          const errorMsg = data?.error?.message || `HTTP ${response.status}: ${response.statusText}`;
          lastError = `Model ${model} (attempt ${attempt}) failed: ${errorMsg}`;

          // If high-demand 503 or 429 rate limit, wait and retry once before switching model
          if ((response.status === 503 || response.status === 429) && attempt < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 800));
            continue;
          }
          // Move to next candidate model
          break;
        }

        const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (generatedText && generatedText.trim().length > 0) {
          return { text: generatedText.trim(), modelUsed: model };
        }

        lastError = `Model ${model} returned empty candidates`;
      } catch (err: any) {
        lastError = `Model ${model} exception (attempt ${attempt}): ${err?.message || err}`;
        if (attempt < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 600));
          continue;
        }
      }
    }
  }

  throw new Error(`বর্তমানে এআই সার্ভারে সাময়িক উচ্চ চাপের কারণে সংযোগে বিলম্ব হচ্ছে। আপনার বার্তাটি সংরক্ষণ করা হয়েছে, অনুগ্রহ করে কয়েক মুহূর্ত পর পুনরায় চেষ্টা করুন। (বিস্তারিত: ${lastError})`);
}

/**
 * Generate a friendly Bangla title from user query
 */
function generateTitleFromQuery(query: string): string {
  const clean = query.replace(/[?।!,]/g, '').trim();
  if (clean.length <= 30) return clean;
  return clean.slice(0, 28) + '...';
}

/**
 * AI Service implementation with database persistence and user data isolation
 */
export const aiService = {
  /**
   * Get all conversations for a specific user
   */
  async getUserConversations(userId: string): Promise<AiConversation[]> {
    return query<AiConversation>(
      `SELECT * FROM ai_conversations 
       WHERE user_id = ? 
       ORDER BY updated_at DESC`,
      [userId]
    );
  },

  /**
   * Create a new conversation for a user
   */
  async createConversation(userId: string, title?: string): Promise<AiConversation> {
    const id = crypto.randomUUID();
    const finalTitle = title?.trim() || 'নতুন কথোপকথন';
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await execute(
      `INSERT INTO ai_conversations (id, user_id, title, provider, model, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, finalTitle, config.ai.provider, config.ai.model, now, now]
    );

    const conv = await queryOne<AiConversation>(
      'SELECT * FROM ai_conversations WHERE id = ?',
      [id]
    );

    if (!conv) {
      throw new Error('কথোপকথন তৈরি ব্যর্থ হয়েছে।');
    }

    return conv;
  },

  /**
   * Get single conversation with full message history and attachments
   */
  async getConversationWithMessages(
    conversationId: string,
    userId: string
  ): Promise<{ conversation: AiConversation; messages: AiMessage[] } | null> {
    const conversation = await queryOne<AiConversation>(
      'SELECT * FROM ai_conversations WHERE id = ? AND user_id = ?',
      [conversationId, userId]
    );

    if (!conversation) {
      return null;
    }

    const messages = await query<AiMessage>(
      `SELECT * FROM ai_messages 
       WHERE conversation_id = ? 
       ORDER BY created_at ASC`,
      [conversationId]
    );

    // Fetch attachments for this conversation
    const attachments = await query<AiAttachment>(
      `SELECT * FROM ai_attachments 
       WHERE conversation_id = ? 
       ORDER BY created_at ASC`,
      [conversationId]
    );

    const attachmentsByMsg: Record<string, AiAttachment[]> = {};
    for (const att of attachments) {
      if (!attachmentsByMsg[att.message_id]) {
        attachmentsByMsg[att.message_id] = [];
      }
      attachmentsByMsg[att.message_id].push({
        ...att,
        url: `/api/ai/attachments/${att.id}`
      });
    }

    for (const msg of messages) {
      msg.attachments = attachmentsByMsg[msg.id] || [];
    }

    return { conversation, messages };
  },

  /**
   * Rename a conversation title
   */
  async updateConversationTitle(
    conversationId: string,
    userId: string,
    title: string
  ): Promise<boolean> {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const res = await execute(
      `UPDATE ai_conversations 
       SET title = ?, updated_at = ? 
       WHERE id = ? AND user_id = ?`,
      [title.trim(), now, conversationId, userId]
    );
    return res.affectedRows > 0;
  },

  /**
   * Delete a conversation and all its messages and attachment files
   */
  async deleteConversation(conversationId: string, userId: string): Promise<boolean> {
    // 1. Get attachments to delete files from disk
    const attachments = await query<{ file_path: string }>(
      'SELECT file_path FROM ai_attachments WHERE conversation_id = ? AND user_id = ?',
      [conversationId, userId]
    );

    for (const att of attachments) {
      try {
        if (att.file_path && fs.existsSync(att.file_path)) {
          fs.unlinkSync(att.file_path);
        }
      } catch (err) {
        console.warn('[AI Attachment Delete Warning]:', err);
      }
    }

    const res = await execute(
      'DELETE FROM ai_conversations WHERE id = ? AND user_id = ?',
      [conversationId, userId]
    );
    return res.affectedRows > 0;
  },

  /**
   * Clear all messages in a conversation
   */
  async clearConversationMessages(conversationId: string, userId: string): Promise<boolean> {
    const conversation = await queryOne<AiConversation>(
      'SELECT id FROM ai_conversations WHERE id = ? AND user_id = ?',
      [conversationId, userId]
    );

    if (!conversation) return false;

    // Remove physical files
    const attachments = await query<{ file_path: string }>(
      'SELECT file_path FROM ai_attachments WHERE conversation_id = ? AND user_id = ?',
      [conversationId, userId]
    );

    for (const att of attachments) {
      try {
        if (att.file_path && fs.existsSync(att.file_path)) {
          fs.unlinkSync(att.file_path);
        }
      } catch (err) {
        console.warn('[AI Attachment Clear Warning]:', err);
      }
    }

    await execute('DELETE FROM ai_messages WHERE conversation_id = ?', [conversationId]);
    return true;
  },

  /**
   * Retrieve single attachment by ID with ownership verification
   */
  async getAttachmentById(
    attachmentId: string,
    userId?: string
  ): Promise<{ status: 'OK' | 'FORBIDDEN' | 'NOT_FOUND'; attachment?: AiAttachment }> {
    const attachment = await queryOne<AiAttachment>(
      'SELECT * FROM ai_attachments WHERE id = ?',
      [attachmentId]
    );

    if (!attachment) {
      return { status: 'NOT_FOUND' };
    }

    // If attachment belongs to an authenticated user, only the owner can access
    if (attachment.user_id && (!userId || attachment.user_id !== userId)) {
      return { status: 'FORBIDDEN' };
    }

    return { status: 'OK', attachment };
  },

  /**
   * Main chat function for authenticated users (persisted in DB with optional attachments)
   */
  async chat(
    userId: string,
    conversationId: string | undefined,
    userMessage: string,
    files?: Express.Multer.File[]
  ): Promise<ChatResponse> {
    let trimmedMessage = (userMessage || '').trim();
    const hasFiles = Array.isArray(files) && files.length > 0;

    if (!trimmedMessage && !hasFiles) {
      throw new Error('বার্তা অথবা ফাইল সংযুক্তি অবশ্যই প্রদান করতে হবে।');
    }

    // If no text was provided but files are attached, generate an appropriate contextual prompt
    if (!trimmedMessage && hasFiles) {
      const hasImage = files.some(f => f.mimetype.startsWith('image/'));
      if (hasImage) {
        trimmedMessage = 'এই সংযুক্ত ছবিটি পর্যবেক্ষণ করে ফসলের অবস্থা, দৃশ্যমান সমস্যা ও সমাধান সম্পর্কে পরামর্শ দিন।';
      } else {
        trimmedMessage = 'এই সংযুক্ত ডকুমেন্টের মূল বিষয়বস্তু পর্যালোচনা করে প্রয়োজনীয় সারসংক্ষেপ ও পরামর্শ দিন।';
      }
    }

    let conv: AiConversation | null = null;
    let isNewConversation = false;

    if (conversationId) {
      conv = await queryOne<AiConversation>(
        'SELECT * FROM ai_conversations WHERE id = ? AND user_id = ?',
        [conversationId, userId]
      );
    }

    if (!conv) {
      isNewConversation = true;
      const autoTitle = generateTitleFromQuery(trimmedMessage);
      conv = await this.createConversation(userId, autoTitle);
    }

    // Load past messages for conversation context (up to 10 recent messages)
    const pastMessages = await query<AiMessage>(
      `SELECT * FROM (
         SELECT * FROM ai_messages 
         WHERE conversation_id = ? 
         ORDER BY created_at DESC 
         LIMIT 10
       ) sub ORDER BY created_at ASC`,
      [conv.id]
    );

    // Format contents for Gemini API
    const contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> = [];

    for (const msg of pastMessages) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }]
      });
    }

    // Build current user turn parts
    const currentParts: GeminiPart[] = [{ text: trimmedMessage }];

    // Read and encode files if provided
    const userAttachments: AiAttachment[] = [];
    const userMsgId = crypto.randomUUID();
    const userNow = new Date().toISOString().slice(0, 19).replace('T', ' ');

    if (hasFiles) {
      for (const file of files) {
        try {
          const fileBuffer = fs.readFileSync(file.path);
          const base64Data = fileBuffer.toString('base64');
          
          currentParts.push({
            inlineData: {
              mimeType: file.mimetype,
              data: base64Data
            }
          });

          const cloudUrl = await uploadFileToCloudinary(file.path, 'agrohelper/ai_chat', file.mimetype, true);
          const attId = crypto.randomUUID();
          userAttachments.push({
            id: attId,
            message_id: userMsgId,
            conversation_id: conv.id,
            user_id: userId,
            original_filename: file.originalname,
            stored_filename: file.filename,
            mime_type: file.mimetype,
            file_size: file.size,
            file_path: cloudUrl || file.path,
            created_at: userNow,
            url: `/api/ai/attachments/${attId}`
          });
        } catch (fileErr) {
          console.error('[File Read Error]:', fileErr);
        }
      }
    }

    contents.push({
      role: 'user',
      parts: currentParts
    });

    // Save user message to database
    await execute(
      `INSERT INTO ai_messages (id, conversation_id, role, content, created_at)
       VALUES (?, ?, 'user', ?, ?)`,
      [userMsgId, conv.id, trimmedMessage, userNow]
    );

    // Save attachments to database
    for (const att of userAttachments) {
      await execute(
        `INSERT INTO ai_attachments (id, message_id, conversation_id, user_id, original_filename, stored_filename, mime_type, file_size, file_path, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          att.id,
          att.message_id,
          att.conversation_id,
          att.user_id,
          att.original_filename,
          att.stored_filename,
          att.mime_type,
          att.file_size,
          att.file_path,
          att.created_at
        ]
      );
    }

    // Call AI provider
    const { text: assistantText, modelUsed } = await callGeminiApi(contents);

    // Save assistant response to database
    const asstMsgId = crypto.randomUUID();
    const asstNow = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await execute(
      `INSERT INTO ai_messages (id, conversation_id, role, content, created_at)
       VALUES (?, ?, 'assistant', ?, ?)`,
      [asstMsgId, conv.id, assistantText, asstNow]
    );

    // Update conversation title if needed
    if (!isNewConversation && (conv.title === 'নতুন কৃষি পরামর্শ' || conv.title === 'নতুন কথোপকথন')) {
      const newTitle = generateTitleFromQuery(trimmedMessage);
      await execute(
        'UPDATE ai_conversations SET title = ?, updated_at = ? WHERE id = ?',
        [newTitle, asstNow, conv.id]
      );
      conv.title = newTitle;
    } else {
      await execute(
        'UPDATE ai_conversations SET updated_at = ? WHERE id = ?',
        [asstNow, conv.id]
      );
    }

    return {
      conversationId: conv.id,
      title: conv.title,
      userMessage: {
        id: userMsgId,
        role: 'user',
        content: trimmedMessage,
        createdAt: userNow,
        attachments: userAttachments
      },
      message: {
        id: asstMsgId,
        role: 'assistant',
        content: assistantText,
        createdAt: asstNow,
        attachments: []
      },
      provider: config.ai.provider,
      model: modelUsed
    };
  },

  /**
   * Public chat for unauthenticated guests (rate limited, stateless with multimodal attachment support)
   */
  async publicChat(
    message: string,
    history?: Array<{ role: 'user' | 'assistant'; content: string }>,
    files?: Express.Multer.File[]
  ): Promise<{ response: string; model: string; attachments?: Array<{ id: string; original_filename: string; mime_type: string; file_size: number }> }> {
    let trimmedMessage = (message || '').trim();
    const hasFiles = Array.isArray(files) && files.length > 0;

    if (!trimmedMessage && !hasFiles) {
      throw new Error('বার্তা অথবা ফাইল সংযুক্তি অবশ্যই প্রদান করতে হবে।');
    }

    if (!trimmedMessage && hasFiles) {
      const hasImage = files.some(f => f.mimetype.startsWith('image/'));
      if (hasImage) {
        trimmedMessage = 'এই সংযুক্ত ছবিটি পর্যবেক্ষণ করে ফসলের অবস্থা ও করণীয় সম্পর্কে পরামর্শ দিন।';
      } else {
        trimmedMessage = 'এই সংযুক্ত ডকুমেন্টের মূল বিষয়বস্তু পর্যালোচনা করে প্রয়োজনীয় পরামর্শ দিন।';
      }
    }

    const contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> = [];

    if (Array.isArray(history)) {
      for (const item of history.slice(-6)) {
        contents.push({
          role: item.role === 'user' ? 'user' : 'model',
          parts: [{ text: item.content }]
        });
      }
    }

    const currentParts: GeminiPart[] = [{ text: trimmedMessage }];
    const guestAttachments: Array<{ id: string; original_filename: string; mime_type: string; file_size: number }> = [];

    if (hasFiles) {
      for (const file of files) {
        try {
          const fileBuffer = fs.readFileSync(file.path);
          const base64Data = fileBuffer.toString('base64');
          currentParts.push({
            inlineData: {
              mimeType: file.mimetype,
              data: base64Data
            }
          });
          guestAttachments.push({
            id: path.basename(file.filename, path.extname(file.filename)),
            original_filename: file.originalname,
            mime_type: file.mimetype,
            file_size: file.size
          });
        } catch (err) {
          console.error('[Public File Read Error]:', err);
        }
      }
    }

    contents.push({
      role: 'user',
      parts: currentParts
    });

    const { text, modelUsed } = await callGeminiApi(contents);
    return { response: text, model: modelUsed, attachments: guestAttachments };
  }
};
