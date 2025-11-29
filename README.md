# 短链系统

一个专业的URL缩短服务，支持自定义短码、访问统计和后台管理功能。

## 功能特性

- ✅ 快速URL缩短
- ✅ 自定义短码支持
- ✅ 实时访问统计
- ✅ 后台管理面板
- ✅ 密码保护的后台
- ✅ 响应式设计
- ✅ Vercel一键部署

## 技术栈

- **前端**: Next.js 14, TypeScript, Tailwind CSS
- **后端**: Next.js API Routes, Prisma
- **数据库**: PostgreSQL (支持MySQL)
- **认证**: NextAuth.js
- **部署**: Vercel

## 快速开始

### 本地开发

1. 克隆项目并安装依赖
```bash
git clone <repository-url>
cd url-shortener
npm install
```

2. 配置环境变量
复制 `.env.local.example` 为 `.env.local` 并填写配置：

```env
# 数据库配置
DATABASE_URL="postgresql://username:password@localhost:5432/url_shortener"

# NextAuth配置
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# 管理员密码（明文，系统会自动加密）
ADMIN_PASSWORD="your-admin-password"

# 应用设置
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

3. 自动数据库初始化
```bash
# 方式一：使用脚本初始化
npm run db:init

# 方式二：直接访问初始化页面
# 打开浏览器访问 http://localhost:3000/init
```

4. 启动开发服务器
```bash
npm run dev
```

### Vercel部署

1. Fork或克隆此项目到你的GitHub账户

2. 在 [Vercel](https://vercel.com) 上导入项目

3. **首次部署配置**（域名生成前）：
   - `DATABASE_URL`: PostgreSQL数据库连接字符串
   - `NEXTAUTH_SECRET`: 随机生成的密钥（可以使用 `openssl rand -base64 32` 生成）
   - `ADMIN_PASSWORD`: 管理员密码（明文）
   - `NEXTAUTH_URL`: 暂时设置为 `http://localhost:3000`（部署完成后更新）
   - `NEXT_PUBLIC_APP_URL`: 暂时设置为 `http://localhost:3000`（部署完成后更新）

4. 完成首次部署，Vercel会生成应用域名（如：your-app.vercel.app）

5. **更新环境变量**（部署完成后）：
   - 在Vercel项目设置中更新：
     - `NEXTAUTH_URL`: `https://your-app.vercel.app`
     - `NEXT_PUBLIC_APP_URL`: `https://your-app.vercel.app`
   - 重新部署应用使配置生效

6. 部署完成！

## 数据库设置

### PostgreSQL (推荐)
```sql
-- 创建数据库
CREATE DATABASE url_shortener;

-- 或者使用云数据库服务如：
-- - Supabase
-- - Neon
-- - Railway
-- - PlanetScale
```

### MySQL
修改 `prisma/schema.prisma` 中的数据库提供商：
```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

## 使用说明

### 生成短链接
1. 访问应用首页
2. 输入长URL
3. （可选）输入自定义短码
4. 点击"生成短链接"
5. 复制生成的短链接使用

### 管理后台
1. 点击首页的"管理后台"按钮
2. 输入管理员密码登录
3. 查看统计数据和管理所有链接

### 环境变量说明

| 变量名 | 说明 | 必需 |
|--------|------|------|
| `DATABASE_URL` | 数据库连接字符串 | 是 |
| `NEXTAUTH_URL` | 应用完整URL | 是 |
| `NEXTAUTH_SECRET` | 认证密钥 | 是 |
| `ADMIN_PASSWORD` | 管理员密码 | 是 |
| `NEXT_PUBLIC_APP_URL` | 应用URL（用于生成短链接） | 是 |

## API接口

### 生成短链接
```bash
POST /api/shorten
Content-Type: application/json

{
  "url": "https://example.com/very-long-url",
  "customCode": "optional-custom-code"
}
```

### 获取统计数据（需要认证）
```bash
GET /api/admin/stats
```

### 管理链接（需要认证）
```bash
GET /api/admin/urls?page=1&limit=10&search=keyword
DELETE /api/admin/urls
```

## 开发指南

### 项目结构
```
├── app/                 # Next.js App Router
│   ├── admin/          # 管理后台页面
│   ├── api/            # API路由
│   └── [shortCode]/    # 短链接重定向
├── lib/                # 工具函数和配置
├── prisma/             # 数据库schema
└── public/             # 静态资源
```

### 添加新功能
1. 在 `prisma/schema.prisma` 中定义数据模型
2. 运行 `npx prisma generate` 更新客户端
3. 创建相应的API路由
4. 创建前端页面或组件

## 故障排除

### 常见问题

**Q: 部署后无法访问数据库**
A: 检查数据库连接字符串是否正确，确保数据库允许外部连接

**Q: 管理员密码登录失败**
A: 确认 `ADMIN_PASSWORD` 环境变量设置正确

**Q: 短链接重定向失败**
A: 检查 `NEXT_PUBLIC_APP_URL` 是否设置正确

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！