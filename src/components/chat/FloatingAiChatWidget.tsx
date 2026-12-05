import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Minimize2,
  Maximize2,
  Image as ImageIcon,
  Paperclip,
  FileText
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { aiApi, AiMessage, AiAttachment } from '../../services/api/aiApi';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ChatAttachmentPreview } from './ChatAttachmentPreview';
import { ChatbotHeaderBrand } from './ChatbotHeaderBrand';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 3;

export const FloatingAiChatWidget: React.FC = () => {
  const location = useLocation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const isBn = language === 'bn';

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'welcome',
      conversation_id: 'welcome',
      role: 'assistant',
      content: isBn
        ? 'আসসালামু আলাইকুম! আমি AgroHelper-এর কৃষি এআই সহকারী। আপনার ফসল, সার বা রোগবালাই সম্পর্কে প্রশ্ন করুন অথবা ছবি ও ফাইল সংযুক্ত করুন।'
        : 'Welcome! I am AgroHelper AI Agricultural Assistant. Ask questions or attach crop photos and documents for guidance.',
      created_at: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Hide floating chatbot on Admin and Expert dashboards completely
  const isAdminOrExpertArea =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/dashboard/expert') ||
    (user?.role === 'admin' && location.pathname.startsWith('/dashboard')) ||
    (user?.role === 'expert' && location.pathname.startsWith('/dashboard'));

  // Sync conversation history for authenticated farmers
  useEffect(() => {
    if (user?.role === 'farmer' && isOpen) {
      loadLatestFarmerChat();
    }
  }, [user, isOpen]);

  const loadLatestFarmerChat = async () => {
    try {
      const res = await aiApi.getConversations();
      if (res.success && res.data && res.data.length > 0) {
        const latest = res.data[0];
        setActiveConvId(latest.id);
        const detailRes = await aiApi.getConversation(latest.id);
        if (detailRes.success && detailRes.data && detailRes.data.messages.length > 0) {
          setMessages(detailRes.data.messages);
        }
      }
    } catch (err) {
      console.warn('Failed to sync floating chat conversation:', err);
    }
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized]);

  // Do not render floating widget on Admin/Expert dashboards or on the full-page AI chat dashboard
  if (isAdminOrExpertArea || location.pathname === '/dashboard/farmer/ai-chat' || location.pathname.includes('/ai-chat')) {
    return null;
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (selectedFiles.length + files.length > MAX_FILES) {
      alert(isBn ? 'একসাথে সর্বোচ্চ ৩টি ফাইল সংযুক্ত করা যাবে।' : 'You can attach up to 3 files at once.');
      e.target.value = '';
      return;
    }

    const validFiles: File[] = [];
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        alert(isBn ? `"${file.name}" ফাইলটির আকার ১০MB এর বেশি।` : `"${file.name}" exceeds 10MB limit.`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles]);
    }
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async (customPrompt?: string) => {
    const text = (customPrompt !== undefined ? customPrompt : input).trim();
    const currentFiles = [...selectedFiles];
    if ((!text && currentFiles.length === 0) || isLoading) return;

    setInput('');
    setSelectedFiles([]);

    const tempAttachments = currentFiles.map(file => ({
      id: `temp-${Date.now()}-${Math.random()}`,
      message_id: `temp-${Date.now()}`,
      original_filename: file.name,
      mime_type: file.type || 'application/octet-stream',
      file_size: file.size,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : '#'
    }));

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      conversation_id: activeConvId || 'session',
      role: 'user',
      content: text || (currentFiles.some(f => f.type.startsWith('image/')) ? (isBn ? 'সংযুক্ত ছবি পাঠানো হয়েছে।' : 'Attached photo.') : (isBn ? 'সংযুক্ত ফাইল পাঠানো হয়েছে।' : 'Attached file.')),
      created_at: new Date().toISOString(),
      attachments: tempAttachments
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      if (user?.role === 'farmer') {
        // Authenticated Farmer: Save to persistent database
        const res = await aiApi.sendMessage(text, activeConvId || undefined, currentFiles);
        if (res.success && res.data) {
          const { conversationId, message, userMessage } = res.data;
          if (!activeConvId) {
            setActiveConvId(conversationId);
          }
          if (userMessage) {
            setMessages(prev =>
              prev.map(m =>
                m.id === userMsg.id
                  ? {
                      id: userMessage.id,
                      conversation_id: conversationId,
                      role: 'user',
                      content: userMessage.content,
                      created_at: userMessage.createdAt,
                      attachments: userMessage.attachments
                    }
                  : m
              )
            );
          }
          const asstMsg: AiMessage = {
            id: message.id,
            conversation_id: conversationId,
            role: 'assistant',
            content: message.content,
            created_at: message.createdAt,
            attachments: message.attachments || []
          };
          setMessages(prev => [...prev, asstMsg]);
        } else {
          throw new Error(res.message);
        }
      } else {
        // Guest user: Stateless API
        const history = messages.slice(-4).map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));
        const res = await aiApi.sendPublicMessage(text, history, currentFiles);

        if (res.success && res.data) {
          const asstMsg: AiMessage = {
            id: `a-${Date.now()}`,
            conversation_id: 'guest',
            role: 'assistant',
            content: res.data.response,
            created_at: new Date().toISOString()
          };
          setMessages(prev => [...prev, asstMsg]);
        } else {
          throw new Error(res.message);
        }
      }
    } catch (err: any) {
      setInput(text);
      setSelectedFiles(currentFiles);
      setMessages(prev => [
        ...prev.filter(m => m.id !== userMsg.id),
        {
          id: `err-${Date.now()}`,
          conversation_id: 'err',
          role: 'assistant',
          content: isBn
            ? 'বর্তমানে এআই সার্ভারে সাময়িক অতিরিক্ত চাপের কারণে সাড়া দিতে বিলম্ব হচ্ছে। আপনার টাইপকৃত প্রশ্নটি নিচে সংরক্ষিত রাখা হয়েছে, অনুগ্রহ করে কিছুক্ষণ পর আবার পাঠান।'
            : 'The AI service is experiencing temporary high demand. Your message has been preserved below, please retry shortly.',
          created_at: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 select-none">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />
      <input
        ref={docInputRef}
        type="file"
        accept=".pdf,.txt,.csv"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* 1. Closed State: Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white shadow-xl shadow-emerald-600/30 active:scale-95 transition-all cursor-pointer"
          title={isBn ? 'কৃষি এআই সহকারীর সাথে কথা বলুন' : 'Chat with Agricultural AI'}
        >
          <div className="relative">
            <Bot className="w-5 h-5 transition-transform group-hover:scale-110" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white animate-pulse" />
          </div>
          <span className="text-xs font-bold tracking-wide hidden sm:inline">
            {isBn ? 'কৃষি এআই সহকারী' : 'Agro AI Assistant'}
          </span>
        </button>
      )}

      {/* 2. Minimized State: Compact Docked Bar */}
      {isOpen && isMinimized && (
        <div className="w-72 sm:w-80 h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl flex items-center justify-between px-3.5 py-2 animate-in slide-in-from-bottom-2 duration-200">
          <div
            className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
            onClick={() => setIsMinimized(false)}
          >
            <img
              src="/uploads/branding/agrohelper-official-logo.png"
              alt="AgroHelper"
              className="h-6 w-auto max-w-[65px] object-contain shrink-0 select-none"
            />
            <div className="truncate">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                {isBn ? 'এআই সহকারী' : 'AI Assistant'}
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                {messages.length > 1
                  ? (isBn ? `${messages.length}টি বার্তা সংরক্ষিত` : `${messages.length} messages`)
                  : (isBn ? 'নতুন কৃষি সংক্রান্ত প্রশ্ন বা ছবি সংযুক্ত করুন' : 'Ask questions or attach crop photos')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0 ml-2">
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="p-1 rounded-lg text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isBn ? 'প্রসারিত করুন' : 'Expand'}
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isBn ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Open State: Full Floating Chat Window */}
      {isOpen && !isMinimized && (
        <div className="w-[calc(100vw-2rem)] sm:w-96 max-h-[78vh] h-[520px] sm:h-[540px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
          {/* Widget Header */}
          <div className="p-3 sm:p-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between shrink-0 shadow-xs">
            <ChatbotHeaderBrand isDarkOrGradient={true} />

            <div className="flex items-center gap-1 shrink-0 ml-2">
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="p-1 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={isBn ? 'সংকুচিত করুন' : 'Minimize'}
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                title={isBn ? 'বন্ধ করুন' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Suggestion Chips */}
          <div className="p-2 bg-slate-50 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto [scrollbar-width:none] shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => handleSend(isBn ? 'ধানের পাতা হলুদ হলে কী করব?' : 'What to do if rice leaves turn yellow?')}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500 shrink-0 transition-colors cursor-pointer"
            >
              🌾 {isBn ? 'ধানের পাতা হলুদ' : 'Rice leaves'}
            </button>
            <button
              type="button"
              onClick={() => handleSend(isBn ? 'আলুর নাবি ধসা রোগ দমনে কী করণীয়?' : 'How to prevent potato late blight?')}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500 shrink-0 transition-colors cursor-pointer"
            >
              🥔 {isBn ? 'আলুর ধসা রোগ' : 'Potato blight'}
            </button>
            <button
              type="button"
              onClick={() => handleSend(isBn ? 'টমেটো চাষে কোন সার প্রয়োজন?' : 'Fertilizer for tomato?')}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500 shrink-0 transition-colors cursor-pointer"
            >
              🍅 {isBn ? 'টমেটোর সার' : 'Tomato fertilizer'}
            </button>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 [scrollbar-width:thin]">
            {messages.map(m => {
              const isUser = m.role === 'user';
              return (
                <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl p-3 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-emerald-600 text-white rounded-tr-xs shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-xs border border-slate-200/60 dark:border-slate-700'
                    }`}
                  >
                    {/* Render attachments if any */}
                    {m.attachments && m.attachments.length > 0 && (
                      <ChatAttachmentPreview attachments={m.attachments} isUser={isUser} />
                    )}

                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    ) : (
                      <MarkdownRenderer content={m.content} />
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-xs p-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 border border-slate-200/60 dark:border-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.3s]" />
                  <span className="ml-1">
                    {selectedFiles.length > 0
                      ? (isBn ? 'সংযুক্তি বিশ্লেষণ হচ্ছে...' : 'Analyzing attachment...')
                      : (isBn ? 'উত্তর তৈরি হচ্ছে...' : 'Thinking...')}
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Link to full farmer chat */}
          {user?.role === 'farmer' && (
            <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 border-t border-slate-100 dark:border-slate-800 text-[11px] text-center shrink-0">
              <Link
                to="/dashboard/farmer/ai-chat"
                className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline inline-flex items-center gap-1"
                onClick={() => setIsOpen(false)}
              >
                <span>{isBn ? 'সম্পূর্ণ কৃষক এআই চ্যাট ড্যাশবোর্ড খুলুন' : 'Open Full Farmer AI Dashboard'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {/* Input Bar with Attachment support */}
          <div className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            {/* Selected files chip bar in floating widget */}
            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
                {selectedFiles.map((file, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium"
                  >
                    <span className="truncate max-w-[100px]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-2 py-1 focus-within:ring-2 focus-within:ring-emerald-500/30">
              {/* Attachment Triggers */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={selectedFiles.length >= MAX_FILES || isLoading}
                className="p-1 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                title={isBn ? 'ছবি সংযুক্ত করুন' : 'Attach image'}
              >
                <ImageIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                disabled={selectedFiles.length >= MAX_FILES || isLoading}
                className="p-1 rounded-lg text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                title={isBn ? 'ফাইল/ডকুমেন্ট সংযুক্ত করুন' : 'Attach file'}
              >
                <Paperclip className="w-3.5 h-3.5" />
              </button>

              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  selectedFiles.length > 0
                    ? (isBn ? 'ফাইল সম্পর্কে লিখুন...' : 'Ask about file...')
                    : (isBn ? 'প্রশ্ন লিখুন...' : 'Type a question...')
                }
                className="w-full text-xs text-slate-800 dark:text-slate-100 bg-transparent focus:outline-hidden py-1 px-1"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={(!input.trim() && selectedFiles.length === 0) || isLoading}
                className="p-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloatingAiChatWidget;
