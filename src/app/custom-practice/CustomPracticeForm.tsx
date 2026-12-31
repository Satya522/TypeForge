"use client";

import { useState } from 'react';
import CustomPracticeClient from '@/components/CustomPracticeClient';
import { Button } from '@/components/ui/button';

export default function CustomPracticeForm() {
  const [text, setText] = useState('');
  const [started, setStarted] = useState(false);

  return (
    <div className="space-y-6">
      {!started ? (
        <>
          <div>
            <label htmlFor="customText" className="mb-2 block text-sm font-medium text-slate-300">
              Enter or paste text for practice
            </label>
            <textarea
              id="customText"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              className="w-full rounded-xl border border-white/12 bg-[#060b16] px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-[#4f8dfd] focus:outline-none"
              placeholder="Paste documentation, code snippets, or paragraphs you want to drill..."
            />
          </div>
          <Button disabled={!text.trim()} onClick={() => setStarted(true)}>
            Start Practice
          </Button>
        </>
      ) : (
        <CustomPracticeClient
          text={text.trim()}
          mode="custom-practice"
          onBack={() => setStarted(false)}
          backLabel="Edit Text"
        />
      )}
    </div>
  );
}
