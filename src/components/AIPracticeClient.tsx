"use client";

import { useState, useEffect, useCallback } from 'react';
import CustomPracticeClient from '@/components/CustomPracticeClient';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export default function AIPracticeClient() {
  const categories = ['Sci-Fi', 'Finance', 'Cooking', 'Technology', 'Fantasy'];
  const [selected, setSelected] = useState<string>(categories[0]);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [practising, setPractising] = useState(false);

  const fetchPassage = useCallback(async (categoryName: string, startImmediately = false) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ category: categoryName });
      if (text) qs.set('prev', text);
      const res = await fetch(`/api/ai/generate?${qs.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to generate content');
      }
      const data = await res.json();
      setText(data.text);
      setPractising(startImmediately);
    } catch (err: any) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }, [text]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const topicParam = new URLSearchParams(window.location.search).get('topic');
    if (topicParam) {
      const matched = categories.find((c) => c.toLowerCase() === topicParam.toLowerCase());
      const target = matched || categories[0];
      setSelected(target);
      fetchPassage(target, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="text-sm font-medium text-slate-300" htmlFor="category">
          Topic
        </label>
        <select
          id="category"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="rounded-xl border border-white/12 bg-[#060b16] px-4 py-2 text-sm text-slate-100 focus:border-[#4f8dfd] focus:outline-none"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat} className="bg-[#060b16]">
              {cat}
            </option>
          ))}
        </select>
        <Button
          variant="primary"
          onClick={() => fetchPassage(selected, practising)}
          disabled={loading}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          {loading ? 'Generating...' : text ? 'Generate Fresh Prompt' : 'Generate Prompt'}
        </Button>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {text && !practising && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#060b16] p-5">
            <p className="leading-relaxed text-slate-200 whitespace-pre-line">{text}</p>
          </div>
          <Button variant="primary" onClick={() => setPractising(true)}>
            Start Practice
          </Button>
        </div>
      )}

      {practising && text && (
        <CustomPracticeClient
          text={text}
          mode="ai-practice"
          onNextPrompt={() => fetchPassage(selected, true)}
          nextLabel="Generate Next Prompt"
        />
      )}
    </div>
  );
}
