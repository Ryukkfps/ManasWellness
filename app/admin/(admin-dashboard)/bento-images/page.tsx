'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import Media from '@/components/Media';
import { MEDIA_ACCEPT, MEDIA_HINT } from '@/lib/media';
import {
  BENTO_SLOT_LABELS, BENTO_SLOT_COUNT, DEFAULT_BENTO_IMAGES, MAX_BENTO_ALT, type BentoImage,
} from '@/lib/bento-images';

const emptySlots = (): BentoImage[] => Array.from({ length: BENTO_SLOT_COUNT }, () => ({ url: '', alt: '' }));

export default function AdminBentoImages() {
  const [slots, setSlots] = useState<BentoImage[]>(emptySlots());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        const saved: BentoImage[] = data?.bentoImages ?? [];
        setSlots(emptySlots().map((blank, i) => saved[i] ?? blank));
      })
      .finally(() => setLoading(false));
  }, []);

  const updateSlot = (index: number, patch: Partial<BentoImage>) =>
    setSlots((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const handleUpload = async (index: number, file: File) => {
    setUploadingIndex(index);
    setMessage(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/upload', { method: 'POST', body: form });
      const body = await response.json().catch(() => null);
      if (response.ok) {
        updateSlot(index, { url: body.filePath });
      } else {
        setMessage({ type: 'error', text: body?.error || 'Upload failed. Please try again.' });
      }
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bentoImages: slots }),
      });
      if (response.ok) {
        setMessage({ type: 'ok', text: 'Saved — refresh the landing page to see it.' });
      } else {
        const body = await response.json().catch(() => null);
        setMessage({ type: 'error', text: body?.error || 'Could not save. Please try again.' });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-sage-700" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-serif text-2xl text-ink mb-1">Bento Gallery Photos</h1>
        <p className="text-sm text-ink-muted mb-8">
          The seven photos around the therapist&apos;s own photo on the landing page. The therapist&apos;s photo itself
          is set under Therapist Profile. Any slot you leave on its default keeps the stock photo.
        </p>

        {message && (
          <div
            className={`px-4 py-3 rounded-xl text-sm mb-6 ${
              message.type === 'ok' ? 'bg-sage-100 text-sage-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex flex-col gap-4 mb-6">
          {slots.map((slot, index) => {
            const isDefault = !slot.url;
            const preview = slot.url || DEFAULT_BENTO_IMAGES[index].src;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(43,47,44,0.06)] p-4 flex flex-col sm:flex-row gap-4"
              >
                <Media
                  ambient
                  src={preview}
                  className="w-full sm:w-36 h-36 object-cover rounded-xl shrink-0 bg-sage-100"
                />
                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-ink">{BENTO_SLOT_LABELS[index]}</span>
                    {isDefault && (
                      <span className="text-xs bg-sage-100 text-sage-700 rounded-full px-2 py-0.5">Default photo</span>
                    )}
                  </div>
                  <input
                    type="file"
                    accept={MEDIA_ACCEPT}
                    aria-label={`Upload photo or video for ${BENTO_SLOT_LABELS[index]}`}
                    disabled={uploadingIndex === index}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(index, f);
                      e.target.value = '';
                    }}
                    className="block w-full text-sm text-ink-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-sage-700 file:text-cream hover:file:bg-sage-800"
                  />
                  {uploadingIndex === index && <p className="text-xs text-ink-muted">Uploading…</p>}
                  <Input
                    aria-label={`Alt text for ${BENTO_SLOT_LABELS[index]}`}
                    value={slot.alt}
                    maxLength={MAX_BENTO_ALT}
                    disabled={isDefault}
                    onChange={(e) => updateSlot(index, { alt: e.target.value })}
                    placeholder={isDefault ? 'Upload a photo to add a description' : 'Short description of the photo (for screen readers)'}
                  />
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => updateSlot(index, { url: '', alt: '' })}
                      className="self-start text-sm text-red-600 hover:underline"
                    >
                      Use default photo
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <Button onClick={handleSave} disabled={saving || uploadingIndex !== null}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        <p className="text-xs text-ink-muted mt-2">{MEDIA_HINT}.</p>
      </div>
    </div>
  );
}
