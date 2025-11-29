import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    // 检查是否在生产环境
    if (process.env.NODE_ENV !== 'production') {
      return NextResponse.json({ 
        success: false, 
        message: '只能在生产环境运行初始化' 
      }, { status: 403 })
    }

    console.log('🚀 开始自动数据库初始化...')

    // 1. 检查数据库连接
    await prisma.$connect()
    console.log('✅ 数据库连接成功')

    // 2. 尝试使用Prisma schema同步（在Vercel环境中）
    try {
      // 在Vercel中，Prisma db push应该已经在构建时运行
      // 这里我们只是检查表是否存在
      await prisma.shortUrl.findFirst()
      console.log('✅ 数据库表已存在')
    } catch (error) {
      console.log('🔄 数据库表不存在，尝试创建...')
      
      // 如果表不存在，尝试创建基本表结构
      try {
        await prisma.$executeRaw`
          CREATE TABLE IF NOT EXISTS "short_urls" (
            "id" TEXT NOT NULL PRIMARY KEY,
            "shortCode" TEXT NOT NULL UNIQUE,
            "originalUrl" TEXT NOT NULL,
            "title" TEXT,
            "clicks" INTEGER NOT NULL DEFAULT 0,
            "isActive" BOOLEAN NOT NULL DEFAULT true,
            "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `
        
        await prisma.$executeRaw`
          CREATE TABLE IF NOT EXISTS "users" (
            "id" TEXT NOT NULL PRIMARY KEY,
            "username" TEXT NOT NULL UNIQUE,
            "password" TEXT NOT NULL,
            "role" TEXT NOT NULL DEFAULT 'admin',
            "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `
        
        await prisma.$executeRaw`
          CREATE TABLE IF NOT EXISTS "visits" (
            "id" TEXT NOT NULL PRIMARY KEY,
            "shortUrlId" TEXT NOT NULL,
            "ipAddress" TEXT,
            "userAgent" TEXT,
            "referrer" TEXT,
            "country" TEXT,
            "city" TEXT,
            "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `
        
        console.log('✅ 数据库表创建完成')
      } catch (createError) {
        console.error('❌ 创建表失败:', createError)
        // 继续执行，可能表已经存在
      }
    }

    // 3. 检查并创建管理员用户
    const adminUser = await prisma.user.findFirst({
      where: { username: 'admin' }
    })

    if (!adminUser) {
      console.log('🔄 创建默认管理员用户...')
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
      const hashedPassword = await bcrypt.hash(adminPassword, 10)
      
      await prisma.user.create({
        data: {
          username: 'admin',
          password: hashedPassword,
          role: 'admin'
        }
      })
      console.log('✅ 默认管理员用户创建完成')
    } else {
      console.log('✅ 管理员用户已存在')
    }

    // 4. 返回初始化结果
    const shortUrlCount = await prisma.shortUrl.count()
    const userCount = await prisma.user.count()

    console.log('🎉 数据库初始化完成！')
    
    return NextResponse.json({
      success: true,
      message: '数据库初始化完成',
      data: {
        users: userCount,
        urls: shortUrlCount
      }
    })

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error)
    
    return NextResponse.json({
      success: false,
      message: '数据库初始化失败',
      error: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 })
  }
}

// 允许GET请求用于检查初始化状态
export async function GET() {
  try {
    await prisma.$connect()
    
    const shortUrlCount = await prisma.shortUrl.count()
    const userCount = await prisma.user.count()
    const adminExists = await prisma.user.findFirst({
      where: { username: 'admin' }
    })

    return NextResponse.json({
      initialized: true,
      users: userCount,
      urls: shortUrlCount,
      adminExists: !!adminExists
    })

  } catch (error) {
    return NextResponse.json({
      initialized: false,
      error: error instanceof Error ? error.message : '数据库连接失败'
    }, { status: 500 })
  }
}