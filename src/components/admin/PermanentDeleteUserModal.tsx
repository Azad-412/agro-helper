import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  Trash2, 
  X, 
  ShieldAlert, 
  UserCheck, 
  Phone, 
  Mail, 
  User, 
  KeyRound, 
  AlertTriangle 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { User as UserType } from '../../types/auth';
import { usersApi } from '../../services/api';
import { permanentlyDeleteUserById } from '../../services/authStorage';

export interface PermanentDeleteUserModalProps {
  user: UserType | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const PermanentDeleteUserModal: React.FC<PermanentDeleteUserModalProps> = ({
  user,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [confirmIdInput, setConfirmIdInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmIdInput('');
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const isSuperAdmin = user.id === 'user-admin-azad' || user.role === 'admin' || user.username?.toLowerCase() === 'azad';
  const expectedId = user.id.trim();
  const isMatch = confirmIdInput.trim() === expectedId;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'farmer':
        return {
          label: t('কৃষক', 'Farmer'),
          className: 'bg-emerald-50 text-emerald-800 border-emerald-200'
        };
      case 'expert':
        return {
          label: t('কৃষি বিশেষজ্ঞ', 'Expert'),
          className: 'bg-blue-50 text-blue-800 border-blue-200'
        };
      case 'admin':
        return {
          label: t('সুপার অ্যাডমিন', 'Super Admin'),
          className: 'bg-amber-50 text-amber-900 border-amber-200'
        };
      default:
        return {
          label: role,
          className: 'bg-slate-100 text-slate-700 border-slate-200'
        };
    }
  };

  const roleInfo = getRoleBadge(user.role);

  const handleConfirmPermanentDelete = async () => {
    if (isSuperAdmin) {
      setError(t('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা যাবে না।', 'Super Admin account cannot be permanently deleted.'));
      return;
    }

    if (!isMatch) {
      setError(t('ইউজার আইডি সঠিকভাবে মিলছে না। অনুগ্রহ করে আইডিটি হুবহু লিখুন।', 'User ID does not match. Please re-type.'));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await usersApi.permanentlyDeleteUser(user.id);
      try {
        permanentlyDeleteUserById(user.id);
      } catch {}

      showToast(
        t(
          `"${user.name}" (ID: ${user.id})-এর অ্যাকাউন্ট স্থায়ীভাবে মুছে ফেলা হয়েছে।`,
          `Account for "${user.name}" (ID: ${user.id}) has been permanently deleted.`
        ),
        'success'
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err?.message || t('স্থায়ীভাবে মুছে ফেলা সম্ভব হয়নি।', 'Failed to permanently delete user account.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-rose-500/80 p-6 sm:p-7 space-y-5 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="perm-delete-modal-title"
      >
        {/* Header with Danger Warning */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-600/30">
              <AlertOctagon className="w-7 h-7" />
            </div>
            <div>
              <h3 id="perm-delete-modal-title" className="text-lg font-black text-rose-700">
                {t('স্থায়ীভাবে অ্যাকাউন্ট মুছে ফেলা', 'Permanent Account Deletion')}
              </h3>
              <p className="text-xs text-rose-500 font-bold uppercase tracking-wider">
                {t('অপরিবর্তনযোগ্য চূড়ান্ত পদক্ষেপ (Irreversible Action)', 'Irreversible Action — Cannot be undone')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title={t('বন্ধ করুন', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Protection Alert for Admin */}
        {isSuperAdmin ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold">
                {t('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট সুরক্ষিত', 'Protected Super Admin Account')}
              </p>
              <p className="text-amber-800">
                {t('সিস্টেম ও ডাটাবেসের অখণ্ডতা বজায় রাখতে সুপার অ্যাডমিন অ্যাকাউন্ট কখনো মুছে ফেলা সম্ভব নয়।', 'To maintain system integrity, the Super Admin account can never be deleted.')}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-200 text-xs text-rose-900 space-y-2">
            <div className="flex items-center gap-2 font-black text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{t('সতর্কবাণী: এই পদক্ষেপটি কোনোভাবেই ফিরিয়ে আনা যাবে না!', 'Warning: This action cannot be undone!')}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-rose-800">
              {t(
                'এই ব্যবহারকারীর লগইন ক্রেডেনশিয়াল, পাসওয়ার্ড হ্যাশ এবং সমস্ত ব্যক্তিগত প্রোফাইল তথ্য ডাটাবেস থেকে স্থায়ীভাবে অপসারিত হবে। কৃষি গবেষণার স্বার্থে পূর্বে সমাধানকৃত ফসলের ঐতিহাসিক সমস্যা ও প্রেসক্রিপশন সম্পূর্ণ বেনামী করে সিস্টেমে সংরক্ষিত থাকবে।',
                'Authentication credentials, password hashes, and personal profiles will be permanently purged. Agricultural problem and prescription records will be anonymized and preserved for research integrity.'
              )}
            </p>
          </div>
        )}

        {/* User Information Display Card */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">{t('পূর্ণ নাম (Full Name)', 'Full Name')}</span>
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {user.name}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">{t('ইউজার আইডি (User ID)', 'User ID')}</span>
            <span className="font-mono font-bold text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded-md border border-rose-200">
              {user.id}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">{t('ইউজারনেম (Username)', 'Username')}</span>
            <span className="font-mono font-semibold text-slate-800">
              @{user.username || 'N/A'}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">{t('মোবাইল নম্বর (Phone)', 'Phone')}</span>
            <span className="font-medium text-slate-900 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {user.phone || '—'}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">{t('ইমেইল ঠিকানা (Email)', 'Email')}</span>
            <span className="font-medium text-slate-900 flex items-center gap-1.5 truncate max-w-[200px]">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{user.email || '—'}</span>
            </span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-slate-500 font-medium">{t('অ্যাকাউন্ট রোল (Role)', 'Role')}</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${roleInfo.className}`}>
              {roleInfo.label}
            </span>
          </div>
        </div>

        {/* Type User ID to Confirm */}
        {!isSuperAdmin && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-800">
              {t(
                `স্থায়ীভাবে মুছে ফেলা নিশ্চিত করতে নিচের বক্সে ব্যবহারকারীর ইউজার আইডি `,
                `To confirm permanent deletion, type the exact User ID `
              )}
              <span className="font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-300">
                {expectedId}
              </span>
              {t(` হুবহু লিখুন:`, ` exactly:`)}
            </label>
            <input
              type="text"
              value={confirmIdInput}
              onChange={(e) => {
                setConfirmIdInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder={`টাইপ করুন: ${expectedId}`}
              autoComplete="off"
              className="w-full px-3.5 py-2.5 rounded-xl border border-rose-300 bg-white text-slate-900 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 shadow-inner"
            />
            {confirmIdInput.trim().length > 0 && !isMatch && (
              <p className="text-[11px] text-amber-600 font-medium">
                {t('ইউজার আইডি হুবহু মিলতে হবে।', 'User ID must match exactly.')}
              </p>
            )}
            {isMatch && (
              <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-bold">
                <UserCheck className="w-3.5 h-3.5" />
                {t('ইউজার আইডি মিলেছে। এবার স্থায়ীভাবে মুছে ফেলার বোতাম সক্রিয় হয়েছে।', 'User ID matched. Permanent deletion is now enabled.')}
              </p>
            )}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            {t('বাতিল', 'Cancel')}
          </button>

          {!isSuperAdmin && (
            <button
              type="button"
              disabled={!isMatch || isSubmitting}
              onClick={handleConfirmPermanentDelete}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer ${
                isMatch && !isSubmitting
                  ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer ring-2 ring-rose-500/40 shadow-rose-500/30'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-60'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? t('স্থায়ীভাবে মুছে ফেলা হচ্ছে...', 'Permanently deleting...')
                  : t('স্থায়ীভাবে মুছে ফেলুন (Delete Permanently)', 'Permanently Delete')}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
