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
      className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#060911] text-white selection:bg-[#00d4b8]/30"
      style={{ fontFamily: "'Google Sans', 'Inter', system-ui, sans-serif" }}
    >
      {/* Subtle CodeTrace-inspired obsidian ambient glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-[10%] -top-[15%] h-[500px] w-[500px] rounded-full bg-[#4f8dfd]/10 blur-[130px]" />
        <div className="absolute -right-[10%] top-[20%] h-[560px] w-[560px] rounded-full bg-[#00d4b8]/[0.06] blur-[150px]" />
        <div className="absolute bottom-0 left-[22%] h-[380px] w-[580px] rounded-full bg-blue-600/10 blur-[150px]" />
      </div>

      <main className="relative z-10 flex flex-grow flex-col items-center pb-20 pt-28">
        <article className="w-full max-w-4xl px-6 md:px-8">
          <div
            className="prose prose-invert prose-lg max-w-none
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
              prose-h1:mb-6 prose-h1:bg-gradient-to-r prose-h1:from-white prose-h1:to-white/60 prose-h1:bg-clip-text prose-h1:text-4xl prose-h1:text-transparent md:prose-h1:text-6xl
              prose-h2:mb-6 prose-h2:mt-12 prose-h2:border-b prose-h2:border-white/10 prose-h2:pb-3 prose-h2:text-2xl md:prose-h2:text-3xl
              prose-h3:mb-4 prose-h3:mt-8 prose-h3:text-xl prose-h3:text-[#00d4b8] md:prose-h3:text-2xl
              prose-p:leading-relaxed prose-p:text-white/75
              prose-a:text-[#00d4b8] prose-a:no-underline prose-a:transition-all hover:prose-a:underline
              prose-strong:font-semibold prose-strong:text-white
              prose-li:text-white/75 prose-li:marker:text-[#00d4b8]/70
              prose-hr:my-10 prose-hr:border-white/10
              prose-blockquote:my-8 prose-blockquote:rounded-r-xl prose-blockquote:border-l-4 prose-blockquote:border-[#00d4b8] prose-blockquote:bg-gradient-to-r prose-blockquote:from-[#00d4b8]/10 prose-blockquote:to-transparent prose-blockquote:px-8 prose-blockquote:py-6 prose-blockquote:not-italic prose-blockquote:text-white/90 prose-blockquote:shadow-sm [&_blockquote_p::after]:content-none [&_blockquote_p::before]:content-none
              prose-th:border-b prose-th:border-white/10 prose-th:bg-white/5 prose-th:p-4 prose-th:text-left prose-th:text-sm prose-th:font-semibold prose-th:text-white
              prose-td:border-b prose-td:border-white/10 prose-td:p-4 prose-td:text-base prose-td:text-white/80
              prose-pre:border prose-pre:border-white/10 prose-pre:bg-black/50 prose-pre:shadow-xl"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                a({ href, children, ...props }) {
                  if (href && href.startsWith('/')) {
                    return (
                      <Link href={href} {...(props as any)}>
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
                    <div className="my-6 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.015] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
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
                          : 'rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-sm text-[#00d4b8] before:content-none after:content-none'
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
