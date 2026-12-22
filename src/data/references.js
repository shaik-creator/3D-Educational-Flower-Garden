// Reliable scientific reference sources for botanical profiles and educational topics.

export const REFERENCE_SOURCES = {
  powo: {
    id: 'powo',
    name: 'Kew Gardens — Plants of the World Online (POWO)',
    baseUrl: 'https://powo.science.kew.org/',
  },
  rhs: {
    id: 'rhs',
    name: 'Royal Horticultural Society (RHS)',
    baseUrl: 'https://www.rhs.org.uk/plants',
  },
  wfo: {
    id: 'wfo',
    name: 'World Flora Online (WFO)',
    baseUrl: 'https://www.worldfloraonline.org/',
  },
  usda: {
    id: 'usda',
    name: 'USDA PLANTS Database',
    baseUrl: 'https://plants.usda.gov/',
  },
  mobot: {
    id: 'mobot',
    name: 'Missouri Botanical Garden — Plant Finder',
    baseUrl: 'https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderListResults.aspx',
  },
  aspca: {
    id: 'aspca',
    name: 'ASPCA Toxic and Non-Toxic Plants',
    baseUrl: 'https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants',
  },
}

export function makeReferences(wikiTitle, extra = []) {
  const refs = [
    {
      name: 'Kew Gardens — Plants of the World Online',
      url: REFERENCE_SOURCES.powo.baseUrl,
    },
    {
      name: 'Royal Horticultural Society (RHS)',
      url: REFERENCE_SOURCES.rhs.baseUrl,
    },
    {
      name: 'World Flora Online',
      url: REFERENCE_SOURCES.wfo.baseUrl,
    },
  ]
  if (wikiTitle) {
    refs.unshift({
      name: 'Wikipedia — Species Reference',
      url: `https://en.wikipedia.org/wiki/${wikiTitle}`,
    })
  }
  return [...refs, ...extra]
}
