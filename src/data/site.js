// Site-wide content. Every bilingual string is a { sw, en } pair.

/** Number that receives WhatsApp orders. Confirm with the client. */
export const ORDER_NUMBER = '+255 783 716 161'

export const phones = [
  { number: '+255 783 716 161', country: 'Tanzania' },
  { number: '+255 763 877 510', country: 'Tanzania' },
  { number: '+255 719 810 094', country: 'Tanzania' },
  { number: '+254 792 959 220', country: 'Kenya' },
]

export const motto = ['Urithi', 'Elimu', 'Utafiti', 'Teknolojia']

export const founder = {
  name: 'DK Kashano Kashano',
  roots: 'Chimati, Kata ya Makojo, Musoma Vijijini, Mara',
  centre: 'Nyangao, Mahiwa, Mtama, Lindi',
}

export const address = {
  centre: 'Nyangao, Mahiwa, Mtama, Lindi, Tanzania',
  heritage: 'Chimati, Kata ya Makojo, Musoma Vijijini, Mkoa wa Mara',
  postal: 'P.O. Box 243, Tanzania',
}

export const mission = [
  { sw: 'Kuhifadhi maarifa ya tiba za asili na urithi wa mababu.', en: 'Preserve traditional medical knowledge and ancestral heritage.' },
  { sw: 'Kuelimisha jamii kuhusu mimea na matumizi yake ya kitamaduni.', en: 'Educate the community about plants and their traditional uses.' },
  { sw: 'Kuhamasisha utafiti wa kisayansi kuhusu mimea tiba.', en: 'Encourage scientific research on medicinal plants.' },
  { sw: 'Kutoa elimu ya afya inayozingatia usalama wa mwanadamu.', en: 'Provide health education that puts human safety first.' },
  { sw: 'Kuunganisha maarifa ya jadi na teknolojia ya kisasa.', en: 'Connect traditional knowledge with modern technology.' },
  { sw: 'Kukuza utambuzi wa thamani ya mila na tamaduni zetu.', en: 'Promote the value of our customs and culture.' },
  { sw: 'Kushirikiana na wataalamu na taasisi za utafiti wa afya.', en: 'Work with experts and health research institutions.' },
]

export const services = [
  {
    icon: 'person',
    color: 'var(--green)',
    title: { sw: 'Ushauri wa tiba asili', en: 'Traditional medicine consultation' },
    text: {
      sw: 'Ana kwa ana Nyangao, Lindi, au kwa simu na WhatsApp. Tunakusikiliza, tunakushauri na kukuelekeza hospitali pale inapohitajika.',
      en: 'In person at Nyangao, Lindi, or by phone and WhatsApp. We listen, advise and refer you to a health facility when needed.',
    },
  },
  {
    icon: 'sprout',
    color: 'var(--gold)',
    title: { sw: 'Elimu ya mimea', en: 'Plant knowledge' },
    text: {
      sw: 'Mafunzo kuhusu mimea ya asili, matumizi yake ya kitamaduni na uhifadhi wake kwa vizazi vijavyo.',
      en: 'Teaching about native plants, their traditional uses and preserving them for future generations.',
    },
  },
  {
    icon: 'star',
    color: 'var(--lake)',
    title: { sw: 'Ushauri wa maisha na nyota', en: 'Life and star counselling' },
    text: {
      sw: 'Mazungumzo kuhusu kujitambua, mahusiano, familia na mafanikio, kwa hekima ya mila na tamaduni zetu.',
      en: 'Conversations on self-knowledge, relationships, family and success, drawing on the wisdom of our traditions.',
    },
  },
]
