import React, { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, X, ShieldAlert, UserCheck, Phone, Mail, User, Shield } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../common/Toast';
import { User as UserType } from '../../types/auth';
import { usersApi } from '../../services/api';
import { deleteUserById } from '../../services/authStorage';

export interface RemoveUserModalProps {
  user: UserType | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RemoveUserModal: React.FC<RemoveUserModalProps> = ({
  user,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const [confirmInput, setConfirmInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmInput('');
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  const isSuperAdmin = user.id === 'user-admin-azad' || user.role === 'admin' || user.username?.toLowerCase() === 'azad';
  const expectedUsername = (user.username || user.phone || user.id).trim();
  const isMatch = confirmInput.trim() === expectedUsername;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'farmer':
        return {
          label: t('কৃষক', 'Farmer'),
          className: 'bg-emerald-50 text-emerald-800 border-emerald-200'
        };
      case 'expert':
        return {
          label: t('কৃষি বিশেষজ্ঞ', 'Agricultural Expert'),
          className: 'bg-purple-50 text-purple-800 border-purple-200'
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

  const handleConfirmRemove = async () => {
    if (isSuperAdmin) {
      setError(t('প্রধান সুপার অ্যাডমিন অ্যাকাউন্ট অপসারণ করা যাবে না।', 'Super Admin account cannot be removed.'));
      return;
    }

    if (!isMatch) {
      setError(t('ইউজারনেম সঠিকভাবে মিলছে না। অনুগ্রহ করে পুনরায় টাইপ করুন।', 'Username does not match. Please re-type.'));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      try {
        await usersApi.removeUser(user.id);
      } catch (apiErr: any) {
        console.warn('Backend API removeUser fallback:', apiErr);
        // Fallback to local storage soft delete
        deleteUserById(user.id);
      }

      showToast(
        t(
          `"${user.name}" (${user.username || user.phone})-এর অ্যাকাউন্ট সফলভাবে অপসারণ করা হয়েছে।`,
          `Account for "${user.name}" has been successfully removed.`
        ),
        'success'
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      const msg = err?.message || t('অ্যাকাউন্ট অপসারণ করা সম্ভব হয়নি।', 'Failed to remove user account.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200 dark:border-rose-900/40 p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-modal-title"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 id="remove-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                {t('অ্যাকাউন্ট অপসারণ নিশ্চিতকরণ', 'Confirm Account Removal')}
              </h3>
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                {t('সফট ডিলিট / আর্কাইভ অ্যাকশন (নথি ও হিস্ট্রি সংরক্ষিত থাকবে)', 'Soft Delete / Archive (Records Preserved)')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
                {t('সিস্টেম অখণ্ডতা বজায় রাখতে সুপার অ্যাডমিন অ্যাকাউন্ট কখনো অপসারণ করা যাবে না।', 'To maintain system integrity, the Super Admin account can never be removed.')}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p>
              {t(
                'অপসারণের পর এই ব্যবহারকারী আর সিস্টেমে লগইন করতে পারবেন না এবং সক্রিয় তালিকা থেকে অদৃশ্য হয়ে যাবে। তবে পূর্বের সমস্যার বিবরণ, প্রেসক্রিপশন ও অডিট লগ অপরিবর্তিত থাকবে।',
                'After removal, this user can no longer log in and will be hidden from active lists. Historical problems, prescriptions, and audit logs remain preserved.'
              )}
            </p>
          </div>
        )}

        {/* User Information Display Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('নাম (Name)', 'User Name')}</span>
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              {user.name}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('ইউজারনেম (Username)', 'Username')}</span>
            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 bg-slate-200/70 dark:bg-slate-700 px-2 py-0.5 rounded-md">
              {user.username || '—'}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('মোবাইল নম্বর (Phone)', 'Mobile Number')}</span>
            <span className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {user.phone || '—'}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('ইমেইল ঠিকানা (Email)', 'Email')}</span>
            <span className="font-medium text-slate-900 dark:text-white flex items-center gap-1.5 truncate max-w-[200px]">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{user.email || '—'}</span>
            </span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-slate-500 dark:text-slate-400 font-medium">{t('অ্যাকাউন্ট রোল (Role)', 'Account Role')}</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${roleInfo.className}`}>
              {roleInfo.label}
            </span>
          </div>
        </div>

        {/* Type Username to Confirm */}
        {!isSuperAdmin && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
              {t(
                `অপসারণ নিশ্চিত করতে ব্যবহারকারীর ইউজারনেম `,
                `To confirm removal, type the username `
              )}
              <span className="font-mono font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                {expectedUsername}
              </span>
              {t(` হুবহু লিখুন:`, ` exactly:`)}
            </label>
            <input
              type="text"
              value={confirmInput}
              onChange={(e) => {
                setConfirmInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder={`টাইপ করুন: ${expectedUsername}`}
              autoComplete="off"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
            />
            {confirmInput.trim().length > 0 && !isMatch && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                {t('ইউজারনেম হুবহু মিলতে হবে।', 'Username must match exactly.')}
              </p>
            )}
            {isMatch && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                <UserCheck className="w-3.5 h-3.5" />
                {t('ইউজারনেম মিলেছে। এবার অপসারণ বোতামে চাপুন।', 'Username matched. You can now confirm removal.')}
              </p>
            )}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
          >
            {t('বাতিল', 'Cancel')}
          </button>

          {!isSuperAdmin && (
            <button
              type="button"
              disabled={!isMatch || isSubmitting}
              onClick={handleConfirmRemove}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                isMatch && !isSubmitting
                  ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer ring-2 ring-rose-500/20'
                  : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed opacity-60'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? t('অপসারণ করা হচ্ছে...', 'Removing...')
                  : t('অ্যাকাউন্ট অপসারণ করুন', 'Remove Account')}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
