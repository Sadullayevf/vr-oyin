export type PlanetFamily = 'rocky' | 'gas-giant' | 'ice-giant' | 'dwarf-planet'

export type PlanetTextureVariant =
  | 'rocky'
  | 'cloudy'
  | 'earth'
  | 'dust'
  | 'banded'
  | 'icy'
  | 'deep'

export interface PlanetVisualConfig {
  textureVariant: PlanetTextureVariant
  baseColor: string
  accentColor: string
  atmosphereColor?: string
  secondaryColor?: string
  cloudColor?: string
  emissiveColor?: string
  surfaceColors: string[]
}

export interface PlanetRingConfig {
  color: string
  innerRadius: number
  outerRadius: number
  opacity: number
}

export interface PlanetMoonConfig {
  id: string
  nameUz: string
  shortDescriptionUz: string
  factsUz: string[]
  focusDistance: number
  size: number
  orbitRadius: number
  orbitSpeed: number
  color: string
  relationUz: string
  uiBadge?: string
}

export interface SolarSystemPlanet {
  id: string
  slug: string
  nameUz: string
  nameEn: string
  orderFromSun: number
  type: PlanetFamily
  shortDescriptionUz: string
  factsUz: string[]
  radiusScale: number
  orbitRadius: number
  rotationSpeed: number
  orbitSpeed: number
  initialAngle: number
  focusDistance: number
  tilt: number
  hasRings: boolean
  isBonusObject?: boolean
  uiBadge?: string
  visual: PlanetVisualConfig
  ring?: PlanetRingConfig
  moons?: PlanetMoonConfig[]
}

const solarSystemPlanetCatalog = [
  {
    factsUz: [
      "Quyoshga eng yaqin sayyora bo'lgani uchun harorati keskin o'zgaradi.",
      "Atmosferasi juda yupqa bo'lgani sababli uning yuzasi ko'plab kraterlar bilan qoplangan.",
    ],
    focusDistance: 3.5,
    hasRings: false,
    id: 'mercury',
    initialAngle: 0.45,
    nameEn: 'Mercury',
    nameUz: 'Merkuriy',
    orbitRadius: 8,
    orbitSpeed: 0.26,
    orderFromSun: 1,
    radiusScale: 0.62,
    rotationSpeed: 0.22,
    shortDescriptionUz:
      "Qora-kulrang, toshli va qadimiy izlar bilan qoplangan eng ichki sayyora.",
    slug: 'mercury',
    tilt: 0.03,
    type: 'rocky',
    uiBadge: 'Issiq zona',
    visual: {
      accentColor: '#d9c6ab',
      baseColor: '#87786b',
      emissiveColor: '#4b4037',
      secondaryColor: '#67584b',
      surfaceColors: ['#6e6054', '#918171', '#544940', '#b1a08c'],
      textureVariant: 'rocky',
    },
  },
  {
    factsUz: [
      "Qalin karbonat angidrid atmosferasi issiqlikni kuchli ushlab qoladi.",
      "Yuzasi bulutlar ortida yashiringan bo'lsa-da, u vulqonli va o'ta issiq dunyo hisoblanadi.",
    ],
    focusDistance: 4.2,
    hasRings: false,
    id: 'venus',
    initialAngle: 1.2,
    nameEn: 'Venus',
    nameUz: 'Venera',
    orbitRadius: 12,
    orbitSpeed: 0.21,
    orderFromSun: 2,
    radiusScale: 0.94,
    rotationSpeed: 0.12,
    shortDescriptionUz:
      "Zardek issiq, tumanli va zich bulut qatlamlari bilan o'ralgan qo'shni sayyora.",
    slug: 'venus',
    tilt: 0.09,
    type: 'rocky',
    uiBadge: 'Bulutli',
    visual: {
      accentColor: '#f7d2a1',
      atmosphereColor: '#ffca8a',
      baseColor: '#b9854f',
      cloudColor: '#f7d8ab',
      emissiveColor: '#7b522d',
      secondaryColor: '#c6a06f',
      surfaceColors: ['#8d623b', '#b67d42', '#d9b178', '#f1d19a'],
      textureVariant: 'cloudy',
    },
  },
  {
    factsUz: [
      "Suyuq suv okeanlari va faol atmosfera Yerga noyob ko'rinish beradi.",
      "Oy uning tabiiy yo'ldoshi bo'lib, fasllar va to'lqinlarga ta'sir qiladi.",
    ],
    focusDistance: 4.4,
    hasRings: false,
    id: 'earth',
    initialAngle: 2.35,
    moons: [
      {
        color: '#d9dde7',
        factsUz: [
          "Oy Yerning yagona tabiiy yo'ldoshi bo'lib, fazalari Quyosh va Yerga nisbatan holatiga bog'liq.",
          "Uning tortish kuchi Yer okeanlaridagi to'lqinlarga va tun yorug'ligiga sezilarli ta'sir ko'rsatadi.",
        ],
        focusDistance: 1.7,
        id: 'moon',
        nameUz: 'Oy',
        orbitRadius: 2.1,
        orbitSpeed: 0.9,
        relationUz: "Yer atrofida aylanadi va Yerning tabiiy yo'ldoshi hisoblanadi.",
        shortDescriptionUz:
          "Yer bilan gravitatsion bog'langan, kraterlarga boy toshli tabiiy yo'ldosh.",
        size: 0.24,
        uiBadge: "Tabiiy yo'ldosh",
      },
    ],
    nameEn: 'Earth',
    nameUz: 'Yer',
    orbitRadius: 17,
    orbitSpeed: 0.17,
    orderFromSun: 3,
    radiusScale: 1,
    rotationSpeed: 0.5,
    shortDescriptionUz:
      "Moviy okeanlar, quruqliklar va oq bulut qatlamlari bilan ajralib turadigan hayot makoni.",
    slug: 'earth',
    tilt: 0.41,
    type: 'rocky',
    uiBadge: 'Hayot makoni',
    visual: {
      accentColor: '#81cfff',
      atmosphereColor: '#89d7ff',
      baseColor: '#245f95',
      cloudColor: '#ffffff',
      emissiveColor: '#10355a',
      secondaryColor: '#3cb57a',
      surfaceColors: ['#1d4f86', '#2b7cb2', '#3c9f65', '#e5dfb0'],
      textureVariant: 'earth',
    },
  },
  {
    factsUz: [
      "Temir oksidi tufayli sirtiga qizg'ish rang kiradi.",
      "Qadimda undan suv oqimlari o'tganiga oid kuchli geologik izlar mavjud.",
    ],
    focusDistance: 3.8,
    hasRings: false,
    id: 'mars',
    initialAngle: 0.8,
    nameEn: 'Mars',
    nameUz: 'Mars',
    orbitRadius: 22,
    orbitSpeed: 0.13,
    orderFromSun: 4,
    radiusScale: 0.76,
    rotationSpeed: 0.42,
    shortDescriptionUz:
      "Changli, sovuq va qizil-jigarrang tusga ega tadqiqotlar uchun mashhur sayyora.",
    slug: 'mars',
    tilt: 0.26,
    type: 'rocky',
    uiBadge: 'Qizil sayyora',
    visual: {
      accentColor: '#ffad7f',
      atmosphereColor: '#ff8d6d',
      baseColor: '#8a4d37',
      emissiveColor: '#572d20',
      secondaryColor: '#c3774b',
      surfaceColors: ['#7a442f', '#964f35', '#bf6d47', '#d79a6d'],
      textureVariant: 'dust',
    },
  },
  {
    factsUz: [
      "Quyosh tizimidagi eng katta sayyora bo'lib, asosan vodorod va geliydan tashkil topgan.",
      "Buyuk Qizil Dog' deb ataladigan ulkan bo'roni yuzlab yillar davomida kuzatilgan.",
    ],
    focusDistance: 8.6,
    hasRings: false,
    id: 'jupiter',
    initialAngle: 2.9,
    nameEn: 'Jupiter',
    nameUz: 'Yupiter',
    orbitRadius: 32,
    orbitSpeed: 0.08,
    orderFromSun: 5,
    radiusScale: 2.9,
    rotationSpeed: 0.78,
    shortDescriptionUz:
      "Keng bulut kamarlariga va ulkan bo'ronlarga ega kuchli gaz giganti.",
    slug: 'jupiter',
    tilt: 0.08,
    type: 'gas-giant',
    uiBadge: 'Gaz giganti',
    visual: {
      accentColor: '#ffd5b4',
      atmosphereColor: '#ffcfb1',
      baseColor: '#b98563',
      emissiveColor: '#6f4c36',
      secondaryColor: '#edb27f',
      surfaceColors: ['#f0d1b2', '#b97c50', '#8f583b', '#f2bc8d', '#d8a37b'],
      textureVariant: 'banded',
    },
  },
  {
    factsUz: [
      "Muz zarralari va toshlardan iborat halqalari uni juda mashhur qiladi.",
      "Uning zichligi suvnikidan ham kichik bo'lgani uchun juda yengil gaz giganti sifatida tanilgan.",
    ],
    focusDistance: 8,
    hasRings: true,
    id: 'saturn',
    initialAngle: 1.75,
    nameEn: 'Saturn',
    nameUz: 'Saturn',
    orbitRadius: 43,
    orbitSpeed: 0.05,
    orderFromSun: 6,
    radiusScale: 2.45,
    ring: {
      color: '#decaa0',
      innerRadius: 3.4,
      opacity: 0.88,
      outerRadius: 5.6,
    },
    rotationSpeed: 0.7,
    shortDescriptionUz:
      "Nozik halqalari va oltin tusli bulutlari bilan tanilgan nafis gaz giganti.",
    slug: 'saturn',
    tilt: 0.47,
    type: 'gas-giant',
    uiBadge: 'Halqali',
    visual: {
      accentColor: '#ffe4b1',
      atmosphereColor: '#ffe0a4',
      baseColor: '#bca06b',
      emissiveColor: '#705a2b',
      secondaryColor: '#d5bb7e',
      surfaceColors: ['#d8c08a', '#b79556', '#e7d09b', '#95754d', '#f0dba9'],
      textureVariant: 'banded',
    },
  },
  {
    factsUz: [
      "O'qining keskin og'ishi sababli deyarli yonbosh holatda aylanadi.",
      "U muz giganti bo'lib, atmosferasida metan ko'p bo'lgani uchun rangida ko'kimtir tus bor.",
    ],
    focusDistance: 5.5,
    hasRings: false,
    id: 'uranus',
    initialAngle: 0.22,
    nameEn: 'Uranus',
    nameUz: 'Uran',
    orbitRadius: 55,
    orbitSpeed: 0.034,
    orderFromSun: 7,
    radiusScale: 1.62,
    rotationSpeed: 0.46,
    shortDescriptionUz:
      "Och ko'kimtir, sokin va muzli atmosfera qatlamlariga ega uzoq gigant sayyora.",
    slug: 'uranus',
    tilt: 1.38,
    type: 'ice-giant',
    uiBadge: 'Muz giganti',
    visual: {
      accentColor: '#b7fff6',
      atmosphereColor: '#9eeff1',
      baseColor: '#79bfc5',
      emissiveColor: '#2d6268',
      secondaryColor: '#b7f0eb',
      surfaceColors: ['#99d8d8', '#7bb8c0', '#a8ede5', '#d8ffff'],
      textureVariant: 'icy',
    },
  },
  {
    factsUz: [
      "Chuqur ko'k rangi atmosferadagi metan tufayli yuzaga keladi.",
      "Uning shamollari Quyosh tizimidagi eng tez shamollar qatoriga kiradi.",
    ],
    focusDistance: 5.8,
    hasRings: false,
    id: 'neptune',
    initialAngle: 2.18,
    nameEn: 'Neptune',
    nameUz: 'Neptun',
    orbitRadius: 67,
    orbitSpeed: 0.026,
    orderFromSun: 8,
    radiusScale: 1.56,
    rotationSpeed: 0.5,
    shortDescriptionUz:
      "Sovuq, chuqur ko'k va kuchli shamollari bilan mashhur eng tashqi asosiy sayyora.",
    slug: 'neptune',
    tilt: 0.5,
    type: 'ice-giant',
    uiBadge: 'Eng uzoq',
    visual: {
      accentColor: '#7fb4ff',
      atmosphereColor: '#6d93ff',
      baseColor: '#21489b',
      emissiveColor: '#143067',
      secondaryColor: '#4f83d8',
      surfaceColors: ['#1d3f86', '#2f5fc2', '#417add', '#85b2ff'],
      textureVariant: 'deep',
    },
  },
  {
    factsUz: [
      "Pluton asosiy sakkiz sayyora safiga kirmaydi va mitti sayyora sifatida tasniflanadi.",
      "U Quyosh tizimining tashqi qismidagi Kuiper kamariga yaqin hududda aylanadi.",
    ],
    focusDistance: 2.8,
    hasRings: false,
    id: 'pluto',
    initialAngle: 1.45,
    isBonusObject: true,
    nameEn: 'Pluto',
    nameUz: 'Pluton',
    orbitRadius: 78,
    orbitSpeed: 0.018,
    orderFromSun: 9,
    radiusScale: 0.38,
    rotationSpeed: 0.18,
    shortDescriptionUz:
      "Bonus obyekt sifatida qo'shilgan, muz va toshlardan iborat mitti sayyora.",
    slug: 'pluto',
    tilt: 0.24,
    type: 'dwarf-planet',
    uiBadge: 'Bonus obyekt',
    visual: {
      accentColor: '#f9efe2',
      baseColor: '#978270',
      emissiveColor: '#594b40',
      secondaryColor: '#cfb49b',
      surfaceColors: ['#826f5d', '#aa9582', '#d7c4b3', '#675547'],
      textureVariant: 'rocky',
    },
  },
 ] satisfies SolarSystemPlanet[]

export const solarSystemPlanets: SolarSystemPlanet[] = [...solarSystemPlanetCatalog].sort(
  (left, right) => left.orderFromSun - right.orderFromSun,
)

export const primarySolarSystemPlanets = solarSystemPlanets.filter((planet) => !planet.isBonusObject)
