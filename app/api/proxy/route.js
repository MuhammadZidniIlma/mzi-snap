import { NextResponse } from 'next/server'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL tidak valid' }, { status: 400 })
  }

  const res = await fetch(url, {
    headers: {
      // penting untuk CDN IG
      'User-Agent': 'Mozilla/5.0',
      'Referer': 'https://www.instagram.com/'
    }
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'Gagal load media' }, { status: 500 })
  }

  const buffer = await res.arrayBuffer()
  const contentType = res.headers.get('content-type') || 'image/jpeg'

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600'
    }
  })
}
