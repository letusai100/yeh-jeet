import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ ok: true, message: 'reports/monthly GET stub' })
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'reports/monthly POST stub' })
}

export async function PATCH(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'reports/monthly PATCH stub' })
}
