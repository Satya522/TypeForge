"use client";

import { useState } from 'react';
import CodeBlock from '@/components/CodeBlock';
import CustomPracticeClient from '@/components/CustomPracticeClient';
import { Button } from '@/components/ui/button';
import { DEV_CONTENT } from '@/lib/practiceContentDev';
import { pickNextNonRepeating } from '@/lib/textPool';

const PRESET_PACKS = [
  { id: 'typescript', label: 'TypeScript', lang: 'typescript' },
  { id: 'react', label: 'React JSX', lang: 'typescript' },
  { id: 'python', label: 'Python', lang: 'python' },
  { id: 'sql', label: 'SQL', lang: 'sql' },
  { id: 'javascript', label: 'JavaScript', lang: 'javascript' },
  { id: 'rust', label: 'Rust', lang: 'rust' },
] as const;

export default function CodePracticeClient() {
  const [packId, setPackId] = useState<string>('typescript');
  const [gistId, setGistId] = useState('');
  const [code, setCode] = useState<string>(() => DEV_CONTENT.typescript[0]);
  const [language, setLanguage] = useState('typescript');
  const [showSyntaxPreview, setShowSyntaxPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPreset = (id: string) => {
    const pool = DEV_CONTENT[id] || DEV_CONTENT.typescript;
    const next = pickNextNonRepeating(pool, code);
    setPackId(id);
    setLanguage(id === 'react' ? 'typescript' : id);
    setCode(next);
    setError(null);
  };

  const handleFetch = async () => {
    setLoading(true);
    setError(null);

    try {
      const id = gistId.trim();
      if (!id) {
        setError('Please enter a Gist ID or URL');
        setLoading(false);
        return;
      }

      const match = id.match(/([0-9a-fA-F]{20,32})/);
      const actualId = match ? match[1] : id;
      const res = await fetch(`https://api.github.com/gists/${actualId}`);

      if (!res.ok) {
        throw new Error('Failed to fetch gist');
      }

      const data = await res.json();
      const files = data.files as Record<string, { content: string; filename: string }>;
      const firstFile = files[Object.keys(files)[0]];
      if (!firstFile?.content) {
        throw new Error('Gist has no readable text content');
      }
      const extMatch = firstFile.filename.match(/\.([a-zA-Z0-9]+)$/);
      const ext = extMatch ? extMatch[1] : 'typescript';

      setLanguage(ext.toLowerCase());
      setCode(firstFile.content.replace(/\r\n/g, '\n').trim());
    } catch (e: any) {
      setError(e.message || 'Could not load Gist');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Preset language pills */}
      <div className="flex flex-wrap items-center gap-2">
        {PRESET_PACKS.map((pack) => {
          const active = packId === pack.id;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => loadPreset(pack.id)}
              className={`rounded-full border px-3.5 py-1.5 font-code text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#00d4b8]/60 bg-[#00d4b8]/15 text-[#00d4b8]'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {pack.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowSyntaxPreview((s) => !s)}
          className="ml-auto rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-code text-[11px] text-slate-300 hover:border-white/25 hover:text-white"
        >
          {showSyntaxPreview ? 'Hide Highlighted Reference' : 'Show Highlighted Reference'}
        </button>
      </div>

      {/* GitHub Gist Loader */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          placeholder="Optional: Paste public GitHub Gist ID or URL..."
          value={gistId}
          onChange={(e) => setGistId(e.target.value)}
          className="flex-1 rounded-xl border border-white/12 bg-[#060b16] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
        />
        <Button onClick={handleFetch} disabled={loading} variant="secondary">
          {loading ? 'Fetching...' : 'Load Gist'}
        </Button>
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {showSyntaxPreview && code && (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#040812] p-2">
          <CodeBlock code={code} language={language} />
        </div>
      )}

      {code && (
        <CustomPracticeClient
          text={code}
          mode={`code-practice-${packId}`}
          onNextPrompt={() => loadPreset(packId)}
          nextLabel="Next Code Snippet"
        />
      )}
    </div>
  );
}
