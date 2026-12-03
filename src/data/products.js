// Product catalogue. Descriptions are drafts for the client to confirm.
// Keep wording to ingredients, traditional use and directions: no cure claims.
// `color` tints the placeholder jar; add `image: '/products/xyz.jpg'` once real photos arrive.

export const categories = {
  all: { sw: 'Zote', en: 'All' },
  herb: { sw: 'Dawa za kunywa', en: 'Herbal blends' },
  oil: { sw: 'Mafuta', en: 'Oils' },
}

export const products = [
  {
    id: 'womens-care',
    category: 'herb',
    color: '#7a3e12',
    name: "Kashano Women's Care",
    description: {
      sw: 'Mchanganyiko wa mizizi ya miti ya dawa, majani ya asili, mimea ya kienyeji na asali, unaotumika kitamaduni kwa ustawi wa mwanamke.',
      en: "A blend of medicinal roots, traditional leaves, local plants and honey, used traditionally for women's wellbeing.",
    },
    usage: { sw: 'Kijiko kimoja asubuhi na jioni, au kama ulivyoelekezwa.', en: 'One spoon morning and evening, or as directed.' },
    caution: { sw: 'Usitumie ukiwa mjamzito bila ushauri.', en: 'Do not use during pregnancy without advice.' },
  },
  {
    id: 'kifua-pumzi',
    category: 'herb',
    color: '#5a3a10',
    name: 'Kifua na Pumzi',
    description: {
      sw: 'Mchanganyiko wa tangawizi, kitunguu saumu, mnanaa na majani ya asili, unaotumika kitamaduni kutuliza kifua na koo.',
      en: 'A blend of ginger, garlic, mint and traditional leaves, used traditionally to soothe the chest and throat.',
    },
    usage: { sw: 'Kijiko kimoja asubuhi na jioni.', en: 'One spoon morning and evening.' },
    caution: {
      sw: 'Kupumua kwa shida au homa kali? Nenda hospitali mara moja.',
      en: 'Difficulty breathing or high fever? Go to hospital immediately.',
    },
  },
  {
    id: 'tumbo',
    category: 'herb',
    color: '#3b1e0c',
    name: 'Mchanganyiko wa Tumbo',
    description: {
      sw: 'Mizizi na mbegu za asili zilizosagwa, zinazotumika kitamaduni kama kinywaji cha kustarehesha tumbo.',
      en: 'Ground native roots and seeds, used traditionally as a drink for digestive comfort.',
    },
    usage: { sw: 'Kikombe kimoja kama chai, asubuhi na jioni.', en: 'One cup brewed like tea, morning and evening.' },
    caution: {
      sw: 'Ukiona damu kwenye choo au matapishi, nenda hospitali.',
      en: 'If you see blood in stool or vomit, go to hospital.',
    },
  },
  {
    id: 'baraka',
    category: 'oil',
    color: '#c9a227',
    name: 'Mafuta ya Baraka',
    size: '100 ml',
    description: {
      sw: 'Mafuta ya asili yenye harufu nzuri, yanayotumika katika mila za baraka, kheri na riziki.',
      en: 'A fragrant natural oil used in traditional practices for blessings, goodwill and provision.',
    },
    usage: { sw: 'Kupaka asubuhi na jioni.', en: 'Apply morning and evening.' },
  },
  {
    id: 'mpendwapendwa',
    category: 'oil',
    color: '#b3261e',
    name: 'Mafuta ya Mpendwapendwa',
    description: {
      sw: 'Mafuta ya kupaka mwilini au kufukiza, yanayotumika kitamaduni katika mila za upendo na amani nyumbani.',
      en: 'An oil for the body or for burning as incense, used traditionally in customs of love and peace at home.',
    },
    usage: { sw: 'Kupaka mwilini au kufukiza kwenye moto.', en: 'Apply to the body or warm as incense.' },
  },
  {
    id: 'hasadi-guard',
    category: 'oil',
    color: '#1e5631',
    name: 'Mafuta Hasadi Guard',
    size: '100 ml',
    description: {
      sw: 'Mafuta ya kupaka yanayotumika katika mila za kinga, utulivu na amani ya moyo.',
      en: 'An oil used in traditional practices of protection, calm and peace of heart.',
    },
    usage: { sw: 'Kupaka asubuhi na jioni.', en: 'Apply morning and evening.' },
  },
]
