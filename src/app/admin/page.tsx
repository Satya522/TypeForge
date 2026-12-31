import { getServerAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Footer from '@/components/Footer';
import { redirect } from 'next/navigation';
import AdminClient from './AdminClient';

export const metadata = {
  title: 'Admin Panel',
  description: 'Manage lessons, practice content and view user stats.',
};

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getServerAuthSession();
  
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/admin');
  }
  
  if (session.user.role !== 'ADMIN') {
    redirect('/');
  }
  
  const [lessonPaths, users] = await Promise.all([
    prisma.lessonPath.findMany({
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' }
        }
      }
    }),
    prisma.user.findMany({ select: { id: true, name: true, email: true, role: true } }),
  ]);
  
  return (
    <>
      <main className="pt-24 pb-12 px-6 mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-100 mb-8">Admin Dashboard</h1>
        
        <section className="mb-16">
          {/* AdminClient handles all the CRUD logic and modals for paths/lessons */}
          <AdminClient initialPaths={lessonPaths} />
        </section>
        
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-white mb-4">Users</h2>
          <div className="bg-[#060b16] border border-white/[0.08] rounded-2xl overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-sm text-slate-400 border-b border-white/[0.08] bg-white/[0.02]">
                  <th className="py-3 px-4 font-medium">Name</th>
                  <th className="py-3 px-4 font-medium">Email</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-white/[0.06] text-slate-300 hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">{u.name || '—'}</td>
                    <td className="py-3 px-4">{u.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${u.role === 'ADMIN' ? 'bg-[#4f8dfd]/20 text-[#93c5fd]' : 'bg-white/[0.08] text-slate-300'}`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
