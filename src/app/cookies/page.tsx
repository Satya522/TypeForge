import fs from 'node:fs';
import path from 'node:path';
import LegalLayout from '@/components/LegalLayout';

export const metadata = {
  title: 'Cookie Policy',
  description: 'How TypeForge uses essential cookies and local storage.',
};

export default function CookiesPage() {
  const markdownContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'content', 'cookie_policy.md'),
    'utf8'
  );

  return <LegalLayout markdownContent={markdownContent} />;
}
