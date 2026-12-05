import React, { useState } from 'react';
import { FileText, Image as ImageIcon, Download, Eye, X, ExternalLink } from 'lucide-react';
import { AiAttachment, aiApi } from '../../services/api/aiApi';

interface ChatAttachmentPreviewProps {
  attachments: AiAttachment[];
  isUser?: boolean;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

export const ChatAttachmentPreview: React.FC<ChatAttachmentPreviewProps> = ({
  attachments,
  isUser = false
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="space-y-2 mb-2 select-text">
      <div className="flex flex-wrap gap-2">
        {attachments.map(att => {
          const isImage = att.mime_type.startsWith('image/');
          const downloadUrl = att.url.startsWith('http')
            ? att.url
            : aiApi.getAttachmentUrl(att.id);

          if (isImage) {
            return (
              <div
                key={att.id}
                className="group relative rounded-xl overflow-hidden border border-slate-200/80 dark:border-slate-700 bg-slate-900/5 dark:bg-slate-800/40 max-w-[200px]"
              >
                <div
                  onClick={() => setSelectedImage(downloadUrl)}
                  className="cursor-pointer relative aspect-4/3 w-36 sm:w-44 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden"
                >
                  <img
                    src={downloadUrl}
                    alt={att.original_filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white">
                    <Eye className="w-4 h-4" />
                    <span className="text-[11px] font-medium">দেখুন</span>
                  </div>
                </div>

                <div className="p-1.5 bg-white/95 dark:bg-slate-900/95 flex items-center justify-between text-[11px] gap-1">
                  <span className="truncate max-w-[120px] font-medium text-slate-700 dark:text-slate-300">
                    {att.original_filename}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {formatFileSize(att.file_size)}
                  </span>
                </div>
              </div>
            );
          }

          // Document attachment (PDF, TXT, CSV)
          return (
            <a
              key={att.id}
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all text-xs max-w-xs ${
                isUser
                  ? 'bg-emerald-700/60 border-emerald-500 text-white hover:bg-emerald-700/80'
                  : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-500 shadow-2xs'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate text-[11px] sm:text-xs">
                  {att.original_filename}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-400">
                  {att.mime_type.split('/')[1]?.toUpperCase() || 'DOC'} • {formatFileSize(att.file_size)}
                </p>
              </div>
              <Download className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100" />
            </a>
          );
        })}
      </div>

      {/* Lightbox Modal for Full Image Zoom */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-3 bg-slate-800/90 text-white flex items-center justify-between border-b border-slate-700">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                সংযুক্ত ছবির পূর্ণরূপ
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={selectedImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 text-xs flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">নতুন ট্যাবে খুলুন</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedImage(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-2 flex items-center justify-center max-h-[calc(90vh-60px)] overflow-auto bg-black/40">
              <img
                src={selectedImage}
                alt="Enlarged attachment"
                className="max-h-[80vh] max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatAttachmentPreview;
