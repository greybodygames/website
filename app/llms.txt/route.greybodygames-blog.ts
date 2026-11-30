import { blogLlms } from '@/lib/blog';

export const revalidate = false;

export async function GET() {
  return new Response(await blogLlms.index());
}
