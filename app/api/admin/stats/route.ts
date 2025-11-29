import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  
  if (!session || !session.user || session.user.role !== 'admin') {
    return NextResponse.json(
      { error: '未授权访问' },
      { status: 401 }
    )
  }

  try {
    // 获取总统计数据
    const totalUrls = await prisma.shortUrl.count()
    const totalClicks = await prisma.visit.count()
    const activeUrls = await prisma.shortUrl.count({
      where: { isActive: true }
    })

    // 获取今日统计数据
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const todayClicks = await prisma.visit.count({
      where: {
        createdAt: {
          gte: today
        }
      }
    })

    // 获取最近7天的点击趋势
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    sevenDaysAgo.setHours(0, 0, 0, 0)

    const dailyStats = await prisma.visit.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: {
          gte: sevenDaysAgo
        }
      },
      _count: {
        id: true
      }
    })

    // 获取热门链接
    const popularLinks = await prisma.shortUrl.findMany({
      take: 5,
      orderBy: {
        clicks: 'desc'
      },
      select: {
        shortCode: true,
        originalUrl: true,
        clicks: true,
        title: true
      }
    })

    return NextResponse.json({
      totalUrls,
      totalClicks,
      activeUrls,
      todayClicks,
      dailyStats: dailyStats.map(stat => ({
        date: stat.createdAt.toISOString().split('T')[0],
        count: stat._count.id
      })),
      popularLinks
    })

  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}