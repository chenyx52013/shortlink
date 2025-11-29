import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  try {
    const { shortCode } = params

    // 查找短链接
    const shortUrl = await prisma.shortUrl.findUnique({
      where: { 
        shortCode,
        isActive: true 
      }
    })

    if (!shortUrl) {
      return NextResponse.redirect(new URL('/', request.url))
    }

    // 记录访问
    const userAgent = request.headers.get('user-agent') || ''
    const referrer = request.headers.get('referer') || ''
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') ||
                     'unknown'

    await Promise.all([
      // 更新点击次数
      prisma.shortUrl.update({
        where: { id: shortUrl.id },
        data: { clicks: { increment: 1 } }
      }),
      
      // 记录访问详情
      prisma.visit.create({
        data: {
          shortUrlId: shortUrl.id,
          ipAddress,
          userAgent,
          referrer
        }
      })
    ])

    // 重定向到原始URL
    return NextResponse.redirect(shortUrl.originalUrl)

  } catch (error) {
    console.error('重定向失败:', error)
    return NextResponse.redirect(new URL('/', request.url))
  }
}