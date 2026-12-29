import Taro from "@tarojs/taro";

type CanvasV2 = { toDataURL: (type: string) => string };

/** 将回调式接口转为 Promise，同时捕获 Taro 返回的 Promise 异常 */
function invoke<T>(
  start: (success: (value: T) => void, fail: (error: unknown) => void) => unknown,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    try {
      const returned = start(resolve, reject);
      Promise.resolve(returned).catch(reject);
    } catch (error) {
      reject(error);
    }
  });
}

/** 把保存失败的原始错误转成用户看得懂的一句话 */
export function describeSaveError(error: unknown): string {
  const err =
    error && typeof error === "object"
      ? (error as { errNo?: number; errMsg?: string; message?: string })
      : null;
  const code = err ? err.errNo : undefined;
  if (code === 112079) {
    return "平台隐私声明还未开启相册保存能力";
  }
  if (code === 112080) {
    return "需要先同意隐私授权再保存";
  }
  if (code === 112090) {
    return "请在小程序设置里恢复授权后再保存";
  }
  if (code === 112089) {
    return "请在系统设置里允许访问相册后再保存";
  }
  if (code === 112001 || code === 112003 || code === 112099) {
    return "海报文件写入失败，请重试";
  }
  if (err && typeof err.errMsg === "string" && err.errMsg.toLowerCase().indexOf("cancel") >= 0) {
    return "已取消保存，可随时再存一次";
  }
  if (err && typeof err.message === "string" && err.message.length > 0) {
    return err.message;
  }
  return "保存失败，请稍后重试";
}

/**
 * Canvas V2 导出 PNG → base64 写入用户目录 → 保存到系统相册 → 清理临时文件。
 * 流程与官方 microapp-canvas-save-image 指南保持一致。
 */
export async function exportAndSave(canvas: CanvasV2): Promise<string> {
  const dataUrl = canvas.toDataURL("image/png");
  const prefix = "data:image/png;base64,";
  if (!dataUrl.startsWith(prefix) || dataUrl.length <= prefix.length) {
    throw new Error("海报还没有生成好");
  }
  const envInfo = Taro.getEnvInfoSync() as {
    common?: { USER_DATA_PATH?: string };
  };
  const userDataPath = envInfo && envInfo.common ? envInfo.common.USER_DATA_PATH || "" : "";
  if (!userDataPath) {
    throw new Error("缺少用户目录，无法保存海报");
  }
  const filePath = `${userDataPath}/emotion-soda-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}.png`;
  const fs = Taro.getFileSystemManager();
  let written = false;
  try {
    await invoke((success, fail) =>
      fs.writeFile({
        filePath,
        data: dataUrl.slice(prefix.length),
        encoding: "base64",
        success,
        fail,
      }),
    );
    written = true;
    await invoke((success, fail) =>
      Taro.saveImageToPhotosAlbum({ filePath, success, fail }),
    );
    return filePath;
  } finally {
    await invoke((success, fail) => fs.unlink({ filePath, success, fail })).catch(
      (error) => {
        if (written) {
          console.warn("清理导出海报失败", error);
        }
      },
    );
  }
}