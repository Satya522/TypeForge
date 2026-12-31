import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

import Footer from '@/components/Footer';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Teacher Portal',
  description: 'Overview of learner progress and group management.',
};

export const dynamic = 'force-dynamic';

/**
 * Teacher portal page
 *
 * Only accessible to admins. Displays aggregated statistics for all users
 * including number of lessons completed and average WPM. This is a
 * foundation for classroom management functionality.
 */
export default async function TeacherPage() {
  const session = await getServerAuthSession();
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/dashboard');
  }
  // Fetch all users with their lesson progress and practice sessions
  const users = await prisma.user.findMany({
    include: {
      lessonProgress: { select: { completed: true } },
      practiceSessions: { select: { wpm: true, accuracy: true } },
    },
  });
  // Compute summary stats per user
  const rows = users.map((u) => {
    const completedLessons = u.lessonProgress.filter((p) => p.completed).length;
    const avgWpm =
      u.practiceSessions.length > 0
        ?
          Math.round(
            (u.practiceSessions.reduce((sum, s) => sum + (s.wpm || 0), 0) /
              u.practiceSessions.length) * 10
          ) / 10
        :
          0;
    const avgAcc =
      u.practiceSessions.length > 0
        ?
          Math.round(
            (u.practiceSessions.reduce((sum, s) => sum + (s.accuracy || 0), 0) /
              u.practiceSessions.length) * 10
          ) / 10
        :
          0;
    return {
      id: u.id,
      name: u.name || u.email || 'Anonymous',
      completedLessons,
      avgWpm,
      avgAcc,
    };
  });
  return (
    <>
      
      <main className="min-h-[75vh] bg-[#02050b] pt-24 pb-12 px-6 mx-auto max-w-5xl text-slate-100">
        <h1 className="text-3xl font-bold text-white mb-3">Teacher Portal</h1>
        <p className="text-slate-400 mb-6">
          View your students&apos; progress at a glance. Aggregated training summary across all registered accounts.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#060b16]">
          <table className="min-w-full divide-y divide-white/[0.08]">
            <thead>
              <tr className="bg-white/[0.02]">
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Lessons Completed</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Avg WPM</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Avg Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-200 font-medium">{row.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-300">{row.completedLessons}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-300">{row.avgWpm}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-300">{row.avgAcc}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </>
  );
}
