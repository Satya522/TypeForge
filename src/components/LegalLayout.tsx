'use client';

import React from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import Footer from '@/components/Footer';

interface LegalLayoutProps {
  markdownContent: string;
}

export default function LegalLayout({ markdownContent }: LegalLayoutProps) {
  return (
    <div
      className="flex min-h-screen w-full flex-col overflow-x-clip text-slate-200 selection:bg-[#00d4b8]/25 selection:text-white"
      style={{ fontFamily: "'Google Sans', system-ui, sans-serif" }}
    >
      <main className="relative z-10 flex flex-grow flex-col items-center pb-16 pt-20 sm:pt-24">
        <article className="w-full max-w-4xl px-5 sm:px-6 md:px-8">
          <div
            className="prose prose-invert max-w-none
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
              prose-h1:mb-4 prose-h1:bg-gradient-to-r prose-h1:from-white prose-h1:to-white/65 prose-h1:bg-clip-text prose-h1:text-3xl prose-h1:text-transparent sm:prose-h1:text-5xl
              prose-h2:mb-4 prose-h2:mt-9 prose-h2:border-b prose-h2:border-white/10 prose-h2:pb-2.5 prose-h2:text-xl sm:prose-h2:text-2xl
              prose-h3:mb-3 prose-h3:mt-6 prose-h3:text-lg prose-h3:text-[#00d4b8]
              prose-p:leading-relaxed prose-p:text-slate-300/85
              prose-a:text-[#00d4b8] prose-a:no-underline hover:prose-a:underline
              prose-strong:font-semibold prose-strong:text-white
              prose-li:text-slate-300/85 prose-li:marker:text-[#00d4b8]/70
              prose-hr:my-7 prose-hr:border-white/10
              prose-blockquote:my-6 prose-blockquote:rounded-r-xl prose-blockquote:border-l-4 prose-blockquote:border-[#00d4b8] prose-blockquote:bg-gradient-to-r prose-blockquote:from-[#00d4b8]/10 prose-blockquote:to-transparent prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:not-italic prose-blockquote:text-slate-200
              prose-th:bg-white/[0.04] prose-th:px-4 prose-th:py-3 prose-th:text-left prose-th:text-xs prose-th:uppercase prose-th:tracking-wider prose-th:text-slate-300 prose-th:border-b prose-th:border-white/10
              prose-td:border-b prose-td:border-white/[0.07] prose-td:px-4 prose-td:py-3 prose-td:text-sm prose-td:text-slate-300/90
              prose-pre:border prose-pre:border-white/10 prose-pre:bg-black/50"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                a({ href, children, ...props }) {
                  if (href && href.startsWith('/')) {
                    return (
                      <Link href={href} className="text-[#00d4b8] no-underline hover:underline">
                        {children}
                      </Link>
                    );
                  }
                  return (
                    <a href={href} {...props}>
                      {children}
                    </a>
                  );
                },
                table({ children }) {
                  return (
                    <div className="my-5 overflow-x-auto rounded-xl border border-white/10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      <table className="m-0 w-full min-w-[460px] border-collapse">{children}</table>
                    </div>
                  );
                },
                code({ children, className, ...rest }) {
                  return (
                    <code
                      {...rest}
                      className={
                        className
                          ? className
                          : 'rounded-md bg-white/10 px-1.5 py-0.5 text-xs font-mono text-[#00d4b8] before:content-none after:content-none'
                      }
                    >
                      {children}
                    </code>
                  );
                },
              }}
            >
              {markdownContent}
            </ReactMarkdown>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
