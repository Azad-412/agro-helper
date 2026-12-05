import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Plus,
  Trash2,
  Edit2,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  Search,
  MessageSquare,
  AlertCircle,
  ShieldCheck,
  PanelLeft,
  X,
  ArrowRight,
  Clock,
  CheckCircle2,
  Image as ImageIcon,
  Camera,
  Paperclip,
  FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { aiApi, AiConversation, AiMessage } from '../services/api/aiApi';
import { useToast } from '../components/common/Toast';
import { MarkdownRenderer } from '../components/chat/MarkdownRenderer';
import { ChatAttachmentPreview } from '../components/chat/ChatAttachmentPreview';
import { ChatbotHeaderBrand } from '../components/chat/ChatbotHeaderBrand';

// Convert English digits to Bengali numerals
const toBnDigits = (num: number | string): string => {
  return num.toString().replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[parseInt(d, 10)]);
};

// 6 Exact Suggested Agricultural Questions
const SUGGESTED_QUESTIONS = [
  {
    id: 'rice-yellow',
    icon: '🌾',
    categoryBn: 'ধান ফসল',
    categoryEn: 'Paddy Rice',
    titleBn: 'ধানের পাতা হলুদ হয়ে যাচ্ছে কেন?',
    titleEn: 'Why are rice leaves turning yellow?',
    query: 'ধানের পাতা হলুদ হয়ে যাচ্ছে কেন? এর প্রধান কারণ ও তাৎক্ষণিক প্রতিকার কী?'
  },
  {
    id: 'potato-blight',
    icon: '🥔',
    categoryBn: 'আলু ফসল',
    categoryEn: 'Potato',
    titleBn: 'আলুর লেট ব্লাইট রোগের প্রতিকার কী?',
    titleEn: 'How to control potato late blight?',
    query: 'আলুর লেট ব্লাইট (নাবি ধসা) রোগের লক্ষণ ও নিরাপদ প্রতিকার কী?'
  },
  {
    id: 'tomato-fertilizer',
    icon: '🍅',
    categoryBn: 'টমেটো চাষ',
    categoryEn: 'Tomato',
    titleBn: 'টমেটো চাষে কীভাবে সার প্রয়োগ করব?',
    titleEn: 'How to apply fertilizer in tomato?',
    query: 'টমেটো চাষে ইউরিয়া, টিএসপি, পটাশ ও বোরন সার কোন সময়ে কীভাবে প্রয়োগ করব?'
  },
  {
    id: 'mango-blossom',
    icon: '🥭',
    categoryBn: 'আম বাগান',
    categoryEn: 'Mango Orchard',
    titleBn: 'আমগাছে ফুল ও ফল বাড়ানোর উপায় কী?',
    titleEn: 'How to increase mango flowering & yield?',
    query: 'আমগাছে মুকুল ও ফুল ঝরে পড়া রোধ করে ফল বাড়ানোর উপায় কী?'
  },
  {
    id: 'wheat-irrigation',
    icon: '💧',
    categoryBn: 'গম চাষ',
    categoryEn: 'Wheat Crop',
    titleBn: 'গম চাষে সেচ ব্যবস্থাপনা কীভাবে করব?',
    titleEn: 'How to manage wheat irrigation?',
    query: 'গম চাষে কোন কোন ধাপে সেচ দেওয়া সবচেয়ে গুরুত্বপূর্ণ এবং কীভাবে সেচ দেব?'
  },
  {
    id: 'brinjal-borer',
    icon: '🍆',
    categoryBn: 'বেগুন চাষ',
    categoryEn: 'Eggplant / Brinjal',
    titleBn: 'বেগুন গাছের ফল ছিদ্রকারী পোকা দমন করব কীভাবে?',
    titleEn: 'How to control brinjal fruit & shoot borer?',
    query: 'বেগুন গাছের ডগা ও ফল ছিদ্রকারী পোকা দমনে পরিবেশবান্ধব বা আইপিএম পদ্ধতি কী?'
  }
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 3;

export const FarmerAiChatPage: React.FC = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { showToast } = useToast();
  const isBn = language === 'bn';

  // State
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState<'connected' | 'checking' | 'error'>('connected');

  // Modals
  const [renameModal, setRenameModal] = useState<{ isOpen: boolean; id: string; currentTitle: string }>({
    isOpen: false,
    id: '',
    currentTitle: ''
  });
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string; title: string }>({
    isOpen: false,
    id: '',
    title: ''
  });
  const [clearModal, setClearModal] = useState(false);
  const [renameInput, setRenameInput] = useState('');

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Load user conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async (autoSelectId?: string) => {
    try {
      setIsInitialLoading(true);
      const res = await aiApi.getConversations();
      if (res.success && res.data) {
        setConversations(res.data);
        if (autoSelectId) {
          selectConversation(autoSelectId);
        } else if (res.data.length > 0 && !activeConvId) {
          selectConversation(res.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setAiStatus('error');
    } finally {
      setIsInitialLoading(false);
    }
  };

  const selectConversation = async (convId: string) => {
    try {
      setActiveConvId(convId);
      setIsLoading(true);
      setIsMobileSidebarOpen(false);

      const res = await aiApi.getConversation(convId);
      if (res.success && res.data) {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load conversation details:', err);
      showToast(isBn ? 'কথোপকথন লোড করতে ব্যর্থ হয়েছে।' : 'Failed to load conversation.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setInputText('');
    setSelectedFiles([]);
    setIsMobileSidebarOpen(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (selectedFiles.length + files.length > MAX_FILES) {
      showToast(
        isBn ? 'একসাথে সর্বোচ্চ ৩টি ফাইল সংযুক্ত করা যাবে।' : 'You can attach up to 3 files at once.',
        'error'
      );
      e.target.value = '';
      return;
    }

    const validFiles: File[] = [];
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        showToast(
          isBn ? `"${file.name}" ফাইলটির আকার ১০MB এর বেশি।` : `"${file.name}" exceeds 10MB limit.`,
          'error'
        );
        continue;
      }

      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      const isImg = file.type.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
      const isDoc =
        ['application/pdf', 'text/plain', 'text/csv'].includes(file.type) ||
        ['.pdf', '.txt', '.csv'].includes(ext);

      if (!isImg && !isDoc) {
        showToast(
          isBn
            ? `"${file.name}" অননুমোদিত ফাইল। শুধুমাত্র ছবি ও PDF, TXT, CSV গ্রহণযোগ্য।`
            : `"${file.name}" format is not supported. Only images and PDF, TXT, CSV are allowed.`,
          'error'
        );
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

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt !== undefined ? customPrompt : inputText;
    const trimmed = textToSend.trim();
    const currentFiles = [...selectedFiles];

    if ((!trimmed && currentFiles.length === 0) || isLoading) return;

    setInputText('');
    setSelectedFiles([]);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Temporary optimistic user message
    const tempAttachments = currentFiles.map(file => ({
      id: `temp-${Date.now()}-${Math.random()}`,
      message_id: `temp-${Date.now()}`,
      original_filename: file.name,
      mime_type: file.type || 'application/octet-stream',
      file_size: file.size,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : '#'
    }));

    const tempUserMsg: AiMessage = {
      id: `temp-${Date.now()}`,
      conversation_id: activeConvId || 'new',
      role: 'user',
      content: trimmed || (currentFiles.some(f => f.type.startsWith('image/')) ? (isBn ? 'সংযুক্ত ছবি পাঠানো হয়েছে।' : 'Image attached.') : (isBn ? 'সংযুক্ত ফাইল পাঠানো হয়েছে।' : 'File attached.')),
      created_at: new Date().toISOString(),
      attachments: tempAttachments
    };

    setMessages(prev => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      const res = await aiApi.sendMessage(trimmed, activeConvId || undefined, currentFiles);

      if (res.success && res.data) {
        const { conversationId, message, userMessage } = res.data;

        if (!activeConvId || activeConvId !== conversationId) {
          setActiveConvId(conversationId);
          loadConversations(conversationId);
        }

        // Update optimistic user message with persisted metadata
        if (userMessage) {
          setMessages(prev =>
            prev.map(m =>
              m.id === tempUserMsg.id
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

        const newAsstMsg: AiMessage = {
          id: message.id,
          conversation_id: conversationId,
          role: 'assistant',
          content: message.content,
          created_at: message.createdAt,
          attachments: message.attachments || []
        };

        setMessages(prev => [...prev, newAsstMsg]);
      } else {
        throw new Error(res.message || 'Error occurred');
      }
    } catch (err: any) {
      console.error('AI chat error:', err);
      showToast(
        err?.message || (isBn ? 'বর্তমানে এআই সার্ভারে সাময়িক উচ্চ চাপের কারণে সংযোগে বিলম্ব হচ্ছে। আপনার বার্তাটি সংরক্ষণ করা হয়েছে, অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' : 'The AI service is experiencing high demand. Your message has been preserved, please retry in a moment.'),
        'error'
      );
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
      setInputText(trimmed);
      setSelectedFiles(currentFiles);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const copyToClipboard = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    showToast(isBn ? 'বার্তাটি অনুলিপি করা হয়েছে।' : 'Copied to clipboard.', 'success');
    setTimeout(() => {
      setCopiedMsgId(null);
    }, 2000);
  };

  const openRenameModal = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenameModal({ isOpen: true, id, currentTitle });
    setRenameInput(currentTitle);
  };

  const handleRenameSubmit = async () => {
    if (!renameInput.trim()) return;
    try {
      const res = await aiApi.renameConversation(renameModal.id, renameInput.trim());
      if (res.success) {
        setConversations(prev =>
          prev.map(c => (c.id === renameModal.id ? { ...c, title: renameInput.trim() } : c))
        );
        showToast(isBn ? 'শিরোনাম সফলভাবে পরিবর্তন হয়েছে।' : 'Title updated.', 'success');
      }
    } catch {
      showToast(isBn ? 'নাম পরিবর্তন ব্যর্থ হয়েছে।' : 'Failed to rename.', 'error');
    } finally {
      setRenameModal({ isOpen: false, id: '', currentTitle: '' });
    }
  };

  const openDeleteModal = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteModal({ isOpen: true, id, title });
  };

  const handleDeleteSubmit = async () => {
    try {
      const res = await aiApi.deleteConversation(deleteModal.id);
      if (res.success) {
        setConversations(prev => prev.filter(c => c.id !== deleteModal.id));
        if (activeConvId === deleteModal.id) {
          handleNewChat();
        }
        showToast(isBn ? 'কথোপকথন মুছে ফেলা হয়েছে।' : 'Conversation deleted.', 'success');
      }
    } catch {
      showToast(isBn ? 'মুছে ফেলতে সমস্যা হয়েছে।' : 'Failed to delete.', 'error');
    } finally {
      setDeleteModal({ isOpen: false, id: '', title: '' });
    }
  };

  const handleClearHistory = async () => {
    if (!activeConvId) return;
    try {
      const res = await aiApi.clearConversation(activeConvId);
      if (res.success) {
        setMessages([]);
        showToast(isBn ? 'কথোপকথন পরিষ্কার করা হয়েছে।' : 'Chat cleared.', 'success');
      }
    } catch {
      showToast(isBn ? 'পরিষ্কার করতে ব্যর্থ হয়েছে।' : 'Failed to clear.', 'error');
    } finally {
      setClearModal(false);
    }
  };

  const formatTimestamp = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const activeConv = conversations.find(c => c.id === activeConvId);
  const filteredConversations = conversations.filter(c =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full w-full flex flex-col min-h-0 overflow-hidden gap-2 sm:gap-2.5">
      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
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

      {/* 1. Top Header Bar */}
      <header className="bg-white dark:bg-slate-900 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="md:hidden p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            title={isBn ? 'কথোপকথন তালিকা' : 'Open Sidebar'}
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <ChatbotHeaderBrand />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {activeConvId && messages.length > 0 && (
            <button
              type="button"
              onClick={() => setClearModal(true)}
              className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer text-xs flex items-center gap-1.5"
              title={isBn ? 'চ্যাট পরিষ্কার করুন' : 'Clear Chat'}
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">{isBn ? 'পরিষ্কার' : 'Clear'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white shadow-xs shadow-emerald-600/30 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{isBn ? 'নতুন চ্যাট' : 'New Chat'}</span>
          </button>
        </div>
      </header>

      {/* 2. Main Two-Column Layout */}
      <div className="flex-1 flex gap-2.5 sm:gap-3 min-h-0 overflow-hidden relative">
        {/* LEFT COLUMN: Conversation History Sidebar */}
        <aside
          className={`
            fixed md:static inset-y-0 left-0 z-30 w-72 md:w-64 lg:w-72 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex flex-col transition-all duration-200 overflow-hidden shadow-2xs shrink-0
            ${isMobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          `}
        >
          {/* Sidebar Top: New Chat + Search */}
          <div className="p-2.5 sm:p-3 border-b border-slate-100 dark:border-slate-800/80 space-y-2 shrink-0">
            <div className="flex items-center justify-between md:hidden pb-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {isBn ? 'কথোপকথন তালিকা' : 'Conversations'}
              </span>
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isBn ? 'নতুন কথোপকথন' : 'New Conversation'}</span>
            </button>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder={isBn ? 'আলোচনা খুঁজুন...' : 'Search chats...'}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>
          </div>

          {/* Conversations Independently Scrollable List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] dark:[scrollbar-color:#334155_transparent]">
            {filteredConversations.length === 0 ? (
              <div className="text-center py-8 px-4 text-xs text-slate-400">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-700 opacity-60" />
                <p>{isBn ? 'কোনো কথোপকথন পাওয়া যায়নি।' : 'No conversations found.'}</p>
              </div>
            ) : (
              filteredConversations.map(conv => {
                const isActive = conv.id === activeConvId;
                return (
                  <div
                    key={conv.id}
                    onClick={() => selectConversation(conv.id)}
                    className={`group relative flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold border border-emerald-200 dark:border-emerald-800/80'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-12">
                      <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <span className="text-xs truncate">{conv.title}</span>
                    </div>

                    {/* Action buttons (Rename & Delete) */}
                    <div className={`absolute right-1.5 flex items-center gap-1 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                      <button
                        type="button"
                        onClick={e => openRenameModal(conv.id, conv.title, e)}
                        className="p-1 rounded-md text-slate-400 hover:text-emerald-600 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                        title={isBn ? 'নাম পরিবর্তন' : 'Rename'}
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={e => openDeleteModal(conv.id, conv.title, e)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-white dark:hover:bg-slate-700 transition-colors"
                        title={isBn ? 'মুছে ফেলুন' : 'Delete'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Backdrop for Mobile Sidebar */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-2xs z-20 md:hidden"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* RIGHT COLUMN: Active Chat Panel */}
        <section className="flex-1 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex flex-col min-h-0 overflow-hidden shadow-2xs">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4 min-h-0 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] dark:[scrollbar-color:#334155_transparent]">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center max-w-xl mx-auto text-center py-6">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white mb-3 shadow-lg shadow-emerald-600/20">
                  <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 animate-pulse" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">
                  {isBn ? 'অ্যাগ্রোহেল্পার কৃষি এআই সহকারী' : 'AgroHelper Agricultural AI Assistant'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-md">
                  {isBn
                    ? 'আপনার ফসলের যেকোনো প্রশ্ন লিখুন, অথবা আক্রান্ত পাতা ও ফসলের ছবি বা রিপোর্ট আপলোড করে তাৎক্ষণিক বিজ্ঞানসম্মত পরামর্শ গ্রহণ করুন।'
                    : 'Ask any farming query or attach crop photos and documents to receive immediate scientific guidance.'}
                </p>

                {/* Suggested Questions Grid */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  {SUGGESTED_QUESTIONS.map(q => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleSendMessage(q.query)}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 bg-slate-50/60 dark:bg-slate-850/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-all text-left cursor-pointer group shadow-2xs flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-base">{q.icon}</span>
                          <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800">
                            {isBn ? q.categoryBn : q.categoryEn}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 leading-snug">
                          {isBn ? q.titleBn : q.titleEn}
                        </h4>
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 font-medium">
                        <span>{isBn ? 'পরামর্শ দেখুন' : 'Ask this'}</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 sm:gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-2xs mt-1">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl p-3 sm:p-4 text-xs sm:text-sm ${
                        isUser
                          ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-tr-xs shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-850 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 rounded-tl-xs shadow-2xs'
                      }`}
                    >
                      {/* Attached media / documents if any */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <ChatAttachmentPreview attachments={msg.attachments} isUser={isUser} />
                      )}

                      {isUser ? (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      ) : (
                        <div className="space-y-2.5">
                          <MarkdownRenderer content={msg.content} />

                          {/* Advisory Safety Footer with Copy Button */}
                          <div className="pt-2 mt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {isBn ? 'কৃষি পরামর্শ' : 'Agricultural Advice'}
                            </span>

                            <button
                              type="button"
                              onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer p-1 rounded-md transition-colors"
                              title={isBn ? 'অনুলিপি করুন' : 'Copy response'}
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-600 font-bold">{isBn ? 'কপি হয়েছে' : 'Copied'}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{isBn ? 'কপি' : 'Copy'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 flex items-center justify-center font-bold text-xs shrink-0 mt-1 shadow-2xs">
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'ক'}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Typing / Reasoning Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 sm:gap-3 items-start animate-in fade-in duration-150">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 rounded-2xl rounded-tl-xs p-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" />
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium ml-1">
                    {selectedFiles.length > 0
                      ? (isBn ? 'সংযুক্তি ও পরামর্শ প্রস্তুত হচ্ছে...' : 'Analyzing attachment & generating advice...')
                      : (isBn ? 'কৃষি পরামর্শ প্রস্তুত হচ্ছে...' : 'Generating response...')}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Expert Referral Notice (when messages present) */}
          {messages.length > 0 && (
            <div className="px-3 sm:px-4 py-1.5 bg-emerald-50/50 dark:bg-emerald-950/20 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
              <span className="flex items-center gap-1.5 truncate">
                <AlertCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{isBn ? 'জরুরি ফসলি সমস্যায় মাঠ কর্মকর্তা বা ভেরিফাইড বিশেষজ্ঞদের পরামর্শ নিন।' : 'For severe crop issues, consult local officers or experts.'}</span>
              </span>
              <Link
                to="/dashboard/farmer/problems"
                className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline shrink-0 flex items-center gap-1 ml-2"
              >
                <span>{isBn ? 'সমস্যা দাখিল' : 'Report Problem'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {/* 3. Bottom Message Composer with Multimodal Attachments */}
          <div className="p-2 sm:p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            {/* Selected Files Preview Strip */}
            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2 p-2 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                {selectedFiles.map((file, idx) => {
                  const isImg = file.type.startsWith('image/');
                  return (
                    <div
                      key={idx}
                      className="relative flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs shadow-2xs group"
                    >
                      {isImg ? (
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      )}
                      <span className="truncate max-w-[130px] font-medium text-slate-800 dark:text-slate-200">
                        {file.name}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ({(file.size / (1024 * 1024)).toFixed(1)} MB)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(idx)}
                        className="p-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 text-slate-400 hover:text-red-600 cursor-pointer transition-colors"
                        title={isBn ? 'মুছে ফেলুন' : 'Remove'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="relative flex items-end gap-1.5 sm:gap-2 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-emerald-500/30 focus-within:border-emerald-500 transition-all">
              {/* Attachment Actions */}
              <div className="flex items-center gap-0.5 sm:gap-1 shrink-0 pb-1">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={selectedFiles.length >= MAX_FILES || isLoading}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                  title={isBn ? 'গ্যালারি থেকে ছবি সংযুক্ত করুন' : 'Attach Image'}
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={selectedFiles.length >= MAX_FILES || isLoading}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                  title={isBn ? 'ক্যামেরা দিয়ে ছবি তুলুন' : 'Take Photo (Camera)'}
                >
                  <Camera className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  disabled={selectedFiles.length >= MAX_FILES || isLoading}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer"
                  title={isBn ? 'ডকুমেন্ট ফাইল সংযুক্ত করুন (PDF, TXT, CSV)' : 'Attach Document (PDF, TXT, CSV)'}
                >
                  <Paperclip className="w-4 h-4" />
                </button>
              </div>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={e => {
                  setInputText(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder={
                  selectedFiles.length > 0
                    ? (isBn ? 'সংযুক্ত ফাইল বা ছবি সম্পর্কে প্রশ্ন লিখুন... (ঐচ্ছিক)' : 'Ask something about the attachment... (Optional)')
                    : (isBn ? 'ফসলের সমস্যা বা পরামর্শের জন্য লিখুন... (Enter চাপলে পাঠানো হবে)' : 'Type your query... (Press Enter to send)')
                }
                rows={1}
                maxLength={3000}
                className="w-full max-h-28 p-2 bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden resize-none [scrollbar-width:thin]"
              />

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={(!inputText.trim() && selectedFiles.length === 0) || isLoading}
                className="p-2 sm:p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white disabled:text-slate-500 shadow-xs shadow-emerald-600/30 transition-all cursor-pointer disabled:cursor-not-allowed shrink-0 mb-0.5"
                title={isBn ? 'বার্তা পাঠান' : 'Send message'}
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 px-1">
              <span className="truncate">{isBn ? 'ছবি ও ডকুমেন্ট বিশ্লেষণ সহ অ্যাগ্রোহেল্পার এআই কৃষি সহকারী' : 'AgroHelper Multimodal Agricultural AI Assistant'}</span>
              <span className="font-mono shrink-0 ml-2">{toBnDigits(inputText.length)}/৩০০০</span>
            </div>
          </div>
        </section>
      </div>

      {/* Rename Conversation Modal */}
      {renameModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isBn ? 'কথোপকথনের শিরোনাম পরিবর্তন' : 'Rename Conversation'}
            </h3>
            <input
              type="text"
              value={renameInput}
              onChange={e => setRenameInput(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30"
              placeholder={isBn ? 'নতুন শিরোনাম লিখুন...' : 'New title...'}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameModal({ isOpen: false, id: '', currentTitle: '' })}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleRenameSubmit}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                {isBn ? 'সংরক্ষণ' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Conversation Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white text-red-600 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              <span>{isBn ? 'কথোপকথন মুছে ফেলতে চান?' : 'Delete Conversation?'}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isBn
                ? `"${deleteModal.title}" মুছে ফেললে এর সকল বার্তা স্থায়ীভাবে মুছে যাবে। এটি আর পুনরুদ্ধার করা যাবে না।`
                : `Deleting "${deleteModal.title}" will permanently remove all messages in this thread.`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, id: '', title: '' })}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              >
                {isBn ? 'মুছে ফেলুন' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Messages Confirmation Modal */}
      {clearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-5 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white text-red-600 flex items-center gap-2">
              <Trash2 className="w-4 h-4" />
              <span>{isBn ? 'সকল বার্তা পরিষ্কার করবেন?' : 'Clear all messages?'}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isBn
                ? 'এই কথোপকথনের সকল বার্তা মুছে যাবে। আপনি কি নিশ্চিত?'
                : 'All messages in this conversation will be cleared. Are you sure?'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearModal(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              >
                {isBn ? 'পরিষ্কার করুন' : 'Clear All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerAiChatPage;
