import { screenshotName } from './screenshot'

export const CLIP_S = 10
/** a phone cannot record its own screen from a page */
export const canClip = typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia

/** Where a clip of the moment at `at` starts: half of it before, less near either end of the game. */
export const clipStart = (at: number, last: number) => Math.max(0, Math.min(at - CLIP_S / 2, last - CLIP_S))

/**
 * Asks the browser for a picture of this tab. It shows its own question first, so only a click may call this; throws
 * when the player says no.
 */
export const askForTab = () =>
  // preferCurrentTab is Chrome's, others show their list of windows
  navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30, cursor: 'never' }, audio: true, preferCurrentTab: true } as DisplayMediaStreamOptions)

/** Records the stream until it is stopped, here or by the browser's own Stop sharing, and gives the video. */
export function record(stream: MediaStream): { stop: () => void; video: Promise<Blob> } {
  const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t))
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 })
  const parts: Blob[] = []
  const video = new Promise<Blob>((done, fail) => {
    recorder.ondataavailable = (e) => parts.push(e.data)
    recorder.onerror = () => fail(new Error('The browser stopped recording'))
    recorder.onstop = () => done(new Blob(parts, { type: recorder.mimeType }))
  })
  const stop = () => {
    if (recorder.state !== 'inactive') recorder.stop()
    stream.getTracks().forEach((t) => t.stop())
  }
  stream.getVideoTracks()[0].addEventListener('ended', stop)
  recorder.start()
  return { stop, video }
}

export function saveClip(video: Blob, turn: number | undefined) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(video)
  link.download = screenshotName(turn).replace('xmage-', 'xmage-clip-').replace('.png', video.type.includes('mp4') ? '.mp4' : '.webm')
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
