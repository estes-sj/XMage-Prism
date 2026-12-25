import { useSettings } from '../../../lib/useSettings'

/** the high-detail look of the 3D table; apart from fine.tsx, so the page can ask without loading three */
export const useFine = () => useSettings((s) => s.ui.highDetail && s.ui.animations && !s.ui.calm)
