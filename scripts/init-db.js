#!/usr/bin/env node

const { execSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

console.log('🚀 开始数据库初始化...');

async function initializeDatabase() {
  try {
    // 1. 生成Prisma客户端
    console.log('📦 生成Prisma客户端...');
    execSync('npx prisma generate', { stdio: 'inherit' });

    // 2. 推送数据库schema
    console.log('🔄 推送数据库schema...');
    execSync('npx prisma db push --accept-data-loss', { stdio: 'inherit' });

    // 3. 连接到数据库并检查
    console.log('🔗 连接到数据库...');
    const prisma = new PrismaClient();
    
    try {
      await prisma.$connect();
      console.log('✅ 数据库连接成功');

      // 4. 检查管理员用户是否存在
      console.log('👤 检查管理员用户...');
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

      // 5. 显示数据库状态
      const shortUrlCount = await prisma.shortUrl.count();
      const userCount = await prisma.user.count();
      
      console.log('📊 数据库状态:');
      console.log(`   - 用户数量: ${userCount}`);
      console.log(`   - 短链接数量: ${shortUrlCount}`);

      console.log('🎉 数据库初始化完成！');
      
    } catch (error) {
      console.error('❌ 数据库操作失败:', error.message);
      throw error;
    } finally {
      await prisma.$disconnect();
    }

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  }
}

// 如果是直接运行此脚本
if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };