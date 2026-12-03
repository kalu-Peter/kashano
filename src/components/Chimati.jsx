import { T, useT } from '../context/LangContext.jsx'
import { mission } from '../data/site.js'

export default function Chimati() {
  const t = useT()
  return (
    <section className="band chimati">
      <div className="wrap ch">
        <div>
          <h2><T sw="Chimati, chimbuko la urithi wangu" en="Chimati, where my heritage began" /></h2>
          <p>
            <T
              sw="Chimati ni sehemu yenye nafasi ya pekee katika historia yangu. Hapa ndipo chimbuko la maarifa yangu, malezi yangu na urithi wa familia yangu."
              en="Chimati holds a special place in my story. It is where my knowledge, my upbringing and my family's heritage began."
            />
          </p>
          <p>
            <T
              sw="Mwanadamu anapojitambua, anahitaji pia kuelewa historia yake, mazingira yake na thamani ya maarifa aliyorithishwa. Ndiyo maana lengo letu ni kuunganisha maarifa ya jadi na maendeleo ya kisasa, ili elimu ya mimea na tiba za asili ieleweke, ichunguzwe na ihifadhiwe kwa vizazi vijavyo."
              en="To know yourself, you need to understand your history, your surroundings and the value of what you inherited. That is why we aim to connect traditional knowledge with modern progress, so that knowledge of plants and traditional medicine can be understood, studied and preserved for generations to come."
            />
          </p>
        </div>
        <div>
          <h3 className="gold-head"><T sw="Dhamira yetu" en="Our mission" /></h3>
          <ul className="mission">
            {mission.map((m) => (
              <li key={m.sw}>{t(m)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
