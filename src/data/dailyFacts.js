// Offline Daily Nature Knowledge dataset (rotates deterministically by calendar day).
import { WORLD_FLOWERS } from './flowersData.js'

const NATURE_FACTS = [
  'About 75% of the world’s flowering plants depend on animal pollinators like bees, butterflies, birds, and bats.',
  'Sacred Lotus leaves stay spotless in muddy ponds thanks to microscopic wax bumps ("The Lotus Effect").',
  'Sunflowers arrange their seeds in intersecting Fibonacci spirals—commonly 34 and 55 or 55 and 89.',
  'Over 95 million years ago, Magnolias evolved thick petals to withstand heavy beetle pollinators before bees existed.',
  'A single square meter of native wildflower meadow can support dozens of distinct pollinator and insect species.',
  'Two breakthrough childhood leukemia medicines (vincristine & vinblastine) were discovered in Madagascar Periwinkle leaves.',
  'Cornflower’s vivid blue color comes from the exact same anthocyanin pigment molecule as red roses—modified by metal ions and pH.',
]

const CARE_TIPS = [
  'Water the soil around plant roots in the morning rather than splashing leaves at night to prevent fungal mildew.',
  'Always match drainage to the plant: Lavender and Periwinkle hate soggy clay, while Water Lilies thrive in ponds.',
  'Do not cut green Tulip or Daffodil leaves right after blooming—the leaves recharge the underground bulb for next spring.',
  'Pinching back young Cosmos or Zinnia stems encourages bushier branching and twice as many blooms.',
  'Never plant Moth Orchids in regular potting soil—they are tree-dwelling epiphytes that need airy bark.',
]

const BOTANICAL_WORDS = [
  { word: 'Capitulum', meaning: 'A dense composite flower head (like Daisy or Sunflower) made of dozens of tiny florets.' },
  { word: 'Tepal', meaning: 'A floral segment when petals and sepals look alike (as in Tulips, Lilies, and Magnolias).' },
  { word: 'Heliotropism', meaning: 'Directional growth tracking the sun across the sky—seen in young Sunflower buds.' },
  { word: 'Epiphyte', meaning: 'A plant that grows non-parasitically on another plant (such as Moth Orchids or Queen of the Night).' },
  { word: 'Nyctinasty', meaning: 'Daily opening and closing "sleep movements" of flowers or leaves (like English Daisy and Morning Glory).' },
  { word: 'Thermogenesis', meaning: 'Heat generation by a plant—Sacred Lotus warms its blooms to 30–35 °C to attract beetles!' },
  { word: 'Apomixis', meaning: 'Asexual seed formation without fertilization, famously used by Common Dandelions.' },
]

const DAILY_CHALLENGES = [
  'Walk into the 3D garden and discover 3 different flower species from the Asteraceae (Daisy) family!',
  'Open the Encyclopedia and compare two flowers from different continents side-by-side.',
  'Complete 1 Nature Topic practice question in the Nature Learning Center.',
  'Score at least 3 correct answers in the Botanical Encyclopedia Study Quiz.',
  'Open the Flower Anatomy Explorer and run through all 4 steps of the Pollination Demo.',
]

const ECO_TIPS = [
  'Leave a small corner of unmown wildflowers or clover in gardens to give early spring bees vital nectar.',
  'Avoid broad-spectrum garden pesticides during daylight hours when bees and butterflies are foraging.',
  'Plant native flowering species—they support far more local butterfly caterpillars than exotic turf grass.',
  'Collect rainwater for acid-loving plants like Hydrangeas, Camellias, and Gardenias.',
]

export function getDailyNatureBundle(date = new Date()) {
  const dayIndex = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)
  const flower = WORLD_FLOWERS[dayIndex % WORLD_FLOWERS.length]
  const pollinatorNames = ['Honeybees', 'Bumblebees', 'Butterflies', 'Moths & Hawkmoths', 'Beetles', 'Hoverflies', 'Hummingbirds & Sunbirds', 'Nectar-Feeding Bats']
  return {
    dayKey: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
    flower,
    fact: NATURE_FACTS[dayIndex % NATURE_FACTS.length],
    careTip: CARE_TIPS[dayIndex % CARE_TIPS.length],
    pollinatorIndex: dayIndex % pollinatorNames.length,
    pollinatorName: pollinatorNames[dayIndex % pollinatorNames.length],
    word: BOTANICAL_WORDS[dayIndex % BOTANICAL_WORDS.length],
    challenge: DAILY_CHALLENGES[dayIndex % DAILY_CHALLENGES.length],
    ecoTip: ECO_TIPS[dayIndex % ECO_TIPS.length],
  }
}
