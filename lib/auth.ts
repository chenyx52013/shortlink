import bcrypt from 'bcryptjs'
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        password: { label: '密码', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.password) {
          return null
        }

        // 验证管理员密码
        const adminPassword = process.env.ADMIN_PASSWORD
        if (!adminPassword) {
          throw new Error('管理员密码未配置')
        }

        const isValid = await bcrypt.compare(credentials.password, adminPassword)
        if (!isValid) {
          return null
        }

        // 返回管理员用户信息
        return {
          id: '1',
          name: 'admin',
          email: 'admin@url-shortener.com'
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60 // 24小时
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = 'admin'
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
      }
      return session
    }
  },
  pages: {
    signIn: '/admin/login'
  }
}