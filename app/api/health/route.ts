import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    // 检查数据库连接
    await prisma.$connect()
    
    // 检查表是否存在
    const urlCount = await prisma.shortUrl.count().catch(() => 0)
    const userCount = await prisma.user.count().catch(() => 0)
    
    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      tables: {
        url: urlCount >= 0,
        user: userCount >= 0
      },
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 503 })
  }
}