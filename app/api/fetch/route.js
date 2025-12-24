import { NextResponse } from 'next/server'

// bersihkan URL dari ?img_index, igsh, dll
function cleanInstagramUrl(input) {
  try {
    const u = new URL(input)
    return `${u.origin}${u.pathname.endsWith('/') ? u.pathname : u.pathname + '/'}`
  } catch {
    return input
  }
}

export async function POST(req) {
  const { url: rawUrl } = await req.json()

  if (!rawUrl) {
    return NextResponse.json({ error: 'URL wajib diisi' }, { status: 400 })
  }

  const url = cleanInstagramUrl(rawUrl)
  const type = url.includes('/reel/') ? 'reel' : 'post'

  try {
    const apiUrl =
      `https://${process.env.RAPIDAPI_HOST}/get_media_data.php` +
      `?reel_post_code_or_url=${encodeURIComponent(url)}` +
      `&type=${type}`

    const apiRes = await fetch(apiUrl, {
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST
      }
    })

    if (!apiRes.ok) {
      const t = await apiRes.text()
      console.error(t)
      throw new Error('API gagal')
    }

    const data = await apiRes.json()

    /* ======================
       PARSING YANG BENAR
       ====================== */

    // 1️⃣ VIDEO
    if (data.video_url) {
      return NextResponse.json({
        type: 'video',
        url: data.video_url,
        name: 'instagram-video.mp4'
      })
    }

    // 2️⃣ SINGLE IMAGE (INI YANG TADI KAMU KELEWAT)
    if (data.display_url) {
      return NextResponse.json({
        type: 'image',
        url: data.display_url,
        name: 'instagram-image.jpg'
      })
    }

    // 3️⃣ CAROUSEL (MULTI FOTO / VIDEO)
    const edges = data.edge_sidecar_to_children?.edges

    if (edges && edges.length > 0) {
      return NextResponse.json({
        items: edges.map((e, i) => ({
          type: e.node.is_video ? 'video' : 'image',
          url: e.node.is_video
            ? e.node.video_url
            : e.node.display_url,
          name: `instagram-${i + 1}.${e.node.is_video ? 'mp4' : 'jpg'}`
        }))
      })
    }

    // 4️⃣ FALLBACK (TERAKHIR)
    if (data.thumbnail_src) {
      return NextResponse.json({
        type: 'image',
        url: data.thumbnail_src,
        name: 'instagram-image.jpg'
      })
    }

    return NextResponse.json(
      { error: 'Media tidak ditemukan' },
      { status: 404 }
    )
  } catch (err) {
    console.error(err)
    return NextResponse.json(
      { error: 'Gagal mengambil media Instagram' },
      { status: 500 }
    )
  }
}
