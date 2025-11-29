// 管理员密码加密脚本
const bcrypt = require('bcryptjs');

async function hashPassword(password) {
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  return hashedPassword;
}

// 使用方法：
// node scripts/setup-admin.js <明文密码>
// 将输出的加密密码设置为 ADMIN_PASSWORD 环境变量

if (require.main === module) {
  const password = process.argv[2];
  if (!password) {
    console.error('请提供密码作为参数');
    console.log('使用方法: node scripts/setup-admin.js <明文密码>');
    process.exit(1);
  }

  hashPassword(password).then(hashed => {
    console.log('加密后的密码:');
    console.log(hashed);
    console.log('\n请将以上内容设置为 ADMIN_PASSWORD 环境变量');
  });
}