'use client'

import { useState } from 'react'

export default function InitPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const initializeDatabase = async () => {
    setLoading(true)
    setMessage('正在初始化数据库...')
    setStatus('idle')

    try {
      const response = await fetch('/api/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setStatus('success')
        setMessage(`✅ ${result.message}\n📊 用户数量: ${result.data.users}\n🔗 链接数量: ${result.data.urls}`)
      } else {
        setStatus('error')
        setMessage(`❌ ${result.message}${result.error ? `\n错误信息: ${result.error}` : ''}`)
      }
    } catch (error) {
      setStatus('error')
      setMessage(`❌ 初始化失败: ${error instanceof Error ? error.message : '未知错误'}`)
    } finally {
      setLoading(false)
    }
  }

  const checkStatus = async () => {
    try {
      const response = await fetch('/api/init')
      const result = await response.json()

      if (response.ok && result.initialized) {
        setStatus('success')
        setMessage(`✅ 数据库已初始化\n📊 用户数量: ${result.users}\n🔗 链接数量: ${result.urls}\n👤 管理员: ${result.adminExists ? '存在' : '不存在'}`)
      } else {
        setStatus('error')
        setMessage(`❌ 数据库未初始化${result.error ? `\n错误信息: ${result.error}` : ''}`)
      }
    } catch (error) {
      setStatus('error')
      setMessage(`❌ 检查状态失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            数据库初始化
          </h1>
          <p className="text-gray-600">
            一键完成数据库表创建和默认用户设置
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex space-x-2">
            <button
              onClick={initializeDatabase}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
            >
              {loading ? '初始化中...' : '开始初始化'}
            </button>
            <button
              onClick={checkStatus}
              className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors"
            >
              检查状态
            </button>
          </div>

          {message && (
            <div className={`p-4 rounded-md ${
              status === 'success' ? 'bg-green-50 text-green-700 border border-green-200' :
              status === 'error' ? 'bg-red-50 text-red-700 border border-red-200' :
              'bg-blue-50 text-blue-700 border border-blue-200'
            }`}>
              <pre className="whitespace-pre-wrap text-sm">{message}</pre>
            </div>
          )}

          <div className="text-sm text-gray-500 space-y-2">
            <p>💡 <strong>使用说明：</strong></p>
            <ul className="list-disc list-inside space-y-1">
              <li>首次部署后需要运行数据库初始化</li>
              <li>初始化会自动创建数据库表和默认管理员用户</li>
              <li>管理员用户名: <code>admin</code></li>
              <li>管理员密码: 环境变量中的 <code>ADMIN_PASSWORD</code></li>
            </ul>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            访问 <a href="/admin" className="text-blue-600 hover:underline">/admin</a> 进入管理后台
          </p>
        </div>
      </div>
    </div>
  )
}