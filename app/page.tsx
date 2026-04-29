'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link' // 引入傳送門工具

export default function Home() {
  const [tripName, setTripName] = useState('')
  const [status, setStatus] = useState('')
  const [projects, setProjects] = useState<any[]>([])

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setProjects(data)
  }

  useEffect(() => { fetchProjects() }, [])

  const handleSave = async () => {
    if (!tripName) return
    setStatus('儲存中...')
    const { error } = await supabase.from('projects').insert([{ name: tripName }])
    if (error) { setStatus('失敗：' + error.message) } 
    else { setStatus('✅ 成功！'); setTripName(''); fetchProjects(); }
  }

  return (
    <div className="p-10 font-sans max-w-lg mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-blue-600">我的旅遊規劃器 ✈️</h1>
      
      <div className="bg-white shadow-md border p-6 rounded-xl mb-10">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={tripName}
            onChange={(e) => setTripName(e.target.value)}
            placeholder="例如：2026 韓國行"
            className="flex-1 p-3 border rounded-lg text-black"
          />
          <button onClick={handleSave} className="bg-blue-500 text-white px-6 py-3 rounded-lg font-bold">新增</button>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4 text-gray-800">已規劃的行程：</h2>
        <ul className="space-y-3">
          {projects.map((project) => (
            <li key={project.id}>
              {/* 這裡就是傳送門！點了會跳到 /project/識別碼 */}
              <Link href={`/project/${project.id}`} className="block p-4 border rounded-lg shadow-sm bg-gray-50 hover:bg-blue-50 transition flex justify-between items-center group">
                <span className="font-medium text-gray-800 group-hover:text-blue-600">{project.name}</span>
                <span className="text-blue-400">查看細節 →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}