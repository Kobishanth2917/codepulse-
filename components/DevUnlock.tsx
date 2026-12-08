'use client';

import { useT } from '@/components/Providers';
import { LESSON_LOCKING, setDevUnlockAll, useProgress } from '@/lib/progress';

// Testing helper: a small "Unlock all (dev)" switch in the corner.
// Only in `npm run dev`. On the live site NODE_ENV is 'production', so this
// renders nothing (and setDevUnlockAll / ?unlockAll=1 do nothing either).
export default function DevUnlock() {
  if (process.env.NODE_ENV !== 'development' || !LESSON_LOCKING) return null;
  return <DevUnlockButton />;
}

function DevUnlockButton() {
  const t = useT().lesson;
  const { unlockAll, ready } = useProgress();
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={() => setDevUnlockAll(!unlockAll)}
      aria-pressed={unlockAll}
      style={{
        position: 'fixed', right: 12, bottom: 12, zIndex: 50, minHeight: 44, padding: '8px 14px',
        borderRadius: 12, border: '2px dashed var(--lav-text)', fontWeight: 700, fontSize: 13, cursor: 'pointer',
        background: unlockAll ? 'var(--lav-text)' : 'var(--surface)', color: unlockAll ? 'var(--surface)' : 'var(--lav-text)',
      }}
    >
      🔓 {unlockAll ? t.devUnlockOn : t.devUnlockOff}
    </button>
  );
}
