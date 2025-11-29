'use client'

import { useState } from 'react'
import { Copy, Link as LinkIcon, Check, BarChart3 } from 'lucide-react'

export default function Home() {
  const [url, setUrl] = useState('')
  const [customCode, setCustomCode] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url.trim(),
          customCode: customCode.trim() || undefined,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setResult(data)
        setUrl('')
        setCustomCode('')
      } else {
        alert(data.error)
      }
    } catch (error) {
      alert('创建短链接失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    if (!result?.shortUrl) return
    
    try {
      await navigator.clipboard.writeText(result.shortUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      alert('复制失败，请手动复制链接')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <LinkIcon className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">短链系统</span>
            </div>
            <a 
              href="/admin" 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              管理后台
            </a>
          </div>
        </div>
      </nav>

      {/* 主内容 */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            专业的URL缩短服务
          </h1>
          <p className="text-xl text-gray-600">
            快速创建短链接，轻松分享和跟踪访问数据
          </p>
        </div>

        {/* 生成表单 */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                输入长链接
              </label>
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/very-long-url..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="customCode" className="block text-sm font-medium text-gray-700 mb-2">
                自定义短码 (可选)
              </label>
              <input
                type="text"
                id="customCode"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="my-custom-code"
                pattern="[A-Za-z0-9_-]+"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500 mt-1">
                仅允许字母、数字、下划线和连字符
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? '生成中...' : '生成短链接'}
            </button>
          </form>

          {/* 结果显示 */}
          {result && (
            <div className="mt-8 p-6 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Check className="h-5 w-5 text-green-600" />
                  <span className="text-green-800 font-medium">{result.message}</span>
                </div>
              </div>
              
              <div className="bg-white p-4 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">短链接</p>
                    <a 
                      href={result.shortUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-medium"
                    >
                      {result.shortUrl}
                    </a>
                  </div>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    <span>{copied ? '已复制' : '复制'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 功能特性 */}
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <LinkIcon className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">快速缩短</h3>
            <p className="text-gray-600">只需输入长链接，一键生成短链接</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <BarChart3 className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">访问统计</h3>
            <p className="text-gray-600">实时跟踪每个链接的点击次数和来源</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg text-center">
            <Copy className="h-12 w-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">易于分享</h3>
            <p className="text-gray-600">简洁的短链接，方便在各种平台分享</p>
          </div>
        </div>
      </main>
    </div>
  )
}