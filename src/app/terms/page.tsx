import fs from 'node:fs';
import path from 'node:path';
import LegalLayout from '@/components/LegalLayout';

export const metadata = {
  title: 'Terms of Service',
  description: 'Clear rules and fair-play standards for TypeForge.',
};

export default function TermsPage() {
  const markdownContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'content', 'terms_of_service.md'),
    'utf8'
  );

  return <LegalLayout markdownContent={markdownContent} />;
}
