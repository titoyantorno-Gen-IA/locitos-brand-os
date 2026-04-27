import { NextRequest, NextResponse } from 'next/server'

const ACCESS_PASSWORD = process.env.BRAND_OS_PASSWORD ?? 'locitos2024'

// POST /api/auth — verifica senha e define cookie de sessão
export async function POST(request: NextRequest) {
  const body = (await request.json()) as { password?: string }

  if (!body.password || body.password !== ACCESS_PASSWORD) {
    return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set('brand-os-session', '1', {
    httpOnly: true,
    sameSite: 'lax',
    // Em produção, adicionar: secure: true
    maxAge: 60 * 60 * 24 * 7, // 7 dias
    path: '/',
  })
  return response
}

// DELETE /api/auth — logout
export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.delete('brand-os-session')
  return response
}
