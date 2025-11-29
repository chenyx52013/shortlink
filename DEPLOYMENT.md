# 部署指南

## Vercel 部署步骤

### 1. 准备数据库

#### PostgreSQL (推荐)
使用以下云数据库服务之一：

**Supabase (免费)**
1. 访问 [Supabase](https://supabase.com)
2. 创建新项目
3. 在项目设置中获取数据库连接字符串
4. 格式：`postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres`

**Neon (免费)**
1. 访问 [Neon](https://neon.tech)
2. 创建新项目
3. 获取连接字符串
4. 格式：`postgresql://[user]:[password]@ep-[project].pooler.supabase.com:5432/[database]`

**Railway (免费额度)**
1. 访问 [Railway](https://railway.app)
2. 创建 PostgreSQL 服务
3. 获取连接字符串

### 2. Vercel 部署

#### 方法一：GitHub 导入
1. Fork 此项目到你的 GitHub 账户
2. 访问 [Vercel](https://vercel.com)
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. 配置环境变量

#### 方法二：Vercel CLI
```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel

# 设置生产环境
vercel --prod
```

### 3. 环境变量配置

**首次部署配置**（域名生成前）：

| 环境变量 | 说明 | 首次部署值 |
|----------|------|------------|
| `DATABASE_URL` | 数据库连接字符串 | `postgresql://user:pass@host:5432/db` |
| `NEXTAUTH_SECRET` | 认证密钥 | 使用 `openssl rand -base64 32` 生成 |
| `ADMIN_PASSWORD` | 管理员密码 | 你的密码 |
| `NEXTAUTH_URL` | 应用完整URL | `http://localhost:3000`（临时值） |
| `NEXT_PUBLIC_APP_URL` | 应用URL | `http://localhost:3000`（临时值） |

**部署完成后更新**（获取域名后）：

| 环境变量 | 说明 | 更新后值 |
|----------|------|----------|
| `NEXTAUTH_URL` | 应用完整URL | `https://your-app.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | 应用URL | `https://your-app.vercel.app` |

### 4. 自动数据库初始化（开箱即用）

项目已经配置了**全自动数据库初始化功能**，部署完成后无需任何手动操作：

### 自动初始化流程
1. **Vercel部署时自动完成**：
   - 构建过程中自动创建数据库表结构
   - 部署完成后自动运行初始化脚本
   - 自动创建默认管理员用户

2. **健康检查**：
   - 访问 `/api/health` 检查应用状态
   - 实时监控数据库连接和初始化状态

### 手动初始化方式（备用）
如果自动初始化失败，可以使用以下方式：

**方式一：通过初始化页面**
```
访问：https://your-app.vercel.app/init
点击"开始初始化"按钮
```

**方式二：通过API调用**
```bash
# 手动调用初始化API
curl -X POST https://your-app.vercel.app/api/init

# 检查初始化状态
curl https://your-app.vercel.app/api/init

# 检查应用健康状态
curl https://your-app.vercel.app/api/health
```

**方式三：本地脚本初始化**
```bash
# 在本地运行初始化脚本
npm run db:init
```

### 初始化完成后，系统自动完成：
- ✅ 创建数据库表结构
- ✅ 创建默认管理员用户（用户名：admin）
- ✅ 设置管理员密码（使用环境变量中的 ADMIN_PASSWORD）
- ✅ 验证数据库连接状态
- ✅ 提供实时健康监控

## 本地开发

### 1. 安装依赖
```bash
npm install
```

### 2. 环境配置
复制 `.env.local.example` 为 `.env.local`：

```env
DATABASE_URL="postgresql://username:password@localhost:5432/url_shortener"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"
ADMIN_PASSWORD="your-admin-password"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. 数据库设置
```bash
# 生成 Prisma 客户端
npx prisma generate

# 创建数据库表
npx prisma db push

# 可选：查看数据库
npx prisma studio
```

### 4. 启动开发服务器
```bash
npm run dev
```

## 故障排除

### 常见问题

**数据库连接失败**
- 检查连接字符串格式
- 确保数据库允许外部连接
- 检查防火墙设置

**认证失败**
- 确认 `NEXTAUTH_SECRET` 已设置
- 检查 `NEXTAUTH_URL` 是否与部署域名匹配

**短链接重定向失败**
- 确认 `NEXT_PUBLIC_APP_URL` 设置正确
- 检查数据库中的短链接记录

**管理员密码错误**
- 确认 `ADMIN_PASSWORD` 环境变量设置正确
- 密码为明文，系统会自动加密验证

### 性能优化

1. **数据库连接池**
   - 使用连接池优化数据库性能
   - 考虑使用 PgBouncer

2. **缓存策略**
   - 实现 Redis 缓存热门短链接
   - 使用 CDN 缓存静态资源

3. **监控和日志**
   - 集成 Vercel Analytics
   - 设置错误监控 (Sentry)
   - 日志记录访问统计

## 安全考虑

### 密码安全
- 使用强密码作为管理员密码
- 定期更换密码
- 不要在代码中硬编码密码

### 数据库安全
- 使用 SSL 连接数据库
- 限制数据库访问 IP
- 定期备份数据

### 应用安全
- 启用 HTTPS
- 设置 CSP 头
- 防止 SQL 注入和 XSS 攻击

## 扩展功能

### 添加的功能建议
1. **批量导入/导出**
2. **API 限流**
3. **链接过期时间**
4. **自定义域名支持**
5. **高级分析功能**
6. **多用户支持**

### 性能监控
- 集成 Vercel Speed Insights
- 数据库性能监控
- 错误率监控

---

**注意**: 部署前请确保已阅读并理解所有安全最佳实践。