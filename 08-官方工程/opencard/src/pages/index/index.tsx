import { useRef, useState } from "react";
import { Image, Text, View } from "@tarojs/components";
import { useCardTaro, useDidShow, useReady } from "@tarojs/taro";
import { navigateToMiniProgram } from "@open-dy/vibecoding-sdk-opencard/interest-card/runtime/opencard";
import { findMood, MOODS, type MoodId } from "./soda-data";
import "./index.css";

// 组件外：APP_ID 由构建阶段注入，空值不预加载。
const miniAppPreloadAppList = [APP_ID].filter((id) => id.length > 0);

export default function IndexPage() {
  const [moodId, setMoodId] = useState<MoodId>("sun");

  const taroRef = useRef<openCardTaro>();
  const miniAppReadyRef = useRef(false);
  const miniAppShownRef = useRef(false);
  const miniAppPreloadAttemptedRef = useRef(false);

  const mood = findMood(moodId);

  const tryPreloadMiniApps = () => {
    if (
      miniAppPreloadAttemptedRef.current ||
      !miniAppReadyRef.current ||
      !miniAppShownRef.current
    ) {
      return;
    }
    const taro = taroRef.current;
    if (!taro) {
      return;
    }
    miniAppPreloadAttemptedRef.current = true;
    if (miniAppPreloadAppList.length === 0) {
      return;
    }
    if (typeof taro?.preloadMiniApp !== "function") {
      return;
    }
    try {
      void Promise.resolve(
        taro.preloadMiniApp({ appList: miniAppPreloadAppList }),
      ).catch(() => undefined);
    } catch {
      // best-effort
    }
  };

  useCardTaro((taro) => {
    taroRef.current = taro;
    tryPreloadMiniApps();
  });

  useReady(() => {
    miniAppReadyRef.current = true;
    tryPreloadMiniApps();
  });

  useDidShow(() => {
    miniAppShownRef.current = true;
    tryPreloadMiniApps();
  });

  const handleOpenLanding = () => {
    const taro = taroRef.current;
    if (!taro) {
      return;
    }
    void navigateToMiniProgram(taro, {
      path: `pages/index/index?mood=${encodeURIComponent(moodId)}`,
    });
  };

  return (
    <View className="widget-root">
      <View
        className="widget-body widget-adaptive"
        __lynx_timing_flag="__lynx_timing_actual_fmp"
      >
        <View className="soda-top">
          <View className="soda-kicker">
            <View className="soda-kicker-dot" />
            <Text className="soda-kicker-text">今日特调 · 点心情换一杯</Text>
          </View>
          <Text className="soda-question">此刻，你是什么味道？</Text>
        </View>

        <View className="soda-stage">
          <View className="soda-bottle-wrap">
            <View className={"soda-halo soda-halo-" + mood.id} />
            <Image
              className="soda-bottle"
              src={mood.imageUrl}
              mode="aspectFit"
            />
          </View>

          <View className="soda-info">
            <Text className="soda-special">今日特调 · {mood.base}</Text>
            <Text className="soda-mood-title">{mood.title}</Text>
            <Text className="soda-mood-line">{mood.line}</Text>

            <View className="soda-pills">
              {MOODS.map((item) => (
                <View
                  key={item.id}
                  className={
                    item.id === mood.id
                      ? "soda-pill soda-pill-active"
                      : "soda-pill"
                  }
                  onClick={() => setMoodId(item.id)}
                >
                  <View className={"soda-pill-dot soda-dot-" + item.id} />
                  <Text className="soda-pill-text">{item.pill}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      <View className="widget-footer">
        <View className="soda-cta" onClick={handleOpenLanding}>
          <Text className="soda-cta-text">进店开酿</Text>
          <Text className="soda-cta-arrow">→</Text>
        </View>
      </View>
    </View>
  );
}