import { docsLlms } from '@/lib/docs';

export const revalidate = false;

export async function GET() {
  return new Response(await docsLlms.index());
}
