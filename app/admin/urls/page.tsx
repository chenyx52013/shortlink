'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Search, Trash2, Edit, Eye, Copy } from 'lucide-react'

interface ShortUrl {
  id: string
  shortCode: string
  originalUrl: string
  title: string | null
  clicks: number
  createdAt: string
  isActive: boolean
  visits: Array<{
    id: string
    createdAt: string
    ipAddress: string | null
    userAgent: string | null
  }>
}

interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export default function UrlManagement() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [urls, setUrls] = useState<ShortUrl[]>([])
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated' || (session && session.user && session.user.role !== 'admin')) {
      router.push('/admin')
      return
    }

    if (session && session.user && session.user.role === 'admin') {
      fetchUrls()
    }
  }, [session, status, router, pagination.page, search])

  const fetchUrls = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(search && { search })
      })

      const response = await fetch(`/api/admin/urls?${params}`)
      if (response.ok) {
        const data = await response.json()
        setUrls(data.urls)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('获取链接列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个链接吗？此操作不可撤销。')) {
      return
    }

    try {
      const response = await fetch('/api/admin/urls', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })

      if (response.ok) {
        fetchUrls()
        alert('链接删除成功')
      } else {
        alert('删除失败')
      }
    } catch (error) {
      console.error('删除链接失败:', error)
      alert('删除失败')
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      alert('已复制到剪贴板')
    } catch (error) {
      alert('复制失败')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button 
                onClick={() => router.push('/admin/dashboard')}
                className="text-blue-600 hover:text-blue-700 mr-4"
              >
                返回仪表板
              </button>
              <span className="text-xl font-bold text-gray-900">链接管理</span>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => router.push('/')}
                className="text-blue-600 hover:text-blue-700"
              >
                创建新链接
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* 搜索栏 */}
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="搜索短码、原始URL或标题..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* 链接列表 */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {urls.map((url) => (
              <li key={url.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <Eye className="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {url.title || '无标题'}
                        </div>
                        <div className="text-sm text-gray-500">
                          <span className="font-mono">/{url.shortCode}</span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(url.createdAt).toLocaleString('zh-CN')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {url.clicks} 点击
                      </span>
                      <button
                        onClick={() => copyToClipboard(`${window.location.origin}/${url.shortCode}`)}
                        className="text-gray-400 hover:text-gray-500"
                        title="复制短链接"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(url.id)}
                        className="text-red-400 hover:text-red-500"
                        title="删除链接"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 truncate">
                      {url.originalUrl}
                    </p>
                  </div>

                  {/* 最近访问记录 */}
                  {url.visits.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs text-gray-500 mb-1">最近访问:</div>
                      <div className="space-y-1">
                        {url.visits.map((visit) => (
                          <div key={visit.id} className="text-xs text-gray-400 flex justify-between">
                            <span>{new Date(visit.createdAt).toLocaleString('zh-CN')}</span>
                            <span>{visit.ipAddress || '未知IP'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* 分页 */}
        {pagination.pages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6">
            <div className="flex-1 flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-700">
                  显示第 <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> 到{' '}
                  <span className="font-medium">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </span>{' '}
                  条，共 <span className="font-medium">{pagination.total}</span> 条结果
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page === pagination.pages}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          </div>
        )}

        {urls.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-400">
              <Eye className="mx-auto h-12 w-12" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">没有链接</h3>
              <p className="mt-1 text-sm text-gray-500">
                还没有创建任何短链接
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}