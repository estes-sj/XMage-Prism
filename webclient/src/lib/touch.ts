/** no mouse: a finger cannot double-click, right-click or hold Alt */
export const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches
