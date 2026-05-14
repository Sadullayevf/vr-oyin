export interface MuseumArtifact {
  id: string
  name: string
  label: string
  summary: string
  detail: string
  variant: 'arch' | 'astrolabe' | 'bust' | 'globe' | 'jar' | 'manuscript' | 'minaret' | 'tablet'
  position: [number, number, number]
  scale: number
}

export interface MuseumQuizOption {
  id: string
  text: string
}

export interface MuseumQuizQuestion {
  id: string
  prompt: string
  options: MuseumQuizOption[]
  correctOptionId: string
  explanation: string
}

export interface MuseumExhibit {
  id: string
  slug: string
  title: string
  period: string
  shortDescription: string
  themeColor: string
  accentColor: string
  zonePosition: [number, number, number]
  facts: string[]
  artifacts: MuseumArtifact[]
  quiz: MuseumQuizQuestion
  completionRewardText: string
}

export const museumExhibits: MuseumExhibit[] = [
  {
    accentColor: '#f9cf7b',
    artifacts: [
      {
        detail:
          "Ma'bad devorlari va papiruslar ierogliflarni diniy, siyosiy va boshqaruv yozuvi sifatida saqlab qolgan.",
        id: 'egypt-tablet',
        label: 'Ieroglif lavhasi',
        name: 'Tosh yozuv paneli',
        position: [-0.95, 1.15, 0.4],
        scale: 0.92,
        summary: "Ierogliflar hukmdorlar, marosimlar va tarixiy voqealarni yozib qoldirgan.",
        variant: 'tablet',
      },
      {
        detail:
          "Kanopik idishlar mumiyolash jarayonida organlarni saqlash uchun ishlatilgan va keyingi hayot haqidagi qarashlarni aks ettirgan.",
        id: 'egypt-jar',
        label: 'Kanopik idish',
        name: 'Dafn marosimi idishi',
        position: [0.05, 1.05, -0.25],
        scale: 0.82,
        summary: "Dafn buyumlari qadimgi misrliklarning oxiratga bo'lgan ishonchini ko'rsatadi.",
        variant: 'jar',
      },
      {
        detail:
          "Kichik obelisk namunasi ma'badlar oldidagi ulkan tosh ustunlarning ramziy ma'nosini eslatadi.",
        id: 'egypt-obelisk',
        label: 'Mini obelisk',
        name: "Ma'bad belgisi",
        position: [1, 1.35, 0.25],
        scale: 1.05,
        summary: "Obelisklar hokimiyat, quyosh va muqaddas makon g'oyalarini ifodalagan.",
        variant: 'minaret',
      },
    ],
    completionRewardText: "Siz 'Nil bilimdoni' yorlig'ining bir qismini oldingiz.",
    facts: [
      "Qadimgi Misr Nil daryosi atrofida rivojlandi va daryoning toshqinlari dehqonchilikni ta'minladi.",
      "Ieroglif yozuvi tasvir, tovush va ramzlarni birlashtirgan murakkab tizim edi.",
      "Qabr san'ati va marosim buyumlari tartib hamda keyingi hayotga bo'lgan ishonchni ko'rsatadi.",
    ],
    id: 'egypt',
    period: 'mil. avv. taxminan 3100 - 30',
    quiz: {
      correctOptionId: 'egypt-a',
      explanation:
        "Nil daryosi sug'orish, savdo va yashash hududlari uchun asos bo'lib, Misr sivilizatsiyasining tayanchi bo'lgan.",
      id: 'egypt-quiz',
      options: [
        { id: 'egypt-a', text: 'Nil daryosi' },
        { id: 'egypt-b', text: "O'rta yer dengizi" },
        { id: 'egypt-c', text: "Ipak yo'li" },
      ],
      prompt: "Qadimgi Misr dehqonchiligi va aholi joylashuvi uchun eng muhim tabiiy omil qaysi edi?",
    },
    shortDescription:
      "Eng qadimgi sivilizatsiyalardan birida ramzlar, marosim buyumlari va daryo atrofidagi hayotni kashf eting.",
    slug: 'ancient-egypt',
    themeColor: '#7a5128',
    title: 'Qadimgi Misr',
    zonePosition: [-6.5, 0, -6],
  },
  {
    accentColor: '#ffb27f',
    artifacts: [
      {
        detail:
          "Rim portret haykallari fuqaroning mavqei, nasabnomasi va jamoatdagi o'rnini ta'kidlagan.",
        id: 'rome-bust',
        label: 'Marmar byust',
        name: 'Fuqaro portreti',
        position: [-1.05, 1.2, 0.2],
        scale: 0.9,
        summary: "Haykaltaroshlik siyosiy xotira va jamoat obrazini shakllantirishga xizmat qilgan.",
        variant: 'bust',
      },
      {
        detail:
          "Yo'l ustunlari Rimning uzoq hududlar bilan aloqa qilishini, savdo va harbiy yurishlarni boshqarishini yengillashtirgan.",
        id: 'rome-milestone',
        label: "Yo'l belgisi",
        name: 'Masofa ustuni',
        position: [0, 1.25, -0.25],
        scale: 0.98,
        summary: "Rim yo'llari qo'shinlar, tovarlar va axborot harakatini tezlashtirgan.",
        variant: 'minaret',
      },
      {
        detail:
          "Arklar ko'priklar va darvozalarni ko'tarish bilan birga, muhandislik yutug'ining ramziga aylangan.",
        id: 'rome-arch',
        label: 'Zafar arkasi',
        name: "G'alaba darvozasi",
        position: [1.05, 1.15, 0.3],
        scale: 1,
        summary: "Rim me'morchiligi kuchli muhandislik va imperiya timsollarini birlashtirgan.",
        variant: 'arch',
      },
    ],
    completionRewardText: "Siz 'Forum strategiyasi' yorlig'ining bir qismini oldingiz.",
    facts: [
      "Rim muhandislari mustahkam yo'llar, akveduklar va jamoat binolarini keng hududlarga yoygan.",
      "Huquq, fuqarolik va jamoat hayoti Rim siyosiy madaniyatining markazida turgan.",
      "Rim ko'plab xalqlardan g'oyalarni qabul qilib, ularni o'z tizimlariga singdirgan.",
    ],
    id: 'rome',
    period: "mil. avv. 753 - milodiy 476 g'arbiy qismda",
    quiz: {
      correctOptionId: 'rome-c',
      explanation:
        "Rim ayniqsa yo'llar, arklar va akveduklar bilan mashhur bo'lib, ular imperiyani bog'lab turishga yordam bergan.",
      id: 'rome-quiz',
      options: [
        { id: 'rome-a', text: 'Suzuvchi kompas flotlari' },
        { id: 'rome-b', text: 'Qog\'oz bosma mashinalari' },
        { id: 'rome-c', text: "Yo'llar, arklar va akveduklar" },
      ],
      prompt: "Qaysi birikma Rim muhandislik qudratini eng yaxshi ifodalaydi?",
    },
    shortDescription:
      "Yo'llar, qonunlar va jamoat inshootlari orqali qurilgan imperiyaning boshqaruv va muhandislik merosini o'rganing.",
    slug: 'ancient-rome',
    themeColor: '#6b2d1d',
    title: 'Qadimgi Rim',
    zonePosition: [6.5, 0, -6],
  },
  {
    accentColor: '#8cf0df',
    artifacts: [
      {
        detail:
          "Astrolyabiya vaqt, yo'nalish va yulduzlar holatini aniqlashda olimlarga va sayohatchilarga yordam bergan.",
        id: 'islamic-astrolabe',
        label: 'Astrolyabiya',
        name: 'Astronomiya asbobi',
        position: [-0.95, 1.15, 0.25],
        scale: 0.88,
        summary: "Astronomik asboblar kuzatuv, matematika va amaliy hayotni bog'lagan.",
        variant: 'astrolabe',
      },
      {
        detail:
          "Ilmiy qo'lyozmalar tibbiyot, optika, algebra, geografiya va falsafadagi g'oyalarni hududlar bo'ylab tarqatgan.",
        id: 'islamic-manuscript',
        label: "Ilmiy qo'lyozma",
        name: 'Ilmiy kodeks',
        position: [0.05, 1.05, -0.2],
        scale: 0.82,
        summary: "Kutubxonalar va tarjima markazlari bilimni saqlash va boyitishga xizmat qilgan.",
        variant: 'manuscript',
      },
      {
        detail:
          "Globuslar va xaritalar olimlarning dunyoni o'lchash, taqqoslash va tasvirlashga intilganini ko'rsatadi.",
        id: 'islamic-globe',
        label: 'Samoviy globus',
        name: 'Bilim sferasi',
        position: [1.02, 1.2, 0.35],
        scale: 0.9,
        summary: "Bag'doddan Buxorogacha bo'lgan ilmiy markazlar astronomiya va geografiyani rivojlantirgan.",
        variant: 'globe',
      },
    ],
    completionRewardText: "Siz 'Hikmat uyi' yorlig'ining bir qismini oldingiz.",
    facts: [
      "Islomiy uyg'onish davrida matematika, tibbiyot, astronomiya, optika va tarjima ishlari katta rivojlandi.",
      "Olimlar Bag'dod, Buxoro, Qohira, Qurtuba kabi shaharlarda faoliyat yuritgan.",
      "Bilim ko'pincha izoh, tarjima va takomillashtirish jarayoni orqali boyib borgan.",
    ],
    id: 'islamic-golden-age',
    period: '8-14-asrlar',
    quiz: {
      correctOptionId: 'islamic-b',
      explanation:
        "Astrolyabiya astronomiya va yo'nalishni aniqlash bilan bog'liq bo'lib, davr ilm-fanining amaliy tomonini ko'rsatadi.",
      id: 'islamic-quiz',
      options: [
        { id: 'islamic-a', text: 'Harbiy qalqon' },
        { id: 'islamic-b', text: "Astronomiya va yo'nalish asbobi" },
        { id: 'islamic-c', text: 'Tangalar qolipi' },
      ],
      prompt: 'Astrolyabiya asosan nima uchun ishlatilgan?',
    },
    shortDescription:
      "Tarjima, ilmiy kuzatuv va kashfiyotlar orqali shakllangan yirik intellektual harakatni his eting.",
    slug: 'islamic-golden-age',
    themeColor: '#0d5b57',
    title: "Islomiy uyg'onish davri",
    zonePosition: [-6.5, 0, 6],
  },
  {
    accentColor: '#8ec8ff',
    artifacts: [
      {
        detail:
          "Samarqanddagi Registon me'moriy miqyos, bezak va jamoat maydoni madaniyatining timsoliga aylangan.",
        id: 'timurid-arch',
        label: 'Registon arkasi',
        name: 'Marosim fasadi',
        position: [-1.05, 1.18, 0.28],
        scale: 0.98,
        summary: "Temuriy me'morchilik miqyos, geometriya va rangli bezakni uyg'unlashtirgan.",
        variant: 'arch',
      },
      {
        detail:
          "Ulug'bek observatoriyasi va astronomik jadvallar hukmdorlik bilan ilm-fan aloqasini namoyon etgan.",
        id: 'timurid-astrolabe',
        label: 'Observatoriya asbobi',
        name: "Ulug'bek tadqiqot qurilmasi",
        position: [0.05, 1.12, -0.2],
        scale: 0.88,
        summary: "Temuriy saroylar san'at bilan birga ilm-fanni ham qo'llab-quvvatlagan.",
        variant: 'astrolabe',
      },
      {
        detail:
          "Qo'lyozmalar va xattotlik ustaxonalari Temuriy davrning nafis kitob san'ati va saroy madaniyatini yoritadi.",
        id: 'timurid-manuscript',
        label: "Nafis qo'lyozma",
        name: 'Saroy ustaxonasi varaqlari',
        position: [1.05, 1.06, 0.34],
        scale: 0.84,
        summary: "Kitob, koshin va shaharsozlik bir xil estetik qarash bilan yaratilgan.",
        variant: 'manuscript',
      },
    ],
    completionRewardText: "Siz 'Samarqand yo'lboshchisi' nishoni va muzey yakuniy mukofotini oldingiz.",
    facts: [
      "Temuriylar davri Markaziy Osiyoni kengroq islomiy va forsiy madaniy tarmoqlar bilan bog'lab turgan.",
      "Samarqand va Hirot me'morchilik, san'at va ilm markazlariga aylangan.",
      "Ulug'bek yirik me'moriy qurilishlar bilan bir qatorda astronomiyani ham rivojlantirgan.",
    ],
    id: 'timurid',
    period: '14-15-asrlar',
    quiz: {
      correctOptionId: 'timurid-c',
      explanation:
        "Temuriy meros Samarqand, yirik me'morchilik va Ulug'bekning ilmiy faoliyati bilan chambarchas bog'liq.",
      id: 'timurid-quiz',
      options: [
        { id: 'timurid-a', text: 'Atlantika savdosiga tayangan dengiz imperiyasi' },
        { id: 'timurid-b', text: 'Asosan viking kemalari bilan mashhur qirollik' },
        { id: 'timurid-c', text: "Samarqand va ilm bilan bog'liq Markaziy Osiyo saroy madaniyati" },
      ],
      prompt: "Qaysi ta'rif Temuriylar merosiga eng mos keladi?",
    },
    shortDescription:
      "Samarqand, saroy san'ati, observatoriyalar va Temuriylar davri Markaziy Osiyo merosini o'rganing.",
    slug: 'timurid-central-asia',
    themeColor: '#1f4d7d',
    title: 'Temuriylar va Markaziy Osiyo merosi',
    zonePosition: [6.5, 0, 6],
  },
]
