import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

function verifySession(token: string | undefined) {
  if (!token) return null;
  const parts = token.split(':');
  if (parts.length !== 3) return null;
  const [role, email, sig] = parts;
  const secret = process.env.SESSION_SECRET || 'change-this-in-vercel';
  const expectedSig = crypto.createHmac('sha256', secret).update(`${role}:${email}`).digest('hex');
  if (sig !== expectedSig) return null;
  return { role, email };
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get('em_session')?.value;
  const session = verifySession(token);
  if (!session) return NextResponse.json({ authenticated: false }, { status: 401 });
  return NextResponse.json({ authenticated: true, role: session.role, email: session.email });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('em_session', '', { path: '/', maxAge: 0 });
  return res;
}
