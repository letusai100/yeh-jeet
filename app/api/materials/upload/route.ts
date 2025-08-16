import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ ok: true, message: 'materials/upload GET stub' })
}

export async function POST(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'materials/upload POST stub' })
}

export async function PATCH(req: NextRequest) {
  return NextResponse.json({ ok: true, message: 'materials/upload PATCH stub' })
}
