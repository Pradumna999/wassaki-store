import { getCategoryPortraits } from '@/utilities/getCategoryPortraits'
import { getCachedGlobal } from '@/utilities/getGlobals'

import './index.css'
import { HeaderClient } from './index.client'

export async function Header() {
  const [header, categories] = await Promise.all([
    getCachedGlobal('header', 1)(),
    getCategoryPortraits(),
  ])

  return <HeaderClient header={header} categories={categories} />
}
