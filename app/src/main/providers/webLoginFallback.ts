import { BrowserWindow, session } from 'electron'
import type { OnlineSource } from '../../shared/types'

export interface WebLoginConfig {
  source: OnlineSource
  title: string
  url: string
  cookieDomains: string[]
  isAuthenticated: (cookieMap: Map<string, string>) => boolean
  parent?: BrowserWindow | null
}

export interface WebLoginCapture {
  cookieHeader: string
  cookieMap: Map<string, string>
}

const CLEAN_CHROME_UA =
  process.platform === 'darwin'
    ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36'

export function openWebLoginWindow(config: WebLoginConfig): Promise<WebLoginCapture> {
  return new Promise((resolve, reject) => {
    const partition = `${process.platform === 'darwin' ? '' : 'persist:'}vinyl-login-${config.source}`
    const ses = session.fromPartition(partition)
    // Strip Electron/<ver> signature so ByteDance / Spotify / Apple anti-bot JS treats this as standard Chrome
    ses.setUserAgent(CLEAN_CHROME_UA)
    ses.webRequest.onBeforeSendHeaders((details, callback) => {
      const headers = { ...details.requestHeaders }
      headers['User-Agent'] = CLEAN_CHROME_UA
      for (const key of Object.keys(headers)) {
        const lower = key.toLowerCase()
        if (lower === 'sec-ch-ua') {
          headers[key] = '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"'
        } else if (lower === 'sec-ch-ua-full-version-list') {
          headers[key] =
            '"Chromium";v="134.0.6998.166", "Not:A-Brand";v="24.0.0.0", "Google Chrome";v="134.0.6998.166"'
        }
      }
      callback({ requestHeaders: headers })
    })

    const loginWin = new BrowserWindow({
      width: 1280,
      height: 840,
      show: false,
      resizable: true,
      maximizable: true,
      title: config.title,
      parent: config.parent ?? undefined,
      modal: false,
      autoHideMenuBar: true,
      backgroundColor: '#12151a',
      webPreferences: {
        partition,
        nodeIntegration: false,
        contextIsolation: true
      }
    })

    loginWin.webContents.setUserAgent(CLEAN_CHROME_UA)

    // Always open official web login full-screen (maximized) for clean QR / OAuth visibility
    loginWin.maximize()
    loginWin.show()

    // Keep OAuth popups inside the maximized login window so cookies are always captured
    loginWin.webContents.setWindowOpenHandler(({ url }) => {
      if (url && /^https?:\/\//i.test(url)) {
        void loginWin.loadURL(url, { userAgent: CLEAN_CHROME_UA })
      }
      return { action: 'deny' }
    })

    let settled = false
    const finish = (cb: () => void) => {
      if (settled) return
      settled = true
      clearInterval(timer)
      cb()
    }

    const normalizedSuffixes = config.cookieDomains
      .map((d) => d.replace(/^\.+/, '').toLowerCase())
      .filter(Boolean)

    const collectCookies = async (): Promise<WebLoginCapture> => {
      const cookieMap = new Map<string, string>()
      // Read ALL cookies in this isolated login partition so subdomain cookies (music.douyin.com, sso.douyin.com, etc.) are never missed
      const all = await ses.cookies.get({})
      for (const c of all) {
        const dom = String(c.domain || '')
          .replace(/^\.+/, '')
          .toLowerCase()
        if (
          normalizedSuffixes.length === 0 ||
          normalizedSuffixes.some((s) => dom === s || dom.endsWith(`.${s}`))
        ) {
          cookieMap.set(c.name, c.value)
        }
      }
      const cookieHeader = Array.from(cookieMap.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; ')
      return { cookieHeader, cookieMap }
    }

    const timer = setInterval(async () => {
      if (settled || loginWin.isDestroyed()) return
      try {
        const captured = await collectCookies()
        if (config.isAuthenticated(captured.cookieMap)) {
          finish(() => {
            if (!loginWin.isDestroyed()) loginWin.close()
            resolve(captured)
          })
        }
      } catch {
        // ignore transient errors while page navigates
      }
    }, 1200)

    loginWin.on('closed', async () => {
      if (settled) return
      try {
        const captured = await collectCookies()
        if (config.isAuthenticated(captured.cookieMap)) {
          finish(() => resolve(captured))
          return
        }
      } catch {
        // ignore
      }
      finish(() => reject(new Error('登录窗口已关闭，未检测到有效登录状态')))
    })

    // Clear stale cookies so user gets a fresh login prompt
    ses.clearStorageData({ storages: ['cookies'] }).finally(() => {
      if (!loginWin.isDestroyed()) {
        loginWin.loadURL(config.url, { userAgent: CLEAN_CHROME_UA }).catch((err) => {
          finish(() => reject(err))
        })
      }
    })
  })
}
