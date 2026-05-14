export type AnatomyOrganGroup =
  | 'circulatory'
  | 'digestive'
  | 'nervous'
  | 'respiratory'
  | 'urinary'

export interface AnatomyOrgan {
  id: string
  slug: string
  titleUz: string
  scientificTitle: string
  shortDescriptionUz: string
  functionUz: string
  locationUz: string
  interestingFactUz: string
  group: AnatomyOrganGroup
  displayColor: string
  position: [number, number, number]
  scale: [number, number, number]
  quizPromptUz: string
}

export const anatomyOrgans: AnatomyOrgan[] = [
  {
    displayColor: '#f26d79',
    functionUz:
      "Yurak qonni butun tanaga haydaydi, kislorod va oziq moddalarning hujayralarga yetib borishini ta'minlaydi.",
    group: 'circulatory',
    id: 'heart',
    interestingFactUz:
      "Dam olayotgan kattalar yuragi bir daqiqada o'rtacha 60-100 marta uradi.",
    locationUz: "Ko'krak qafasining markaziga yaqin, ikki o'pka orasida joylashgan.",
    position: [0, 1.92, 0.14],
    quizPromptUz: 'Yurakni toping.',
    scale: [0.28, 0.36, 0.26],
    scientificTitle: 'Cor',
    shortDescriptionUz: "Tananing asosiy nasos a'zosi.",
    slug: 'yurak',
    titleUz: 'Yurak',
  },
  {
    displayColor: '#7fb7ff',
    functionUz:
      "O'pka havodan kislorod oladi va karbonat angidridni tashqariga chiqaradi.",
    group: 'respiratory',
    id: 'lungs',
    interestingFactUz:
      "Chap o'pka yurakka joy bo'shatish uchun biroz kichikroq bo'ladi.",
    locationUz: "Ko'krak qafasida, yurakning chap va o'ng tomonlarida joylashgan.",
    position: [0, 2.06, 0.08],
    quizPromptUz: "O'pkalarni toping.",
    scale: [0.72, 0.72, 0.42],
    scientificTitle: 'Pulmones',
    shortDescriptionUz: "Nafas olish tizimining asosiy juft a'zosi.",
    slug: 'opka',
    titleUz: "O'pka",
  },
  {
    displayColor: '#b65c48',
    functionUz:
      "Jigar moddalar almashinuvini boshqaradi, zaharli moddalarni zararsizlantiradi va o't ishlab chiqaradi.",
    group: 'digestive',
    id: 'liver',
    interestingFactUz:
      "Jigar ma'lum darajada o'z to'qimasini tiklay oladigan noyob a'zolardan biridir.",
    locationUz: "Qorinning yuqori o'ng qismida, diafragma ostida joylashgan.",
    position: [0.42, 1.58, 0.16],
    quizPromptUz: 'Jigarni toping.',
    scale: [0.52, 0.24, 0.34],
    scientificTitle: 'Hepar',
    shortDescriptionUz: "Hazm va tozalash jarayonlarida markaziy rol o'ynaydi.",
    slug: 'jigar',
    titleUz: 'Jigar',
  },
  {
    displayColor: '#e8b37f',
    functionUz:
      'Oshqozon ovqatni vaqtincha saqlaydi va uni kislota hamda fermentlar yordamida parchalaydi.',
    group: 'digestive',
    id: 'stomach',
    interestingFactUz:
      "Oshqozon shilliq qavati kuchli kislotadan himoya qilish uchun doimiy ravishda yangilanadi.",
    locationUz: "Qorinning yuqori chap qismida, jigar ostiga yaqin joyda turadi.",
    position: [-0.3, 1.56, 0.16],
    quizPromptUz: 'Oshqozonni toping.',
    scale: [0.34, 0.42, 0.24],
    scientificTitle: 'Gaster',
    shortDescriptionUz: "Ovqatni dastlabki kimyoviy hazm qiluvchi bo'lim.",
    slug: 'oshqozon',
    titleUz: 'Oshqozon',
  },
  {
    displayColor: '#d9b9df',
    functionUz:
      'Miya sezgi, harakat, xotira va qaror qabul qilish jarayonlarini boshqaradi.',
    group: 'nervous',
    id: 'brain',
    interestingFactUz:
      "Miya tana massasining kichik qismini tashkil qilsa ham, juda ko'p energiya sarflaydi.",
    locationUz: 'Bosh suyagi ichida, markaziy asab tizimining boshqaruv markazi sifatida joylashgan.',
    position: [0, 2.9, 0],
    quizPromptUz: 'Miyani toping.',
    scale: [0.36, 0.28, 0.32],
    scientificTitle: 'Encephalon',
    shortDescriptionUz: 'Asab tizimining boshqaruv markazi.',
    slug: 'miya',
    titleUz: 'Miya',
  },
  {
    displayColor: '#9b6bc2',
    functionUz:
      "Buyraklar qonni filtrlab, ortiqcha suv va chiqindilarni siydik ko'rinishida chiqaradi.",
    group: 'urinary',
    id: 'kidneys',
    interestingFactUz:
      "Buyraklar qon bosimi va suyuqlik muvozanatini boshqarishda ham muhim rol o'ynaydi.",
    locationUz: "Belga yaqin, umurtqa pog'onasining ikki yonida orqa tomonga yaqin joylashgan.",
    position: [0, 1.34, -0.06],
    quizPromptUz: 'Buyraklarni toping.',
    scale: [0.62, 0.38, 0.22],
    scientificTitle: 'Renes',
    shortDescriptionUz: 'Tananing tabiiy filtr tizimi.',
    slug: 'buyraklar',
    titleUz: 'Buyraklar',
  },
  {
    displayColor: '#f1b36a',
    functionUz:
      "Ichaklar oziq moddalarni so'rib oladi va hazm jarayonining oxirgi bosqichlarini bajaradi.",
    group: 'digestive',
    id: 'intestines',
    interestingFactUz:
      "Ingichka ichak yuzasi juda katta bo'lib, oziq moddalarni samarali so'rishga yordam beradi.",
    locationUz: "Qorin bo'shlig'ining markaziy va pastki qismida joylashgan.",
    position: [0, 1.02, 0.1],
    quizPromptUz: 'Ichaklarni toping.',
    scale: [0.8, 0.42, 0.44],
    scientificTitle: 'Intestina',
    shortDescriptionUz: "Hazm tizimining oziq modda so'riladigan qismi.",
    slug: 'ichaklar',
    titleUz: 'Ichaklar',
  },
  {
    displayColor: '#ef5a5a',
    functionUz:
      'Asosiy qon tomirlari qonni yurakdan olib chiqadi va yana yurakka qaytaradi.',
    group: 'circulatory',
    id: 'vessels',
    interestingFactUz:
      "Aorta yurakdan chiqadigan eng katta arteriya bo'lib, qonning asosiy yo'lini tashkil qiladi.",
    locationUz: "Yurakdan boshlab bo'yin, ko'krak va qorin markazi bo'ylab o'tadi.",
    position: [0, 1.82, 0.04],
    quizPromptUz: 'Asosiy qon tomirlarini toping.',
    scale: [0.22, 1.2, 0.18],
    scientificTitle: 'Vasa sanguinea',
    shortDescriptionUz: "Qon aylanish yo'llarining markaziy ko'rinishi.",
    slug: 'qon-tomirlari',
    titleUz: 'Qon tomirlari',
  },
]
