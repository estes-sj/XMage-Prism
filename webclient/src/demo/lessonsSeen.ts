const KEY = 'xmage.lessons'
/** the lessons were taken, or turned down */
export const lessonsSeen = () => {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return true
  }
}
export const seeLessons = () => {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // offered again next time
  }
}
