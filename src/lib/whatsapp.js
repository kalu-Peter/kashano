import { ORDER_NUMBER } from '../data/site.js'

const digits = (n) => n.replace(/\D/g, '')

/** WhatsApp click-to-chat link with an optional pre-filled message. */
export function waLink(message, number = ORDER_NUMBER) {
  const base = `https://wa.me/${digits(number)}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const orderMessage = (productName) => `Habari, ningependa kuagiza: ${productName}`
export const generalMessage = 'Habari Kashano Herbal Medicine Centre, ningependa kupata maelezo zaidi.'
