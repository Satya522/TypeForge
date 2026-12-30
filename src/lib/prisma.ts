import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const rawDatabaseUrl = process.env.DATABASE_URL ?? '';
const isSupabasePooler = rawDatabaseUrl.includes('supabase.com');

function buildPoolConnectionString(url: string) {
  if (!isSupabasePooler || !url) return url;
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has('uselibpqcompat') && !parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'require');
      parsed.searchParams.set('uselibpqcompat', 'true');
    } else if (parsed.searchParams.get('sslmode') === 'require' && !parsed.searchParams.has('uselibpqcompat')) {
      parsed.searchParams.set('uselibpqcompat', 'true');
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

const adapter = new PrismaPg({
  connectionString: buildPoolConnectionString(rawDatabaseUrl),
});

const prisma = global.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;

export default prisma;
