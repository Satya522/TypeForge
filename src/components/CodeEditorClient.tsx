"use client";

import { useState, useMemo } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript.js';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-python.js';
import CustomPracticeClient from '@/components/CustomPracticeClient';
import { Button } from '@/components/ui/button';

const SAMPLE_SNIPPETS: Record<string, string> = {
  javascript: `const debounce = (fn, wait = 150) => {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), wait);\n  };\n};`,
  typescript: `interface Metrics {\n  wpm: number;\n  accuracy: number;\n}\n\nexport function scoreRun(m: Metrics): string {\n  return m.accuracy >= 97 ? "precision" : "building";\n}`,
  python: `def rolling_average(values: list[float]) -> float:\n    if not values:\n        return 0.0\n    return round(sum(values) / len(values), 2)`,
};

export default function CodeEditorClient() {
  const languages = [
    { label: 'JavaScript', value: 'javascript' },
    { label: 'TypeScript', value: 'typescript' },
    { label: 'Python', value: 'python' },
  ];
  const [language, setLanguage] = useState<string>('typescript');
  const [code, setCode] = useState<string>(SAMPLE_SNIPPETS.typescript);
  const [practising, setPractising] = useState<boolean>(false);

  const highlighted = useMemo(() => {
    const grammar = (Prism as any).languages[language];
    if (!grammar) return Prism.util.encode(code);
    return Prism.highlight(code, grammar, language);
  }, [code, language]);

  if (practising) {
    return (
      <div className="space-y-6">
        <CustomPracticeClient
          text={code}
          mode={`code-editor-${language}`}
          onBack={() => setPractising(false)}
          backLabel="Back to Editor"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <style jsx global>{`
        .tf-prism .token.comment,
        .tf-prism .token.prolog,
        .tf-prism .token.doctype,
        .tf-prism .token.cdata { color: #64748b; font-style: italic; }
        .tf-prism .token.punctuation { color: #94a3b8; }
        .tf-prism .token.property,
        .tf-prism .token.tag,
        .tf-prism .token.boolean,
        .tf-prism .token.number,
        .tf-prism .token.constant,
        .tf-prism .token.symbol { color: #ffcf4a; }
        .tf-prism .token.selector,
        .tf-prism .token.attr-name,
        .tf-prism .token.string,
        .tf-prism .token.char,
        .tf-prism .token.builtin { color: #00d4b8; }
        .tf-prism .token.operator,
        .tf-prism .token.entity,
        .tf-prism .token.url { color: #7dd3fc; }
        .tf-prism .token.atrule,
        .tf-prism .token.attr-value,
        .tf-prism .token.keyword { color: #c084fc; }
        .tf-prism .token.function,
        .tf-prism .token.class-name { color: #4f8dfd; }
        .tf-prism .token.regex,
        .tf-prism .token.important,
        .tf-prism .token.variable { color: #fb923c; }
      `}</style>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="language" className="text-sm font-medium text-slate-300">
          Language
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => {
            const nextLang = e.target.value;
            setLanguage(nextLang);
            if (!code.trim() || Object.values(SAMPLE_SNIPPETS).includes(code)) {
              setCode(SAMPLE_SNIPPETS[nextLang] || '');
            }
          }}
          className="rounded-xl border border-white/15 bg-[#060b16] px-3.5 py-2 text-sm text-slate-100 focus:border-[#4f8dfd] focus:outline-none"
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value} className="bg-[#060b16]">
              {lang.label}
            </option>
          ))}
        </select>

        <Button
          variant="secondary"
          onClick={() => setCode(SAMPLE_SNIPPETS[language] || '')}
        >
          Load Sample
        </Button>

        <Button
          variant="primary"
          onClick={() => setPractising(true)}
          disabled={!code.trim()}
        >
          Start Practice
        </Button>
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Type or paste your code here..."
        rows={7}
        className="w-full rounded-xl border border-white/12 bg-[#060b16] p-4 font-code text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
      />

      <div className="overflow-auto rounded-xl border border-white/[0.08] bg-[#040812] p-4">
        <div className="mb-2 flex items-center justify-between border-b border-white/[0.06] pb-2">
          <span className="font-code text-[11px] uppercase tracking-widest text-slate-400">
            Syntax Preview ({language})
          </span>
        </div>
        {code.trim() ? (
          <pre
            className={`tf-prism language-${language} font-code text-sm leading-relaxed text-slate-200`}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        ) : (
          <p className="py-4 font-code text-xs text-slate-500">
            Highlighted preview will appear here once you type or paste code.
          </p>
        )}
      </div>
    </div>
  );
}
