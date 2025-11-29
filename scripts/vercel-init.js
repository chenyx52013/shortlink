#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

console.log('🚀 Vercel部署时自动数据库初始化...');

async function vercelInitialize() {
  try {
    console.log('📦 初始化Prisma客户端...');
    const prisma = new PrismaClient();

    try {
      // 连接到数据库
      await prisma.$connect();
      console.log('✅ 数据库连接成功');

      // 使用原始SQL创建表（避免prisma db push的数据丢失警告）
      console.log('🔄 创建数据库表...');
      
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
        console.log('✅ short_urls表创建完成');
      } catch (error) {
        console.log('⚠️ short_urls表可能已存在:', error.message);
      }

      try {
        await prisma.$executeRaw`
          CREATE TABLE IF NOT EXISTS "users" (
            "id" TEXT NOT NULL PRIMARY KEY,
            "username" TEXT NOT NULL UNIQUE,
            "password" TEXT NOT NULL,
            "role" TEXT NOT NULL DEFAULT 'admin',
            "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `;
        console.log('✅ users表创建完成');
      } catch (error) {
        console.log('⚠️ users表可能已存在:', error.message);
      }

      try {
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
        console.log('✅ visits表创建完成');
      } catch (error) {
        console.log('⚠️ visits表可能已存在:', error.message);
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
        console.log(`🔑 管理员用户名: admin`);
        console.log(`🔑 管理员密码: ${adminPassword}`);
      } else {
        console.log('✅ 管理员用户已存在');
      }

      // 显示初始化状态
      const urlCount = await prisma.url.count();
      const userCount = await prisma.user.count();
      
      console.log('🎉 Vercel自动初始化完成！');
      console.log(`📊 数据库状态: ${userCount} 用户, ${urlCount} 链接`);
      
    } catch (error) {
      console.error('❌ 数据库操作失败:', error.message);
    } finally {
      await prisma.$disconnect();
    }

  } catch (error) {
    console.error('❌ Vercel初始化失败:', error.message);
  }
}

// 在Vercel构建时运行
if (process.env.VERCEL && process.env.NODE_ENV === 'production') {
  vercelInitialize();
} else {
  console.log('ℹ️ 非Vercel生产环境，跳过自动初始化');
}