import { NextResponse } from 'next/server'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')
  const name = searchParams.get('name') || 'instagram-media'

  if (!url) {
    return NextResponse.json({ error: 'URL tidak valid' }, { status: 400 })
  }

  const res = await fetch(url)
  const buffer = await res.arrayBuffer()

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`
    }
  })
}
