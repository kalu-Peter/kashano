import { T } from '../context/LangContext.jsx'
import { founder } from '../data/site.js'
import { PinIcon } from './Icons.jsx'

export default function About() {
  return (
    <section className="band" id="kuhusu">
      <div className="wrap about">
        <div>
          <h2><T sw="Karibu Kashano" en="Welcome to Kashano" /></h2>
          <p className="bism">
            <T sw="Kwa jina la Mwenyezi Mungu, Mwingi wa rehema na Mwenye kurehemu." en="In the name of God, the Most Gracious, the Most Merciful." />
          </p>
          <p>
            <T
              sw="Kwanza kabisa, natoa shukrani zangu za dhati kwa Mwenyezi Mungu, Muumba wa mbingu na ardhi pamoja na vyote vilivyomo. Rehema na amani zimfikie Mtume wetu Muhammad (SAW), kwa mafundisho na ujumbe wake kwa wanadamu."
              en="First, my sincere thanks to God, Creator of the heavens and the earth and all within them. Peace and blessings be upon our Prophet Muhammad (SAW), for his teachings and his message to humanity."
            />
          </p>
          <p>
            <T
              sw="KASHANO HERBAL MEDICINE CENTRE ni kituo kilichojengwa juu ya misingi ya urithi wa tiba za asili, maarifa ya mimea, mila, tamaduni na elimu kuhusu afya ya mwanadamu. Dhamira yetu ni kuendeleza, kuhifadhi na kuwasilisha maarifa haya kwa kizazi cha sasa na kijacho, huku tukiheshimu sayansi ya tiba, wataalamu wa afya na maendeleo ya teknolojia."
              en="KASHANO HERBAL MEDICINE CENTRE is built on a heritage of traditional medicine, knowledge of plants, custom, culture and learning about human health. Our purpose is to develop, preserve and pass on this knowledge to the present and future generations, while respecting medical science, health professionals and technological progress."
            />
          </p>
          <p>
            <T
              sw="Kwangu mimi, tiba za asili si biashara pekee; ni sehemu ya historia, utamaduni, urithi na maarifa yanayohitaji kuhifadhiwa na kufanyiwa utafiti."
              en="For me, traditional medicine is not only a business. It is part of a history, a culture and a body of knowledge that deserves to be preserved and researched."
            />
          </p>
        </div>

        <aside className="founder">
          <h3>{founder.name}</h3>
          <div className="role"><T sw="Mwanzilishi" en="Founder" /></div>
          <p>
            <T
              sw="Safari yangu katika maarifa ya tiba za asili inatokana na historia ya familia yangu na urithi wa mababu zangu kutoka pande zote za ukoo wa baba na mama. Tangu utotoni nilikuwa na shauku kubwa ya kujifunza kuhusu mimea, miti na matumizi yake katika maisha ya binadamu."
              en="My path into traditional medicine comes from my family's history and the heritage of my ancestors on both my father's and mother's side. Since childhood I have been eager to learn about plants, trees and how people use them."
            />
          </p>
          <div className="place">
            <PinIcon />
            <div><b><T sw="Chimbuko:" en="Roots:" /></b> {founder.roots}</div>
          </div>
          <div className="place">
            <PinIcon color="var(--gold)" />
            <div><b><T sw="Kituo:" en="Centre:" /></b> {founder.centre}</div>
          </div>
        </aside>
      </div>
    </section>
  )
}
