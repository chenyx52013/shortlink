#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

console.log('🚀 Vercel自动数据库初始化...');

async function autoInitialize() {
  try {
    // 检查是否在Vercel环境
    if (!process.env.VERCEL) {
      console.log('ℹ️ 非Vercel环境，跳过自动初始化');
      return;
    }

    console.log('📦 初始化Prisma客户端...');
    const prisma = new PrismaClient();

    try {
      // 连接到数据库
      await prisma.$connect();
      console.log('✅ 数据库连接成功');

      // 检查表是否存在
      try {
        await prisma.shortUrl.findFirst();
        console.log('✅ 数据库表已存在');
      } catch (error) {
        console.log('🔄 数据库表不存在，尝试创建...');
        
        // 在Vercel环境中，使用原始SQL创建表
        try {
          await prisma.$executeRaw`
            CREATE TABLE IF NOT EXISTS "short_urls" (
              "id" TEXT NOT NULL PRIMARY KEY,
              "originalUrl" TEXT NOT NULL,
              "shortCode" TEXT NOT NULL UNIQUE,
              "title" TEXT,
              "clicks" INTEGER NOT NULL DEFAULT 0,
              "isActive" BOOLEAN NOT NULL DEFAULT true,
              "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
              "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
          `;
          
          await prisma.$executeRaw`
            CREATE TABLE IF NOT EXISTS "users" (
              "id" TEXT NOT NULL PRIMARY KEY,
              "username" TEXT NOT NULL UNIQUE,
              "password" TEXT NOT NULL,
              "role" TEXT NOT NULL DEFAULT 'admin',
              "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
          `;
          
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
          `;
          
          console.log('✅ 数据库表创建完成');
        } catch (createError) {
          console.log('⚠️ 创建表失败，可能已存在:', createError.message);
        }
      }

      // 检查并创建管理员用户
      const adminUser = await prisma.user.findFirst({
        where: { username: 'admin' }
      });

      if (!adminUser) {
        console.log('🔄 创建默认管理员用户...');
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        
        await prisma.user.create({
          data: {
            username: 'admin',
            password: hashedPassword,
            role: 'admin'
          }
        });
        console.log('✅ 默认管理员用户创建完成');
      } else {
        console.log('✅ 管理员用户已存在');
      }

      // 显示初始化状态
      const urlCount = await prisma.url.count();
      const userCount = await prisma.user.count();
      
      console.log('🎉 自动初始化完成！');
      console.log(`📊 数据库状态: ${userCount} 用户, ${urlCount} 链接`);
      
    } catch (error) {
      console.error('❌ 数据库操作失败:', error.message);
    } finally {
      await prisma.$disconnect();
    }

  } catch (error) {
    console.error('❌ 自动初始化失败:', error.message);
  }
}

// 只有在启用自动初始化且为生产环境时运行
if (process.env.AUTO_INIT === 'true' && process.env.NODE_ENV === 'production') {
  autoInitialize();
} else {
  console.log('ℹ️ 自动初始化已禁用或非生产环境');
}