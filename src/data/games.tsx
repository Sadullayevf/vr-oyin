import type { ComponentType } from 'react'
import { AnatomyLabCover, AnatomyLabGame } from '../games/vr-anatomy-lab/AnatomyLabGame'
import { HistoryMuseumCover, HistoryMuseumGame } from '../games/vr-history-museum/HistoryMuseumGame'
import { SolarSystemCover, SolarSystemGame } from '../games/vr-solar-system/SolarSystemGame'
import { TargetArenaCover, VRTargetArenaGame } from '../games/vr-target-arena/VRTargetArenaGame'

export interface GameRuntimeProps {
  onReportScore?: (score: number) => void
}

export interface GameCoverProps {
  highlighted?: boolean
}

export interface GameDefinition {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  category: string
  routePath: string
  supportsVR: boolean
  supportsDesktop: boolean
  releaseOrder: number
  statusLabel?: string
  component: ComponentType<GameRuntimeProps>
  cover: ComponentType<GameCoverProps>
}

export const games: GameDefinition[] = [
  {
    category: "Arkad o'yini",
    component: VRTargetArenaGame,
    cover: TargetArenaCover,
    description:
      "Neon uslubidagi maydonda suzuvchi nishonlarni urib, VR va kompyuter rejimida tezkor natija to'plang.",
    id: 'vr-target-arena',
    releaseOrder: 1,
    routePath: '/games/vr-target-arena',
    slug: 'vr-target-arena',
    statusLabel: 'Tayyor',
    subtitle: "Tezkor WebXR nishon mashqi",
    supportsDesktop: true,
    supportsVR: true,
    title: 'VR Nishon Arenasi',
  },
  {
    category: "Ta'limiy sarguzasht",
    component: HistoryMuseumGame,
    cover: HistoryMuseumCover,
    description:
      "Qadimgi Misr, Rim, Islomiy uyg'onish davri va Temuriylar merosi bo'ylab premium tarixiy muzey sayohati.",
    id: 'vr-history-museum',
    releaseOrder: 2,
    routePath: '/games/vr-history-museum',
    slug: 'vr-history-museum',
    statusLabel: 'Tayyor',
    subtitle: "Interaktiv tarix galereyasi",
    supportsDesktop: true,
    supportsVR: true,
    title: 'Chronicles VR: Tarix Muzeyi',
  },
  {
    category: "Kosmik ta'lim",
    component: SolarSystemGame,
    cover: SolarSystemCover,
    description:
      "Quyosh tizimidagi sayyoralarni silliq kamera uchishi, premium materiallar va VR qo'llab-quvvatlovi bilan kinematik tarzda o'rganing.",
    id: 'vr-solar-system',
    releaseOrder: 4,
    routePath: '/games/quyosh-tizimi-vr',
    slug: 'quyosh-tizimi-vr',
    statusLabel: 'Yangi',
    subtitle: "Realistik koinot observatoriyasi",
    supportsDesktop: true,
    supportsVR: true,
    title: 'Koinot sayohati: Quyosh tizimi',
  },
  {
    category: "Tibbiy ta'lim",
    component: AnatomyLabGame,
    cover: AnatomyLabCover,
    description:
      "Inson tanasining qatlamlari, ichki organlari va test rejimini o'z ichiga olgan zamonaviy VR anatomiya laboratoriyasi.",
    id: 'vr-anatomy-lab',
    releaseOrder: 3,
    routePath: '/games/vr-anatomiya-laboratoriyasi',
    slug: 'vr-anatomiya-laboratoriyasi',
    statusLabel: 'Yangi',
    subtitle: "Aniq va tushunarli organlar ko'rgazmasi",
    supportsDesktop: true,
    supportsVR: true,
    title: 'VR Anatomiya Laboratoriyasi',
  },
].sort((left, right) => left.releaseOrder - right.releaseOrder)

export function getGameBySlug(slug: string | undefined) {
  return games.find((game) => game.slug === slug)
}
