import { NextResponse } from 'next/server';
import crypto from 'crypto';

function signSession(role: string, email: string) {
  const secret = process.env.SESSION_SECRET || 'change-this-in-vercel';
  const payload = `${role}:${email}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}:${sig}`;
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'الرجاء إدخال البريد وكلمة المرور' }, { status: 400 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    // 1. التحقق من المالك عبر متغيرات البيئة فقط
    if (adminEmail && adminPassword && email.trim().toLowerCase() === adminEmail.toLowerCase() && password === adminPassword) {
      const token = signSession('owner', adminEmail);
      const res = NextResponse.json({ role: 'owner', email: adminEmail });
      res.cookies.set('em_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 أيام
      });
      return res;
    }

    // 2. إذا لم يكن مالكاً: يمكن ربطه لاحقاً بقاعدة بيانات المسوّقين (Supabase)
    return NextResponse.json({ error: 'بيانات الدخول غير صحيحة' }, { status: 401 });
  } catch {
    return NextResponse.json({ error: 'حدث خطأ في الطلب' }, { status: 500 });
  }
}
