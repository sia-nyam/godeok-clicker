import React, { useCallback, useEffect, useState } from 'react'

interface ClassData {
  grade: number
  classNum: number
  clicks: number
}

interface SelectedClass {
  grade: number
  classNum: number
}

export default function App() {
  const [selectedClass, setSelectedClass] = useState<SelectedClass | null>(null)
  const [classesData, setClassesData] = useState<ClassData[]>([])
  const [coins, setCoins] = useState(0)
  const [doubleActive, setDoubleActive] = useState(false)
  const [autoActive, setAutoActive] = useState(false)

  useEffect(() => {
    const initialData: ClassData[] = []

    for (let grade = 1; grade <= 3; grade++) {
      for (let classNum = 1; classNum <= 16; classNum++) {
        initialData.push({ grade, classNum, clicks: 0 })
      }
    }

    const saved = localStorage.getItem('schoolClickerGame')

    if (saved) {
      const parsed = JSON.parse(saved)
      setClassesData(parsed.classesData || initialData)
      setCoins(parsed.coins || 0)
    } else {
      setClassesData(initialData)
    }
  }, [])

  useEffect(() => {
    if (classesData.length > 0) {
      localStorage.setItem(
        'schoolClickerGame',
        JSON.stringify({ classesData, coins })
      )
    }
  }, [classesData, coins])

  const handleClick = useCallback(() => {
    if (!selectedClass) return

    const amount = doubleActive ? 2 : 1

    setClassesData(prev =>
      prev.map(item =>
        item.grade === selectedClass.grade &&
        item.classNum === selectedClass.classNum
          ? { ...item, clicks: item.clicks + amount }
          : item
      )
    )

    setCoins(prev => prev + amount)
  }, [selectedClass, doubleActive])

  useEffect(() => {
    if (!autoActive) return

    const timer = setInterval(() => {
      handleClick()
    }, 1000)

    return () => clearInterval(timer)
  }, [autoActive, handleClick])

  const buyDouble = () => {
    if (coins < 50) return
    setCoins(prev => prev - 50)
    setDoubleActive(true)

    setTimeout(() => {
      setDoubleActive(false)
    }, 30000)
  }

  const buyAuto = () => {
    if (coins < 100) return
    setCoins(prev => prev - 100)
    setAutoActive(true)

    setTimeout(() => {
      setAutoActive(false)
    }, 30000)
  }

  const resetGame = () => {
    localStorage.removeItem('schoolClickerGame')

    const resetData: ClassData[] = []

    for (let grade = 1; grade <= 3; grade++) {
      for (let classNum = 1; classNum <= 16; classNum++) {
        resetData.push({ grade, classNum, clicks: 0 })
      }
    }

    setClassesData(resetData)
    setCoins(0)
    setSelectedClass(null)
    setDoubleActive(false)
    setAutoActive(false)
  }

  const currentClicks = selectedClass
    ? classesData.find(
        item =>
          item.grade === selectedClass.grade &&
          item.classNum === selectedClass.classNum
      )?.clicks || 0
    : 0

  const ranking = [...classesData]
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 10)

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="text-center py-6">
          <h1 className="text-4xl font-bold text-teal-900">
            학교 반 대항 클릭커 게임 🎯
          </h1>
          <p className="text-teal-700 mt-2">
            우리 반을 선택하고 클릭 수를 올려보세요
          </p>
        </header>

        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-2xl font-bold text-teal-800">
            보유 코인: {coins.toLocaleString()} 💰
          </div>

          <div className="flex justify-center gap-3 mt-4 flex-wrap">
            <button
              onClick={buyDouble}
              disabled={coins < 500 || doubleActive}
              className="px-5 py-2 rounded-lg bg-yellow-300 font-bold"
            >
              ⚡ 2배 부스터 구매 500코인
            </button>

            <button
              onClick={buyAuto}
              disabled={coins < 1000 || autoActive}
              className="px-5 py-2 rounded-lg bg-blue-300 font-bold"
            >
              🤖 자동 클릭 구매 1000코인
            </button>

            <button
              onClick={resetGame}
              className="px-5 py-2 rounded-lg bg-blue-10 text-white font-bold"
            >
              초기화
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">
                우리 반 선택
              </h2>

              {[1, 2, 3].map(grade => (
                <div key={grade} className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">{grade}학년</h3>

                  <div className="grid grid-cols-8 gap-2">
                    {Array.from({ length: 16 }, (_, index) => index + 1).map(
                      classNum => {
                        const selected =
                          selectedClass?.grade === grade &&
                          selectedClass?.classNum === classNum

                        return (
                          <button
                            key={classNum}
                            onClick={() =>
                              setSelectedClass({ grade, classNum })
                            }
                            className={`py-2 rounded-lg font-medium ${
                              selected
                                ? 'bg-teal-600 text-white'
                                : 'bg-blue-100 hover:bg-teal-100'
                            }`}
                          >
                            {classNum}반
                          </button>
                        )
                      }
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
              {selectedClass ? (
                <>
                  <h2 className="text-3xl font-bold text-teal-900">
                    {selectedClass.grade}학년 {selectedClass.classNum}반
                  </h2>

                  <div className="text-6xl font-bold text-teal-600 my-6">
                    {currentClicks.toLocaleString()}
                  </div>

                  <button
                    onClick={handleClick}
                    className="w-full py-6 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 text-white text-2xl font-bold shadow-lg"
                  >
                    클릭! 🎯
                  </button>
                </>
              ) : (
                <p className="text-blue-500 text-lg">
                  먼저 우리 반을 선택해주세요
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-blue-800 mb-4">
              실시간 TOP 10 🏆
            </h2>

            <div className="space-y-2">
              {ranking.map((item, index) => {
                const rank = index + 1

                return (
                  <div
                    key={`${item.grade}-${item.classNum}`}
                    className="flex justify-between items-center p-4 rounded-lg bg-blue-50"
                  >
                    <div className="font-bold">
                      #{rank} {item.grade}학년 {item.classNum}반
                    </div>

                    <div className="text-teal-600 font-bold">
                      {item.clicks.toLocaleString()}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}