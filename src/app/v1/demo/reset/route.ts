import { NextResponse } from 'next/server';
import { resetDemo } from '@/local-backend/store';

/** Demo only: forgets every change and upload. */
export async function POST() {
  await resetDemo();
  return NextResponse.json({ message: 'Demo data reset' });
}
