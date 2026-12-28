import Taro, { useLoad, useShareAppMessage } from '@tarojs/taro'
import { Canvas, Image, Text, View } from '@tarojs/components'
import { Button } from '@open-dy/vibecoding-sdk-taro/ui/button'
import { useEffect, useRef, useState } from 'react'
import { CustomNavSpace } from '@/components/custom-nav-space'
import {
  addBrewToArchive,
  BUBBLES,
  buildShareText,
  buildSodaResult,
  countArchiveAtlas,
  createEmptyArchive,
  findMood,
  HERO_IMAGE_URL,
  INGREDIENTS,
  isMoodId,
  MOODS,
  normalizeArchive,
  parseRecipeParam,
  pickRandomRecipe,
  STORAGE_KEY,
  TOTAL_RECIPE_COUNT,
  WALL_PRESETS,
  WINTER_INGREDIENT_IDS,
  type BrewArchive,
  type MoodId,
  type MoodItem,
  type SodaResult,
} from '@/constants/soda'
import {
  drawSodaPoster,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  type PosterCanvasNode,
} from '@/utils/soda-poster'
import { describeSaveError, exportAndSave } from '@/utils/soda-export'

type Phase = 'form' | 'result'

type WallFilter = 'all' | 'mine' | 'winter'

const WALL_FILTERS: Array<{ key: WallFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'mine', label: '我的新作' },
  { key: 'winter', label: '冬日限定' },
]

type PrivacyResult =
  | { event: 'agree'; buttonId: string }
  | { event: 'disagree' }

type PrivacyResolve = (result: PrivacyResult) => void

type PrivacyRuntime = {
  onNeedPrivacyAuthorization?: (listener: (resolve: PrivacyResolve) => void) => void
}

type CanvasQueryResult = {
  node?: PosterCanvasNode
}

function loadInitialArchive(): BrewArchive {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY)
    if (typeof raw === 'string') {
      return normalizeArchive(raw)
    }
    if (raw && typeof raw === 'object') {
      return normalizeArchive(JSON.stringify(raw))
    }
    return createEmptyArchive()
  } catch (error) {
    console.warn('读取本地汽水档案失败', error)
    return createEmptyArchive()
  }
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value)
}

function formatWallTime(ts: number): string {
  const diff = Math.max(0, Date.now() - ts)
  if (diff < 60 * 1000) {
    return '刚刚'
  }
  if (diff < 60 * 60 * 1000) {
    return `${Math.floor(diff / 60000)} 分钟前`
  }
  const date = new Date(ts)
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

export default function Index() {
  const [moodId, setMoodId] = useState<MoodId>('sun')
  const [ingIds, setIngIds] = useState<string[]>([])
  const [phase, setPhase] = useState<Phase>('form')
  const [shaking, setShaking] = useState(false)
  const [result, setResult] = useState<SodaResult | null>(null)
  const [progressOn, setProgressOn] = useState(false)
  const [heroFailed, setHeroFailed] = useState(false)
  const [archive, setArchive] = useState<BrewArchive>(() => loadInitialArchive())
  const [wallFilter, setWallFilter] = useState<WallFilter>('all')
  const [feedback, setFeedback] = useState('')
  const [posterOpen, setPosterOpen] = useState(false)
  const [posterReady, setPosterReady] = useState(false)
  const [posterError, setPosterError] = useState('')
  const [savingPoster, setSavingPoster] = useState(false)
  const [privacyVisible, setPrivacyVisible] = useState(false)

  const archiveRef = useRef<BrewArchive>(archive)
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const posterCanvasRef = useRef<PosterCanvasNode | null>(null)
  const pendingPrivacyResolves = useRef<PrivacyResolve[]>([])

  useLoad((options: Record<string, string | undefined>) => {
    const rawMood = String(options?.mood ?? '')
    if (isMoodId(rawMood)) {
      setMoodId(rawMood)
    }
    // 从朋友的分享链接进入时，带入对方这瓶的配料（仍需自己点「摇一摇开酿」）
    const sharedRecipe = parseRecipeParam(options?.recipe)
    if (sharedRecipe.length >= 2) {
      setIngIds(sharedRecipe)
    }
  })

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) {
        clearTimeout(shakeTimerRef.current)
      }
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (phase !== 'result' || !result) {
      return
    }
    const timer = setTimeout(() => setProgressOn(true), 80)
    return () => clearTimeout(timer)
  }, [phase, result])

  // 保存相册前的隐私授权弹窗：多个等待中的请求复用同一个弹窗
  useEffect(() => {
    const runtime = Taro as unknown as PrivacyRuntime
    if (typeof runtime.onNeedPrivacyAuthorization !== 'function') {
      return
    }
    runtime.onNeedPrivacyAuthorization((resolve) => {
      pendingPrivacyResolves.current.push(resolve)
      setPrivacyVisible(true)
    })
  }, [])

  // 海报弹层打开后，等待 Canvas 节点入树再绘制；节点未就绪时有限重试
  useEffect(() => {
    if (!posterOpen || !result) {
      return
    }
    let cancelled = false
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | null = null

    const draw = () => {
      if (cancelled) {
        return
      }
      const query = Taro.createSelectorQuery()
      query
        .select('#soda-poster-canvas')
        .fields({ node: true, size: true })
        .exec((res: CanvasQueryResult[] | null | undefined) => {
          if (cancelled) {
            return
          }
          const item = res && res.length > 0 ? (res[0] as CanvasQueryResult) : null
          const node = item ? item.node : undefined
          if (!node) {
            attempts += 1
            if (attempts <= 5) {
              timer = setTimeout(draw, 120)
              return
            }
            setPosterError('海报画布还没准备好，请关闭后重试')
            return
          }
          try {
            node.width = POSTER_WIDTH
            node.height = POSTER_HEIGHT
            drawSodaPoster(node, result)
            posterCanvasRef.current = node
            setPosterReady(true)
            setPosterError('')
          } catch (error) {
            console.error('绘制情绪汽水海报失败', error)
            setPosterError('海报生成失败，请关闭后重试')
          }
        })
    }

    posterCanvasRef.current = null
    setPosterReady(false)
    setPosterError('')
    timer = setTimeout(draw, 90)
    return () => {
      cancelled = true
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [posterOpen, result])

  const mood = findMood(moodId)
  const pickedCount = ingIds.length
  const canBrew = pickedCount >= 2

  const showFeedback = (text: string) => {
    setFeedback(text)
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current)
    }
    feedbackTimerRef.current = setTimeout(() => setFeedback(''), 2800)
  }

  const completeBrew = (nextMoodId: MoodId, nextIngIds: string[]) => {
    const nextResult = buildSodaResult(nextMoodId, nextIngIds)
    const prevArchive = archiveRef.current
    const isNewAtlas = !prevArchive.atlas.includes(nextResult.mood.id)
    const isNewLimited =
      nextResult.edition === 'winter' && !prevArchive.limitedAtlas.includes(nextResult.mood.id)
    const nextArchive = addBrewToArchive(prevArchive, nextResult, Date.now())
    archiveRef.current = nextArchive
    setArchive(nextArchive)
    try {
      Taro.setStorageSync(STORAGE_KEY, JSON.stringify(nextArchive))
    } catch (error) {
      console.warn('保存本地汽水档案失败', error)
    }
    setShaking(false)
    setProgressOn(false)
    setResult(nextResult)
    setPhase('result')
    void Taro.pageScrollTo({ scrollTop: 0, duration: 280 })
    showFeedback(
      isNewLimited
        ? `新点亮「${nextResult.mood.unit} · 冬日限定」图鉴 · 《${nextResult.name}》`
        : isNewAtlas
          ? `新点亮「${nextResult.mood.unit} · ${nextResult.mood.flavor}」图鉴 · 《${nextResult.name}》`
          : `第 ${nextArchive.brews} 瓶：《${nextResult.name}》`,
    )
  }

  const startBrew = (nextMoodId: MoodId, nextIngIds: string[]) => {
    setMoodId(nextMoodId)
    setIngIds(nextIngIds)
    setShaking(true)
    setProgressOn(false)
    shakeTimerRef.current = setTimeout(() => {
      completeBrew(nextMoodId, nextIngIds)
    }, 1050)
  }

  const handlePickMood = (id: MoodId) => {
    if (shaking) {
      return
    }
    setMoodId(id)
  }

  const handleToggleIngredient = (id: string) => {
    if (shaking) {
      return
    }
    if (ingIds.includes(id)) {
      setIngIds(ingIds.filter((item) => item !== id))
      return
    }
    if (ingIds.length >= 3) {
      showFeedback('最多只能加 3 种配料哦')
      return
    }
    setIngIds([...ingIds, id])
  }

  const handleShake = () => {
    if (shaking || ingIds.length < 2) {
      return
    }
    startBrew(moodId, ingIds.slice())
  }

  const handleRandomBrew = () => {
    if (shaking) {
      return
    }
    const picked = pickRandomRecipe({ moodId, ingIds })
    setPhase('form')
    setResult(null)
    setProgressOn(false)
    void Taro.pageScrollTo({ scrollTop: 0, duration: 200 })
    startBrew(picked.moodId, picked.ingIds)
  }

  const handleAgain = () => {
    if (shaking) {
      return
    }
    setPhase('form')
    setIngIds([])
    setResult(null)
    setProgressOn(false)
    void Taro.pageScrollTo({ scrollTop: 0, duration: 280 })
  }

  const handleApplyWall = (nextMoodId: MoodId, nextIngIds: string[]) => {
    if (shaking) {
      return
    }
    setMoodId(nextMoodId)
    setIngIds(nextIngIds.slice(0, 3))
    setPhase('form')
    setResult(null)
    setProgressOn(false)
    void Taro.pageScrollTo({ scrollTop: 0, duration: 280 })
    showFeedback('已照这瓶调好配方，摇一摇开酿吧')
  }

  const handleCopyShare = async () => {
    if (!result) {
      return
    }
    try {
      await Taro.setClipboardData({ data: buildShareText(result) })
      showFeedback('分享文案已复制，去发给朋友吧')
    } catch (error) {
      console.error('复制分享文案失败', error)
      showFeedback('复制失败，请打开海报保存后手动分享')
    }
  }

  const handleOpenPoster = () => {
    if (!result) {
      return
    }
    setPosterOpen(true)
  }

  const handleClosePoster = () => {
    setPosterOpen(false)
  }

  const handleSavePoster = async () => {
    if (savingPoster) {
      return
    }
    const canvas = posterCanvasRef.current
    if (!canvas || !posterReady) {
      showFeedback('海报还在生成中，稍等一下')
      return
    }
    setSavingPoster(true)
    try {
      await exportAndSave(canvas)
      showFeedback('海报已保存到相册')
    } catch (error) {
      console.error('保存情绪汽水海报失败', error)
      showFeedback(describeSaveError(error))
    } finally {
      setSavingPoster(false)
    }
  }

  const finishPrivacy = (outcome: PrivacyResult) => {
    const callbacks = pendingPrivacyResolves.current.splice(0)
    setPrivacyVisible(false)
    for (const resolve of callbacks) {
      resolve(outcome)
    }
  }

  useShareAppMessage(() => {
    if (result) {
      return {
        targetType: 2,
        path: `/pages/index/index?mood=${result.mood.id}&recipe=${result.ingredientIds.join(',')}`,
        fail: (error: unknown) => {
          console.error('分享给朋友失败', error)
        },
      }
    }
    return {
      targetType: 2,
      path: '/pages/index/index',
      fail: (error: unknown) => {
        console.error('分享给朋友失败', error)
      },
    }
  })

  const hintText = canBrew
    ? pickedCount === 3
      ? '配料齐了，摇一摇开酿！'
      : '可以开酿啦，也可以再加 1 种'
    : `再选 ${2 - pickedCount} 种配料就能开酿啦`

  const wallItems = [
    ...archive.mine.slice(0, 3).map((record) => ({
      key: `mine-${record.ts}`,
      moodId: record.moodId,
      ingIds: record.ingIds,
      result: buildSodaResult(record.moodId, record.ingIds, new Date(record.ts)),
      isMine: true,
      timeLabel: formatWallTime(record.ts),
    })),
    ...WALL_PRESETS.map((preset) => ({
      key: preset.id,
      moodId: preset.moodId,
      ingIds: preset.ingIds,
      result: buildSodaResult(preset.moodId, preset.ingIds),
      isMine: false,
      timeLabel: preset.time,
    })),
  ]

  const filteredWallItems =
    wallFilter === 'all'
      ? wallItems
      : wallFilter === 'mine'
        ? wallItems.filter((item) => item.isMine)
        : wallItems.filter((item) => item.result.edition === 'winter')

  // 图鉴卡：普通瓶 4 格 + 冬日限定瓶 4 格，共用同 4 张瓶型素材
  const renderAtlasCard = (item: MoodItem, lit: boolean, limited: boolean) => {
    const cardClass = lit
      ? (limited
          ? 'relative flex flex-1 flex-col items-center overflow-hidden rounded-2xl border border-sky-200/50 bg-sky-200/5 pb-2 pt-1.5'
          : 'relative flex flex-1 flex-col items-center overflow-hidden rounded-2xl border border-amber-200/40 bg-white/5 pb-2 pt-1.5')
      : 'relative flex flex-1 flex-col items-center overflow-hidden rounded-2xl border border-white/10 bg-white/5 pb-2 pt-1.5 opacity-50'
    return (
      <View key={`${item.id}-${limited ? 'winter' : 'daily'}`} className={cardClass}>
        {lit ? (
          <View
            className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 30%, ${item.color}, transparent 70%)`,
            }}
          />
        ) : null}
        {limited ? (
          <View className="absolute right-1 top-1 z-10 rounded-full border border-sky-200/55 bg-slate-950/70 px-1 py-0.5">
            <Text className="text-xs leading-none text-sky-100">冬</Text>
          </View>
        ) : null}
        <Image src={item.imageUrl} mode="aspectFit" className="relative h-[3.5rem] w-full" />
        <Text className="relative mt-1 block text-center text-xs leading-3 text-amber-50/90">
          {limited ? `${item.unit} · 冬日限定` : `${item.unit} · ${item.flavor}`}
        </Text>
        <Text
          className={
            lit
              ? 'relative mt-1 block text-xs tracking-widest text-amber-200/90'
              : 'relative mt-1 block text-xs tracking-widest text-amber-50/35'
          }
        >
          {lit ? '已点亮' : '未点亮'}
        </Text>
      </View>
    )
  }

  return (
    <View className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-amber-50">
      {!heroFailed && (
        <Image
          src={HERO_IMAGE_URL}
          mode="aspectFill"
          className="pointer-events-none absolute left-0 top-0 h-[26rem] w-full opacity-70"
          onError={() => setHeroFailed(true)}
        />
      )}
      <View className="pointer-events-none absolute left-0 top-0 h-[28rem] w-full bg-gradient-to-b from-slate-950/55 via-slate-950/75 to-slate-950" />

      <CustomNavSpace />

      <View className="relative z-10 flex flex-1 flex-col px-6 pb-16">
        {/* 首屏标题 */}
        <View className="mt-4 flex flex-col">
          <View className="flex flex-row items-center self-start rounded-full border border-amber-200/25 bg-slate-950/50 px-3 py-1.5">
            <View className="mr-2 h-1.5 w-1.5 rounded-full bg-amber-300" />
            <Text className="text-xs tracking-widest text-amber-100/80">今夜营业中 · 情绪汽水铺</Text>
          </View>
          <Text className="mt-4 block text-3xl font-semibold leading-tight tracking-wide text-amber-50">
            把心情，
          </Text>
          <Text className="block text-3xl font-semibold leading-tight tracking-wide text-amber-50">
            酿成一瓶汽水
          </Text>
          <Text className="mt-3 block text-sm leading-6 text-amber-50/70">
            选一种此刻的心情，添两三种喜欢的配料，轻轻摇一摇——4 种心情 × 12 种配料，共 {TOTAL_RECIPE_COUNT} 种特调，还有冬日限定彩蛋。
          </Text>
        </View>

        {/* 计数条：已酿 / 今日 / 图鉴 */}
        <View className="mt-4 flex flex-row items-center justify-between rounded-2xl border border-amber-200/20 bg-amber-100/5 px-2 py-3">
          <View className="flex flex-1 flex-row items-baseline justify-center">
            <Text className="text-xs tracking-wider text-amber-50/50">已酿</Text>
            <Text className="ml-1.5 text-lg font-semibold leading-none text-amber-100">{archive.brews}</Text>
            <Text className="ml-0.5 text-xs text-amber-50/50">瓶</Text>
          </View>
          <View className="h-4 w-px bg-white/10" />
          <View className="flex flex-1 flex-row items-baseline justify-center">
            <Text className="text-xs tracking-wider text-amber-50/50">今日</Text>
            <Text className="ml-1.5 text-lg font-semibold leading-none text-amber-100">{archive.todayCount}</Text>
            <Text className="ml-0.5 text-xs text-amber-50/50">瓶</Text>
          </View>
          <View className="h-4 w-px bg-white/10" />
          <View className="flex flex-1 flex-row items-baseline justify-center">
            <Text className="text-xs tracking-wider text-amber-50/50">图鉴</Text>
            <Text className="ml-1.5 text-lg font-semibold leading-none text-amber-100">{countArchiveAtlas(archive)}</Text>
            <Text className="ml-0.5 text-xs text-amber-50/50">/ 8</Text>
          </View>
        </View>

        {phase === 'form' && (
          <View className="mt-6 flex flex-col">
            {/* 01 选心情 */}
            <View className="flex flex-col">
              <View className="mb-2 flex flex-row items-baseline">
                <Text className="text-xs tracking-widest text-amber-300">01</Text>
                <Text className="ml-2 text-sm font-semibold tracking-wide text-amber-50">选一种心情</Text>
              </View>
              <View className="flex flex-row flex-wrap justify-between">
                {MOODS.map((item) => {
                  const active = item.id === moodId
                  return (
                    <View
                      key={item.id}
                      onClick={() => handlePickMood(item.id)}
                      className={
                        active
                          ? 'mb-2 flex w-[48.5%] flex-row items-center rounded-2xl border border-transparent bg-amber-50 px-3 py-3 shadow-lg shadow-amber-200/10'
                          : 'mb-2 flex w-[48.5%] flex-row items-center rounded-2xl border border-white/10 bg-white/5 px-3 py-3'
                      }
                    >
                      <View
                        className="mr-2.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <View className="flex flex-col">
                        <Text
                          className={
                            active
                              ? 'block text-sm font-semibold text-slate-900'
                              : 'block text-sm font-semibold text-amber-50/85'
                          }
                        >
                          {item.unit}
                        </Text>
                        <Text
                          className={
                            active
                              ? 'mt-0.5 block text-xs text-slate-700'
                              : 'mt-0.5 block text-xs text-amber-50/50'
                          }
                        >
                          {item.flavor}
                        </Text>
                      </View>
                    </View>
                  )
                })}
              </View>
            </View>

            {/* 02 添配料 */}
            <View className="mt-5 flex flex-col">
              <View className="mb-2 flex flex-row items-baseline">
                <Text className="text-xs tracking-widest text-amber-300">02</Text>
                <Text className="ml-2 text-sm font-semibold tracking-wide text-amber-50">添两三种配料</Text>
                <Text className="ml-auto text-xs text-amber-50/50">{`已选 ${pickedCount} / 3`}</Text>
              </View>
              <View className="flex flex-row flex-wrap justify-between">
                {INGREDIENTS.map((item) => {
                  const active = ingIds.includes(item.id)
                  const locked = !active && pickedCount >= 3
                  const winter = WINTER_INGREDIENT_IDS.includes(item.id)
                  return (
                    <View
                      key={item.id}
                      onClick={() => handleToggleIngredient(item.id)}
                      className={
                        (active
                          ? 'relative mb-2 w-[48.5%] rounded-2xl border border-amber-200/60 bg-amber-200/15 px-3 py-2.5 '
                          : 'relative mb-2 w-[48.5%] rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5 ') +
                        (locked ? 'opacity-40' : '')
                      }
                    >
                      <View className="flex flex-row items-center">
                        <Text
                          className={
                            active
                              ? 'block text-sm font-semibold text-amber-50'
                              : 'block text-sm font-semibold text-amber-50/80'
                          }
                        >
                          {item.word}
                        </Text>
                        {winter ? (
                          <View className="ml-1.5 rounded-full border border-sky-200/40 bg-sky-200/10 px-1.5 py-0.5">
                            <Text className="text-xs leading-none tracking-wider text-sky-100/80">冬日</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text className="mt-1 block text-xs leading-4 text-amber-50/45">{item.note}</Text>
                      {active ? (
                        <View className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-200">
                          <Text className="text-xs font-bold leading-none text-amber-950">✓</Text>
                        </View>
                      ) : null}
                    </View>
                  )
                })}
              </View>
              <Text className="mt-1 block text-xs leading-4 text-amber-200/60">
                冬日彩蛋：同时加入 3 种带「冬日」标记的配料，点亮限定款图鉴。
              </Text>
            </View>

            {/* 03 摇一摇 */}
            <View className="mt-4 flex flex-col">
              <View className="mb-1 flex flex-row items-baseline">
                <Text className="text-xs tracking-widest text-amber-300">03</Text>
                <Text className="ml-2 text-sm font-semibold tracking-wide text-amber-50">摇一摇，开酿</Text>
              </View>

              <View className="relative flex h-[16.5rem] w-full flex-col items-center justify-center overflow-hidden">
                <View
                  className="absolute h-[13rem] w-[13rem] rounded-full opacity-40 blur-2xl"
                  style={{ backgroundColor: mood.color }}
                />
                <View className={shaking ? 'absolute inset-0 soda-bubbles-boil' : 'absolute inset-0'}>
                  {BUBBLES.map((bubble, index) => (
                    <View
                      key={index}
                      className="soda-bubble"
                      style={{
                        left: bubble.left,
                        width: `${bubble.size}px`,
                        height: `${bubble.size}px`,
                        animationDuration: `${bubble.duration}s`,
                        animationDelay: `${bubble.delay}s`,
                      }}
                    />
                  ))}
                </View>
                <Image
                  key={mood.id}
                  src={mood.imageUrl}
                  mode="aspectFit"
                  className={
                    shaking
                      ? 'soda-shaking relative z-10 h-full w-[11rem]'
                      : 'relative z-10 h-full w-[11rem]'
                  }
                />
                <View className="absolute bottom-1 z-10 rounded-full border border-white/15 bg-slate-950/70 px-3 py-1">
                  <Text className="text-xs tracking-wider text-amber-100/90">{mood.title}</Text>
                </View>
              </View>

              <View
                onClick={handleShake}
                className={
                  (canBrew
                    ? 'soda-cta-bg mt-1 flex h-12 w-full flex-row items-center justify-center rounded-full '
                    : 'soda-cta-bg mt-1 flex h-12 w-full flex-row items-center justify-center rounded-full opacity-40 ') +
                  (shaking ? 'opacity-60' : '')
                }
              >
                <Text className="text-base font-bold tracking-widest text-amber-950">
                  {shaking ? '正在摇匀…' : '摇一摇开酿'}
                </Text>
              </View>
              <Text className="mt-3 block text-center text-xs text-amber-50/50">{hintText}</Text>
            </View>
          </View>
        )}

        {phase === 'result' && result ? (
          <View className="soda-result-in mt-2 flex flex-col items-center">
            <Text className="block text-xs tracking-widest text-amber-200/75">你的情绪汽水</Text>
            {result.edition === 'winter' && (
              <View className="mt-2 rounded-full border border-sky-200/50 bg-sky-200/15 px-3 py-1">
                <Text className="text-xs font-semibold tracking-widest text-sky-100">
                  冬日限定 · 隐藏配方达成
                </Text>
              </View>
            )}
            <Text className="mt-2 block text-center text-2xl font-semibold leading-snug tracking-wide text-amber-50">
              {result.nameLine1}
            </Text>
            <Text className="block text-center text-2xl font-semibold leading-snug tracking-wide text-amber-50">
              {result.nameLine2}
            </Text>

            <View className="relative mt-1 flex h-[15rem] w-full flex-row items-center justify-center">
              <View
                className="absolute h-[12.5rem] w-[12.5rem] rounded-full opacity-40 blur-2xl"
                style={{ backgroundColor: result.mood.color }}
              />
              <Image
                src={result.mood.imageUrl}
                mode="aspectFit"
                className="relative z-10 h-full w-[11rem]"
              />
              <View className="absolute right-0 top-5 z-10 rotate-3 rounded-xl border border-dashed border-amber-200/45 bg-slate-950/40 px-2.5 py-2">
                <Text className="block text-sm leading-4 text-amber-100">{result.serialCode}</Text>
                <Text className="mt-1 block text-xs tracking-widest text-amber-100/70">{result.editionLabel}</Text>
              </View>
            </View>

            <Text className="mt-1 block text-xs tracking-widest text-amber-200/70">{result.mood.title}</Text>

            {/* 配方 */}
            <View className="mt-3 flex w-full flex-row flex-wrap justify-center">
              {result.chips.map((chip, index) => (
                <View
                  key={chip}
                  className={
                    index === 0
                      ? 'mb-2 mr-2 rounded-full border border-amber-200/50 bg-amber-200/10 px-3 py-1'
                      : 'mb-2 mr-2 rounded-full border border-white/15 bg-white/5 px-3 py-1'
                  }
                >
                  <Text
                    className={
                      index === 0 ? 'text-xs text-amber-100' : 'text-xs text-amber-50/70'
                    }
                  >
                    {chip}
                  </Text>
                </View>
              ))}
            </View>

            {/* 回甘指数 / 气泡浓度 */}
            <View className="mt-3 flex w-full flex-col">
              <View className="flex w-full flex-col">
                <View className="flex flex-row items-baseline justify-between">
                  <Text className="text-xs text-amber-50/70">回甘指数</Text>
                  <Text className="text-lg font-semibold text-amber-100">{result.sweetness}</Text>
                </View>
                <View className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <View
                    className="soda-bar-fill h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-400"
                    style={{ width: `${progressOn ? result.sweetness : 0}%` }}
                  />
                </View>
              </View>
              <View className="mt-4 flex w-full flex-col">
                <View className="flex flex-row items-baseline justify-between">
                  <Text className="text-xs text-amber-50/70">气泡浓度</Text>
                  <Text className="text-lg font-semibold text-sky-100">{`${result.fizz}%`}</Text>
                </View>
                <View className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <View
                    className="soda-bar-fill h-full rounded-full bg-gradient-to-r from-sky-200 to-sky-400"
                    style={{ width: `${progressOn ? result.fizz : 0}%` }}
                  />
                </View>
              </View>
            </View>

            {/* 风味描述 */}
            <View className="mt-5 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5">
              <Text className="block text-sm leading-6 text-amber-50/80">{result.tasting}</Text>
            </View>
            <Text className="mt-3 block w-full text-sm leading-7 text-amber-100">{result.quote}</Text>
            <Text className="mt-4 block w-full text-xs tracking-wider text-amber-50/50">
              {`建议饮用时刻 · ${result.when}`}
            </Text>

            {/* 海报 / 分享 / 随机再来一瓶 */}
            <View className="mt-6 flex w-full flex-row items-center justify-between">
              <View
                onClick={handleOpenPoster}
                className="soda-cta-bg flex h-11 w-[48.5%] flex-row items-center justify-center rounded-full"
              >
                <Text className="text-sm font-bold tracking-wider text-amber-950">做成海报</Text>
              </View>
              <Button openType="share" className="soda-share-btn flex h-11 w-[48.5%] flex-row items-center justify-center rounded-full">
                <Text className="text-sm tracking-wider text-amber-100">分享给朋友</Text>
              </Button>
            </View>
            <View className="mt-2.5 flex w-full flex-row items-center justify-between">
              <View
                onClick={handleCopyShare}
                className="flex h-11 w-[48.5%] flex-row items-center justify-center rounded-full border border-amber-200/40 bg-white/5"
              >
                <Text className="text-sm tracking-wider text-amber-100">复制分享文案</Text>
              </View>
              <View
                onClick={handleRandomBrew}
                className="flex h-11 w-[48.5%] flex-row items-center justify-center rounded-full border border-amber-200/55 bg-amber-200/10"
              >
                <Text className="text-sm tracking-wider text-amber-100">再摇一瓶</Text>
              </View>
            </View>
            <View
              onClick={handleAgain}
              className="mt-2.5 flex h-10 w-full flex-row items-center justify-center rounded-full border border-white/10 bg-white/5"
            >
              <Text className="text-sm tracking-widest text-amber-100/75">自己再调一瓶</Text>
            </View>
            <View className="mt-3 flex min-h-[1.125rem] w-full items-center justify-center">
              {feedback ? (
                <Text className="text-center text-xs leading-4 text-amber-200/85">{feedback}</Text>
              ) : (
                <Text className="text-center text-xs tracking-wider text-amber-50/40">
                  情绪也有保质期，建议今天喝完。
                </Text>
              )}
            </View>
          </View>
        ) : null}

        {/* 汽水图鉴 */}
        <View className="mt-8 flex flex-col border-t border-white/10 pt-5">
          <View className="flex flex-row items-end justify-between">
            <View className="flex flex-col">
              <Text className="text-base font-semibold tracking-wide text-amber-50">汽水图鉴</Text>
              <Text className="mt-1 block text-xs leading-4 text-amber-50/45">
                每酿一种心情点亮普通瓶，集齐 3 种冬日配料点亮限定瓶
              </Text>
            </View>
            <Text className="text-xs tracking-wider text-amber-100/80">{`${countArchiveAtlas(archive)} / 8`}</Text>
          </View>
          <View className="mt-3 flex w-full flex-row gap-2">
            {MOODS.map((item) => renderAtlasCard(item, archive.atlas.includes(item.id), false))}
          </View>
          <View className="mt-2 flex w-full flex-row gap-2">
            {MOODS.map((item) => renderAtlasCard(item, archive.limitedAtlas.includes(item.id), true))}
          </View>
        </View>

        {/* 今日汽水墙 */}
        <View className="mt-7 flex flex-col">
          <View className="flex flex-row items-end justify-between">
            <View className="flex flex-col">
              <Text className="text-base font-semibold tracking-wide text-amber-50">今日汽水墙</Text>
              <Text className="mt-1 block text-xs leading-4 text-amber-50/45">
                看看今天大家酿了什么，点一下照这瓶调
              </Text>
            </View>
            <Text className="text-xs tracking-wider text-amber-100/80">{`${filteredWallItems.length} 瓶`}</Text>
          </View>
          <View className="mt-3 flex flex-row items-center self-start rounded-full border border-white/10 bg-white/5 p-0.5">
            {WALL_FILTERS.map((filter) => {
              const active = filter.key === wallFilter
              return (
                <View
                  key={filter.key}
                  data-wall-filter={filter.key}
                  onClick={() => setWallFilter(filter.key)}
                  className={
                    active
                      ? 'rounded-full bg-amber-200 px-3 py-1.5'
                      : 'rounded-full px-3 py-1.5'
                  }
                >
                  <Text
                    className={
                      active
                        ? 'text-xs font-semibold text-amber-950'
                        : 'text-xs text-amber-50/65'
                    }
                  >
                    {filter.label}
                  </Text>
                </View>
              )
            })}
          </View>
          <View className="mt-3 flex flex-col">
            {filteredWallItems.length === 0 && (
              <View className="flex w-full items-center justify-center rounded-2xl border border-dashed border-amber-200/20 bg-white/5 px-4 py-5">
                <Text className="text-xs leading-5 text-amber-50/45">还没有符合条件的汽水</Text>
              </View>
            )}
            {filteredWallItems.map((item) => (
              <View
                key={item.key}
                className={
                  item.isMine
                    ? 'mb-2.5 flex flex-col rounded-2xl border border-amber-200/40 bg-amber-100/10 px-3.5 py-3'
                    : 'mb-2.5 flex flex-col rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3'
                }
              >
                <View className="flex flex-row items-center justify-between">
                  <View
                    className={
                      item.isMine
                        ? 'rounded-full bg-amber-200 px-2 py-0.5'
                        : 'rounded-full bg-white/10 px-2 py-0.5'
                    }
                  >
                    <Text
                      className={
                        item.isMine
                          ? 'text-xs font-semibold tracking-wider text-amber-950'
                          : 'text-xs tracking-wider text-amber-50/55'
                      }
                    >
                      {(item.isMine ? '我的新作' : '路人特调') +
                        (item.result.edition === 'winter' ? ' · 冬日限定' : '')}
                    </Text>
                  </View>
                  <Text className="text-xs text-amber-50/40">{item.timeLabel}</Text>
                </View>
                <Text className="mt-2 block text-base font-semibold leading-5 text-amber-50">
                  {`《${item.result.name}》`}
                </Text>
                <Text className="mt-1 block text-xs leading-4 text-amber-200/65">
                  {`${item.result.mood.unit} · ${item.result.mood.flavor} ＋ ${item.result.ingredientWords.join(' ＋ ')}`}
                </Text>
                <Text className="mt-1.5 block text-xs leading-5 text-amber-50/70">{item.result.quote}</Text>
                <View className="mt-2 flex flex-row items-center justify-between">
                  <Text className="text-xs tracking-wide text-amber-200/55">
                    {item.result.serialCode}
                  </Text>
                  <View
                    onClick={() => handleApplyWall(item.moodId, item.ingIds)}
                    className="rounded-full border border-amber-200/40 bg-amber-200/10 px-3 py-1"
                  >
                    <Text className="text-xs text-amber-100">照这瓶调 →</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* 合规声明 */}
        <View className="mt-5 border-t border-dashed border-white/10 pt-4">
          <Text className="block text-center text-xs leading-5 tracking-wide text-amber-50/35">
            仅供娱乐 · 本页汽水是情绪主题的创意互动，不添加真实配料，也不构成饮食、健康或医疗建议。
          </Text>
        </View>
      </View>

      {/* 海报弹层：Canvas 在弹层内完成绘制并直接保存到相册 */}
      {posterOpen && result ? (
        <View className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 px-4 py-6">
          <View className="flex w-full max-w-[24rem] flex-col rounded-3xl border border-amber-200/25 bg-slate-900/95 px-3 pb-4 pt-4">
            <View className="flex flex-row items-center justify-between">
              <Text className="text-xs tracking-widest text-amber-100/80">
                {result.edition === 'winter' ? '冬日特调 · 票根海报' : '今日特调 · 票根海报'}
              </Text>
              <View
                onClick={handleClosePoster}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1"
              >
                <Text className="text-xs text-amber-50/70">关闭</Text>
              </View>
            </View>
            <View className="relative mt-3 flex w-full items-center justify-center">
              <Canvas
                type="2d"
                id="soda-poster-canvas"
                className="h-[26.4rem] w-[16.5rem] rounded-2xl"
              />
              {posterError ? (
                <View className="absolute inset-0 flex items-center justify-center rounded-2xl bg-slate-950/80 px-4">
                  <Text className="text-center text-xs leading-5 text-amber-100/80">{posterError}</Text>
                </View>
              ) : null}
            </View>
            <View
              onClick={handleSavePoster}
              className={
                (savingPoster
                  ? 'soda-cta-bg mt-3 flex h-11 w-full flex-row items-center justify-center rounded-full opacity-60 '
                  : 'soda-cta-bg mt-3 flex h-11 w-full flex-row items-center justify-center rounded-full ') +
                (posterReady ? '' : ' opacity-50')
              }
            >
              <Text className="text-sm font-bold tracking-widest text-amber-950">
                {savingPoster ? '正在保存…' : '保存到相册'}
              </Text>
            </View>
            {feedback ? (
              <Text className="mt-2 block text-center text-xs leading-4 text-amber-200/90">{feedback}</Text>
            ) : (
              <Text className="mt-2 block text-center text-xs leading-4 text-amber-50/40">
                保存的是刚生成的票根海报，不会读取或上传你的其他照片
              </Text>
            )}
          </View>
        </View>
      ) : null}

      {/* 隐私授权弹层：保存到相册被隐私接口拦截时出现 */}
      {privacyVisible ? (
        <View className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/90 px-8">
          <View className="flex w-full max-w-[22rem] flex-col rounded-3xl border border-amber-200/25 bg-slate-900 px-5 py-5">
            <Text className="block text-base font-semibold text-amber-50">保存海报需要相册权限</Text>
            <Text className="mt-2 block text-xs leading-5 text-amber-50/65">
              同意后，我们会把你刚生成的汽水票根海报保存到系统相册，不会读取或上传你的其他照片。
            </Text>
            <View className="mt-4 flex w-full flex-row">
              <View
                onClick={() => finishPrivacy({ event: 'disagree' })}
                className="mr-2 flex h-10 flex-1 flex-row items-center justify-center rounded-full border border-white/15 bg-white/5"
              >
                <Text className="text-xs text-amber-50/70">暂不授权</Text>
              </View>
              <Button
                id="soda-privacy-agree"
                openType="agreePrivacyAuthorization"
                onAgreePrivacyAuthorization={() =>
                  finishPrivacy({ event: 'agree', buttonId: 'soda-privacy-agree' })
                }
                className="soda-privacy-btn flex h-10 flex-1 flex-row items-center justify-center rounded-full"
              >
                <Text className="text-xs font-semibold text-amber-950">同意并继续</Text>
              </Button>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  )
}