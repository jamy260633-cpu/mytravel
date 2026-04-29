'use client'
import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

export default function ProjectDetail() {
  const params = useParams()
  const id = params.id
  const [project, setProject] = useState<any>(null)
  const [days, setDays] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // 1. 抓取所有資料（行程、天數、景點）
  const fetchData = async () => {
    // 抓行程主體
    const { data: pData } = await supabase.from('projects').select('*').eq('id', id).single()
    setProject(pData)

    // 抓天數以及該天底下的所有景點
    const { data: dData } = await supabase
      .from('days')
      .select('*, places(*)')
      .eq('project_id', id)
      .order('day_number', { ascending: true })
    
    if (dData) setDays(dData)
    setLoading(false)
  }

  useEffect(() => { if (id) fetchData() }, [id])

  // 2. 新增一天的邏輯
  const addDay = async () => {
    const nextDayNumber = days.length + 1
    const { error } = await supabase.from('days').insert([{ project_id: id, day_number: nextDayNumber }])
    if (!error) fetchData()
  }

  // 3. 新增景點的邏輯
  const addPlace = async (dayId: string) => {
    const name = prompt('請輸入景點名稱（例如：景福宮）：')
    if (!name) return
    const { error } = await supabase.from('places').insert([{ day_id: dayId, name: name }])
    if (!error) fetchData()
  }

  // 4. 刪除景點的邏輯 (這就是你剛才問要加在哪裡的東西)
  const deletePlace = async (placeId: string) => {
    if (!confirm('確定要刪除這個景點嗎？')) return
    const { error } = await supabase.from('places').delete().eq('id', placeId)
    if (!error) fetchData()
  }

  if (loading) return <div className="p-10 text-center text-gray-500">載入中，請稍候...</div>

  return (
    <div className="p-10 font-sans max-w-2xl mx-auto bg-gray-50 min-h-screen">
      {/* 導覽列 */}
      <Link href="/" className="text-blue-500 mb-6 inline-block font-medium hover:underline">
        ← 返回行程清單
      </Link>
      
      {/* 標題區 */}
      <div className="mb-8">
        <h1 className="text-4xl font-black text-gray-900 mb-2">{project?.name}</h1>
        <div className="h-1 w-20 bg-blue-600 rounded"></div>
      </div>

      <div className="space-y-8">
        {/* 迴圈顯示每一天 */}
        {days.map((day) => (
          <div key={day.id} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            {/* 天數標題列 */}
            <div className="bg-gray-800 px-6 py-3 flex justify-between items-center text-white">
                <h3 className="text-lg font-bold">第 {day.day_number} 天</h3>
                <button 
                    onClick={() => addPlace(day.id)}
                    className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold hover:bg-blue-500 transition"
                >
                    + 加入景點
                </button>
            </div>
            
            {/* 景點內容區 */}
            <div className="p-6">
                {day.places && day.places.length > 0 ? (
                    <ul className="space-y-2">
                        {day.places.map((place: any, idx: number) => (
                            <li key={place.id} className="flex items-center justify-between group p-3 rounded-lg hover:bg-gray-50 transition">
                                <div className="flex items-center gap-4">
                                    <div className="bg-gray-100 text-gray-500 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                                        {idx + 1}
                                    </div>
                                    <div className="text-gray-800 font-medium">
                                        {place.name}
                                    </div>
                                </div>
                                {/* 刪除按鈕：平常是透明的，滑鼠移上去才會出現 */}
                                <button 
                                    onClick={() => deletePlace(place.id)}
                                    className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all text-sm px-2 py-1"
                                >
                                    刪除
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-400 italic text-sm text-center py-4">今天還沒有安排景點喔！</p>
                )}
            </div>
          </div>
        ))}

        {/* 新增天數按鈕 */}
        <button 
          onClick={addDay}
          className="w-full py-8 border-2 border-dashed border-gray-300 text-gray-400 rounded-2xl font-bold hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all group"
        >
          <span className="text-2xl group-hover:scale-110 inline-block transition-transform">➕</span>
          <p className="mt-1">新增天數 (Day {days.length + 1})</p>
        </button>
      </div>
    </div>
  )
}