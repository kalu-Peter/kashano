import { waLink, generalMessage } from '../lib/whatsapp.js'
import { WhatsAppIcon } from './Icons.jsx'

export default function WhatsAppFab() {
  return (
    <a className="fab" href={waLink(generalMessage)} aria-label="WhatsApp">
      <WhatsAppIcon size={30} />
    </a>
  )
}
