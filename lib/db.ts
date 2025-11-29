import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// 自动数据库初始化函数
export async function initializeDatabase() {
  try {
    // 检查数据库连接
    await prisma.$connect()
    console.log('✅ 数据库连接成功')
    
    // 检查表是否存在，如果不存在则创建
    try {
      await prisma.url.findFirst()
      console.log('✅ 数据库表已存在')
    } catch (error) {
      console.log('🔄 数据库表不存在，正在创建...')
      // 在Vercel环境中，使用db push创建表
      if (process.env.VERCEL) {
        const { execSync } = require('child_process')
        execSync('npx prisma db push', { stdio: 'inherit' })
      } else {
        // 本地开发时使用schema同步
        await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS \"Url\" (
          \"id\" TEXT NOT NULL PRIMARY KEY,
          \"originalUrl\" TEXT NOT NULL,
          \"shortCode\" TEXT NOT NULL UNIQUE,
          \"clicks\" INTEGER NOT NULL DEFAULT 0,
          \"createdAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          \"updatedAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
        
        await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS \"User\" (
          \"id\" TEXT NOT NULL PRIMARY KEY,
          \"username\" TEXT NOT NULL UNIQUE,
          \"password\" TEXT NOT NULL,
          \"role\" TEXT NOT NULL DEFAULT 'admin',
          \"createdAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      }
      console.log('✅ 数据库表创建完成')
    }
    
    // 检查管理员用户是否存在
    const adminUser = await prisma.user.findFirst({
      where: { username: 'admin' }
    })
    
    if (!adminUser) {
      console.log('🔄 创建默认管理员用户...')
      const bcrypt = require('bcryptjs')
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10)
      
      await prisma.user.create({
        data: {
          username: 'admin',
          password: hashedPassword,
          role: 'admin'
        }
      })
      console.log('✅ 默认管理员用户创建完成')
    }
    
    return true
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error)
    return false
  }
}

// 在应用启动时自动初始化数据库（Vercel环境）
if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test' && process.env.VERCEL) {
  console.log('🚀 Vercel环境检测到，启动自动数据库初始化...')
  initializeDatabase().catch(console.error)
}

// 自动数据库初始化函数
export async function initializeDatabase() {
  try {
    // 检查数据库连接
    await prisma.$connect()
    console.log('✅ 数据库连接成功')
    
    // 检查表是否存在，如果不存在则创建
    try {
      await prisma.url.findFirst()
      console.log('✅ 数据库表已存在')
    } catch (error) {
      console.log('🔄 数据库表不存在，正在创建...')
      // 在Vercel环境中，使用db push创建表
      if (process.env.VERCEL) {
        const { execSync } = require('child_process')
        execSync('npx prisma db push', { stdio: 'inherit' })
      } else {
        // 本地开发时使用schema同步
        await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS \"Url\" (
          \"id\" TEXT NOT NULL PRIMARY KEY,
          \"originalUrl\" TEXT NOT NULL,
          \"shortCode\" TEXT NOT NULL UNIQUE,
          \"clicks\" INTEGER NOT NULL DEFAULT 0,
          \"createdAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          \"updatedAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
        
        await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS \"User\" (
          \"id\" TEXT NOT NULL PRIMARY KEY,
          \"username\" TEXT NOT NULL UNIQUE,
          \"password\" TEXT NOT NULL,
          \"role\" TEXT NOT NULL DEFAULT 'admin',
          \"createdAt\" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`
      }
      console.log('✅ 数据库表创建完成')
    }
    
    // 检查管理员用户是否存在
    const adminUser = await prisma.user.findFirst({
      where: { username: 'admin' }
    })
    
    if (!adminUser) {
      console.log('🔄 创建默认管理员用户...')
      const bcrypt = require('bcryptjs')
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10)
      
      await prisma.user.create({
        data: {
          username: 'admin',
          password: hashedPassword,
          role: 'admin'
        }
      })
      console.log('✅ 默认管理员用户创建完成')
    }
    
    return true
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error)
    return false
  }
}

// 在应用启动时自动初始化数据库（Vercel环境）
if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test' && process.env.VERCEL) {
  console.log('🚀 Vercel环境检测到，启动自动数据库初始化...')
  initializeDatabase().catch(console.error)
}