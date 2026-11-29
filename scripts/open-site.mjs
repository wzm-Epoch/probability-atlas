import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { preview } from 'vite'

const host = '127.0.0.1'
const port = 4176
const url = 'http://' + host + ':' + port + '/'

async function isRunning() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(900) })
    return response.ok && (await response.text()).includes('<title>概率图谱 · 考研数学一</title>')
  } catch {
    return false
  }
}

try {
  if (!(await isRunning())) {
    if (!existsSync(new URL('../dist/index.html', import.meta.url))) {
      throw new Error('请先在项目目录运行 npm.cmd run build。')
    }
    await preview({ preview: { host, port, strictPort: true } })
  }

  console.log('概率图谱  ' + url)
  console.log('浏览时请保留启动网站的命令窗口。')
  const browser = spawn('explorer.exe', [url], { stdio: 'ignore', windowsHide: true })
  browser.on('error', () => console.log('请复制上方地址到浏览器。'))
} catch (error) {
  console.error('无法打开概率图谱。' + error.message)
  process.exitCode = 1
}
