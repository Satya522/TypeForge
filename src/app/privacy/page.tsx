import fs from 'node:fs';
import path from 'node:path';
import LegalLayout from '@/components/LegalLayout';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How TypeForge handles your account and typing data in plain Markdown.',
};

export default function PrivacyPolicyPage() {
  const markdownContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'content', 'privacy_policy.md'),
    'utf8'
  );

  return <LegalLayout markdownContent={markdownContent} />;
}
