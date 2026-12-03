import { T } from '../context/LangContext.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
         {/*<p className="disc">
          <b><T sw="Muhimu kwa afya yako:" en="Important for your health:" /></b>{' '}
          <T
            sw="Bidhaa zetu ni za asili na hazichukui nafasi ya matibabu ya hospitali. Ukiwa na dalili kali kama kupumua kwa shida, homa kali kwa mtoto, maumivu makali, au kutokwa damu ukiwa mjamzito, nenda kituo cha afya mara moja. Kama unatumia dawa za hospitali, uko mjamzito au unanyonyesha, wasiliana na daktari kabla ya kutumia dawa za asili."
            en="Our products are traditional remedies and do not replace hospital care. If you have serious symptoms such as difficulty breathing, high fever in a child, severe pain, or bleeding during pregnancy, go to a health facility immediately. If you take prescribed medicines, are pregnant or breastfeeding, speak to a doctor before using herbal remedies."
          />
        </p>*/}
        <p className="copy">© {new Date().getFullYear()} Kashano Herbal Medicine Centre · Nyangao, Lindi, Tanzania</p>
      </div>
    </footer>
  )
}
