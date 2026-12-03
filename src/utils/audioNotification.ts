/**
 * AgroHelper — Audio Notification Utility
 * Plays a short, gentle melodic chime using the Web Audio API for newly received notifications.
 * Respects browser autoplay policies and user sound preference.
 * Avoids replaying sounds on refresh.
 */

// Key for user preference in localStorage
const SOUND_PREF_KEY = 'agro_sound_enabled';

// In-memory set of known notification IDs for the current browser session
let knownNotificationIds = new Set<string>();
let isInitialized = false;

/**
 * Check if notification sound is enabled by user preference
 */
export function isNotificationSoundEnabled(): boolean {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val !== 'false'; // Default to true
  } catch {
    return true;
  }
}

/**
 * Toggle notification sound preference
 */
export function toggleNotificationSound(): boolean {
  const next = !isNotificationSoundEnabled();
  try {
    localStorage.setItem(SOUND_PREF_KEY, next ? 'true' : 'false');
  } catch {}
  return next;
}

/**
 * Play a gentle 2-tone melodic chime (D5 -> A5, 350ms)
 * Gracefully ignores autoplay restrictions without errors
 */
export function playNotificationChime(): void {
  if (!isNotificationSoundEnabled()) return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Melodic pleasant notification chime: 587.33Hz (D5) to 880Hz (A5)
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.38);

    // Clean up audio context
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch (err) {
    // Autoplay blocked or unsupported — fail silently
  }
}

/**
 * Process a list of notifications:
 * - On initial load, populates known IDs without playing sound.
 * - On subsequent checks, plays the chime ONCE if new IDs have arrived.
 */
export function checkAndNotifyNewNotifications(notifications: Array<{ id: string; isRead?: boolean }>): boolean {
  if (!Array.isArray(notifications) || notifications.length === 0) return false;

  const currentIds = notifications.map(n => n.id);

  if (!isInitialized) {
    // First load: seed known IDs so refresh NEVER replays old notification sound
    knownNotificationIds = new Set(currentIds);
    isInitialized = true;
    return false;
  }

  // Find any IDs that were not previously known and are unread
  let hasGenuinelyNew = false;
  for (const notif of notifications) {
    if (!knownNotificationIds.has(notif.id)) {
      knownNotificationIds.add(notif.id);
      if (!notif.isRead) {
        hasGenuinelyNew = true;
      }
    }
  }

  if (hasGenuinelyNew) {
    playNotificationChime();
    return true;
  }

  return false;
}
