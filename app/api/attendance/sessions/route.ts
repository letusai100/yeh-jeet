import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ ok: true, message: 'attendance/sessions GET stub' })
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'attendance/sessions POST stub' })
}

export async function PATCH(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'attendance/sessions PATCH stub' })
}
