'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Field';
import {
  CONCERN_ICONS, DEFAULT_CONCERNS, DEFAULT_CONCERNS_EYEBROW, DEFAULT_CONCERNS_HEADING,
  MAX_CONCERNS, MAX_CONCERN_LABEL, resolveConcerns, type ConcernItem,
} from '@/lib/home-concerns';

export default function AdminConcerns() {
  const [eyebrow, setEyebrow] = useState(DEFAULT_CONCERNS_EYEBROW);
  const [heading, setHeading] = useState(DEFAULT_CONCERNS_HEADING);
  const [items, setItems] = useState<ConcernItem[]>(DEFAULT_CONCERNS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        const resolved = resolveConcerns(data);
        setEyebrow(resolved.eyebrow);
        setHeading(resolved.heading);
        setItems(resolved.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateItem = (index: number, patch: Partial<ConcernItem>) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const moveItem = (index: number, direction: -1 | 1) =>
    setItems((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concernsEyebrow: eyebrow, concernsHeading: heading, concerns: items }),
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
        <h1 className="font-serif text-2xl text-ink mb-1">Concerns Section</h1>
        <p className="text-sm text-ink-muted mb-8">
          The &quot;Is this for you?&quot; row on the landing page — a short heading and up to {MAX_CONCERNS} icons with labels.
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

        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(43,47,44,0.06)] p-6 mb-6 flex flex-col gap-5">
          <Field label="Small heading above the title" htmlFor="eyebrow">
            <Input id="eyebrow" value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} />
          </Field>
          <Field label="Main heading" htmlFor="heading">
            <Input id="heading" value={heading} onChange={(e) => setHeading(e.target.value)} />
          </Field>
        </div>

        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(43,47,44,0.06)] p-6 mb-6">
          <h2 className="font-serif text-lg text-ink mb-4">Items</h2>
          <div className="flex flex-col gap-3">
            {items.map((item, index) => {
              const Icon = CONCERN_ICONS[item.icon]?.Icon ?? CONCERN_ICONS.heart.Icon;
              return (
                <div key={index} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
                  <span className="w-11 h-11 rounded-xl bg-sage-100 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-sage-700" aria-hidden="true" />
                  </span>
                  <div className="w-52 shrink-0">
                    <Select
                      aria-label={`Icon for item ${index + 1}`}
                      value={item.icon}
                      onChange={(e) => updateItem(index, { icon: e.target.value })}
                    >
                      {Object.entries(CONCERN_ICONS).map(([key, { label }]) => (
                        <option key={key} value={key}>{label}</option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex-1 min-w-[10rem]">
                    <Input
                      aria-label={`Label for item ${index + 1}`}
                      value={item.label}
                      maxLength={MAX_CONCERN_LABEL}
                      onChange={(e) => updateItem(index, { label: e.target.value })}
                      placeholder="e.g. Anxiety & Stress"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Move up"
                      disabled={index === 0}
                      onClick={() => moveItem(index, -1)}
                      className="p-2 rounded-lg text-ink-muted hover:bg-sage-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move down"
                      disabled={index === items.length - 1}
                      onClick={() => moveItem(index, 1)}
                      className="p-2 rounded-lg text-ink-muted hover:bg-sage-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={items.length >= MAX_CONCERNS}
              onClick={() => setItems((prev) => [...prev, { icon: 'heart', label: '' }])}
            >
              <Plus className="w-4 h-4 mr-1" /> Add item
            </Button>
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving || items.length === 0 || items.some((i) => !i.label.trim())}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        {items.some((i) => !i.label.trim()) && (
          <p className="text-xs text-ink-muted mt-2">Every item needs a label before you can save.</p>
        )}
      </div>
    </div>
  );
}
