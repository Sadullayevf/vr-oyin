import sunTexture from '../../kosmos/img/sun.jpg'
import mercuryTexture from '../../kosmos/img/mercury.jpg'
import venusTexture from '../../kosmos/img/venus.jpg'
import earthTexture from '../../kosmos/img/earth.jpg'
import marsTexture from '../../kosmos/img/mars.jpg'
import jupiterTexture from '../../kosmos/img/jupiter.jpg'
import saturnTexture from '../../kosmos/img/saturn.jpg'
import saturnRingTexture from '../../kosmos/img/saturn ring.png'
import uranusTexture from '../../kosmos/img/uranus.jpg'
import uranusRingTexture from '../../kosmos/img/uranus ring.png'
import neptuneTexture from '../../kosmos/img/neptune.jpg'
import plutoTexture from '../../kosmos/img/pluto.jpg'
import moonTexture from '../../kosmos/img/moon.jpg'
import type { SolarSystemPlanet } from '../../data/solarSystemPlanets'

export interface RealisticPlanetSceneConfig {
  textureSrc: string
  radiusScale: number
  orbitRadius: number
  orbitSpeed: number
  rotationSpeed: number
  focusDistance: number
  moonTextureSrc?: string
  moons?: NonNullable<SolarSystemPlanet['moons']>
  ring?: {
    innerRadius: number
    outerRadius: number
    opacity: number
    textureSrc: string
  }
}

export const realisticSolarSceneSettings = {
  asteroidBelt: {
    count: 180,
    innerRadius: 86,
    outerRadius: 96,
  },
  camera: {
    far: 16000,
    fov: 42,
    near: 0.1,
    position: [-150, 150, 250] as [number, number, number],
  },
  fog: {
    color: '#02050b',
    far: 1900,
    galaxyFar: 9200,
    galaxyNear: 860,
    near: 220,
  },
  galaxy: {
    center: [-960, 120, -180] as [number, number, number],
    fullViewEnd: 4600,
    fullViewStart: 2800,
    maxZoomDistance: 5600,
    radius: 2500,
    revealEnd: 2800,
    revealStart: 1150,
    thickness: 220,
    tilt: [0.34, -0.14, -0.06] as [number, number, number],
  },
  overviewPose: {
    maxDistance: 820,
    minDistance: 72,
    position: [-150, 150, 250] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
  },
  topOverviewPose: {
    maxDistance: 900,
    minDistance: 120,
    position: [0, 360, 0.12] as [number, number, number],
    target: [0, 0, 0] as [number, number, number],
  },
  sun: {
    coronaScale: 1.16,
    haloRadius: 22,
    radius: 16,
    textureSrc: sunTexture,
  },
} as const

const realisticPlanetSceneConfig: Record<SolarSystemPlanet['id'], RealisticPlanetSceneConfig> = {
  earth: {
    focusDistance: 14.5,
    moonTextureSrc: moonTexture,
    moons: [
      {
        color: '#d9dde7',
        factsUz: [
          "Oy Yerning yagona tabiiy yo'ldoshi bo'lib, fazalari Quyosh nuri qay tarzda tushishiga qarab o'zgaradi.",
          "Oy Yer atrofida aylanayotganda to'lqinlar, tun manzarasi va ayrim tabiiy ritmlarga ta'sir ko'rsatadi.",
        ],
        focusDistance: 6.4,
        id: 'moon',
        nameUz: 'Oy',
        orbitRadius: 11,
        orbitSpeed: 0.42,
        relationUz: "Yer atrofida aylanadi va Yer bilan gravitatsion tizim hosil qiladi.",
        shortDescriptionUz:
          "Yerga eng yaqin yirik samoviy qo'shni bo'lib, sirtida ko'plab krater va tog' tizmalari bor.",
        size: 1.45,
        uiBadge: "Tabiiy yo'ldosh",
      },
    ],
    orbitRadius: 62,
    orbitSpeed: 0.3125,
    radiusScale: 6,
    rotationSpeed: 0.625,
    textureSrc: earthTexture,
  },
  jupiter: {
    focusDistance: 28,
    orbitRadius: 100,
    orbitSpeed: 0.0625,
    radiusScale: 12,
    rotationSpeed: 0.125,
    textureSrc: jupiterTexture,
  },
  mars: {
    focusDistance: 13.5,
    orbitRadius: 78,
    orbitSpeed: 0.25,
    radiusScale: 6,
    rotationSpeed: 0.5625,
    textureSrc: marsTexture,
  },
  mercury: {
    focusDistance: 9.5,
    orbitRadius: 28,
    orbitSpeed: 0.125,
    radiusScale: 3.2,
    rotationSpeed: 0.125,
    textureSrc: mercuryTexture,
  },
  neptune: {
    focusDistance: 18,
    orbitRadius: 200,
    orbitSpeed: 0.003125,
    radiusScale: 7,
    rotationSpeed: 1,
    textureSrc: neptuneTexture,
  },
  pluto: {
    focusDistance: 8.5,
    orbitRadius: 216,
    orbitSpeed: 0.0021875,
    radiusScale: 2.8,
    rotationSpeed: 0.25,
    textureSrc: plutoTexture,
  },
  saturn: {
    focusDistance: 26,
    orbitRadius: 132,
    orbitSpeed: 0.028125,
    radiusScale: 10,
    ring: {
      innerRadius: 10,
      opacity: 0.92,
      outerRadius: 20,
      textureSrc: saturnRingTexture,
    },
    rotationSpeed: 1.1875,
    textureSrc: saturnTexture,
  },
  uranus: {
    focusDistance: 18,
    orbitRadius: 176,
    orbitSpeed: 0.0125,
    radiusScale: 7,
    ring: {
      innerRadius: 7,
      opacity: 0.9,
      outerRadius: 12,
      textureSrc: uranusRingTexture,
    },
    rotationSpeed: 0.9375,
    textureSrc: uranusTexture,
  },
  venus: {
    focusDistance: 13,
    orbitRadius: 44,
    orbitSpeed: 0.46875,
    radiusScale: 5.8,
    rotationSpeed: 0.0625,
    textureSrc: venusTexture,
  },
}

export function getRealisticPlanetSceneConfig(
  planetId: SolarSystemPlanet['id'],
): RealisticPlanetSceneConfig {
  return realisticPlanetSceneConfig[planetId]
}
