import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateShortCode, isValidUrl } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { url, customCode } = await request.json()

    // 验证URL格式
    if (!url || !isValidUrl(url)) {
      return NextResponse.json(
        { error: '请输入有效的URL地址' },
        { status: 400 }
      )
    }

    // 检查是否已存在相同的URL
    const existing = await prisma.shortUrl.findFirst({
      where: { originalUrl: url }
    })

    if (existing) {
      return NextResponse.json({
        shortCode: existing.shortCode,
        shortUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${existing.shortCode}`,
        message: '该URL已存在对应的短链接'
      })
    }

    let shortCode: string
    
    if (customCode) {
      // 检查自定义短码是否已存在
      const existingCode = await prisma.shortUrl.findUnique({
        where: { shortCode: customCode }
      })
      
      if (existingCode) {
        return NextResponse.json(
          { error: '该自定义短码已被使用，请选择其他短码' },
          { status: 400 }
        )
      }
      shortCode = customCode
    } else {
      // 生成随机短码
      shortCode = generateShortCode()
      
      // 确保短码唯一
      let attempts = 0
      while (attempts < 10) {
        const existingCode = await prisma.shortUrl.findUnique({
          where: { shortCode }
        })
        if (!existingCode) break
        shortCode = generateShortCode()
        attempts++
      }
    }

    // 创建短链接
    const shortUrl = await prisma.shortUrl.create({
      data: {
        shortCode,
        originalUrl: url,
        title: new URL(url).hostname
      }
    })

    return NextResponse.json({
      shortCode: shortUrl.shortCode,
      shortUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${shortUrl.shortCode}`,
      message: '短链接创建成功'
    })

  } catch (error) {
    console.error('创建短链接失败:', error)
    return NextResponse.json(
      { error: '服务器内部错误，请稍后重试' },
      { status: 500 }
    )
  }
}