import { NextRequest } from 'next/server';
import { proxyRequest } from '@/lib/api/proxyRequest';

export async function GET(req: NextRequest) {
  return proxyRequest(req, '/admin/books', { label: '書籍一覧取得' });
}

export async function POST(req: NextRequest) {
  return proxyRequest(req, '/admin/books', { label: '書籍作成' });
}
