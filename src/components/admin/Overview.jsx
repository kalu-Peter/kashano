import { useEffect, useState } from 'react'
import { T, useLang, useT } from '../../context/LangContext.jsx'
import { api } from '../../lib/api.js'
import { BarList, LineChart, SegmentedBar, StatTile, TableView } from './charts.jsx'

const RANGES = [7, 30, 90]

// Fixed colour slot per entity, so a colour always means the same thing.
const LANGS = { sw: { slot: 1, label: 'Kiswahili' }, en: { slot: 2, label: 'English' } }
const DEVICES = {
  mobile: { slot: 1, label: { sw: 'Simu', en: 'Mobile' } },
  desktop: { slot: 2, label: { sw: 'Kompyuta', en: 'Desktop' } },
  tablet: { slot: 3, label: { sw: 'Tableti', en: 'Tablet' } },
}

export default function Overview({ onAuthError }) {
  const t = useT()
  const { lang } = useLang()
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let live = true
    setLoading(true)
    api
      .stats(days)
      .then((d) => { if (live) { setData(d); setError(null) } })
      .catch((err) => { if (live) { onAuthError(err); setError(err.message) } })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [days, onAuthError])

  const locale = lang === 'en' ? 'en-GB' : 'sw-TZ'
  const num = (v) => new Intl.NumberFormat(locale, { notation: v >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(v)
  const pct = (v) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(v)
  const day = (iso, long) =>
    new Intl.DateTimeFormat(locale, long ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short' })
      .format(new Date(`${iso}T12:00:00`))

  const vs = t({ sw: `dhidi ya siku ${days} zilizopita`, en: `vs previous ${days} days` })
  const tot = data?.totals
  const prev = data?.previous
  const rate = (x) => (x?.visits ? x.ordering_visits / x.visits : 0)
  const noData = data && tot.visits === 0

  return (
    <>
      <div className="dash-head">
        <h1><T sw="Muhtasari" en="Overview" /></h1>
        <div className="filters" role="group" aria-label={t({ sw: 'Kipindi', en: 'Date range' })}>
          {RANGES.map((d) => (
            <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>
              {t({ sw: `Siku ${d}`, en: `${d} days` })}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="admin-note error" role="alert">{error}</p>}
      {!data && !error && <p className="muted"><T sw="Inapakia…" en="Loading…" /></p>}

      {data && (
        <div className={`overview${loading ? ' is-loading' : ''}`} aria-busy={loading}>
          <div className="tiles">
            <StatTile
              hero
              label={t({ sw: 'Mibofyo ya "Agiza"', en: 'Order clicks' })}
              value={tot.order_clicks}
              previous={prev.order_clicks}
              format={num}
              deltaLabel={vs}
            />
            <StatTile label={t({ sw: 'Ziara', en: 'Visits' })} value={tot.visits} previous={prev.visits} format={num} deltaLabel={vs} />
            <StatTile
              label={t({ sw: 'Ziara zilizoishia kuagiza', en: 'Visits that ordered' })}
              value={rate(tot)}
              previous={prev.visits ? rate(prev) : null}
              format={pct}
              deltaLabel={vs}
            />
            <StatTile label={t({ sw: 'Kurasa zilizotazamwa', en: 'Page views' })} value={tot.page_views} previous={prev.page_views} format={num} deltaLabel={vs} />
            <StatTile label={t({ sw: 'Mawasiliano ya WhatsApp', en: 'WhatsApp contacts' })} value={tot.contact_clicks} previous={prev.contact_clicks} format={num} deltaLabel={vs} />
          </div>

          {noData && (
            <p className="admin-note" role="status">
              <T
                sw="Bado hakuna takwimu kwa kipindi hiki. Zitaanza kuonekana wageni wakitembelea tovuti."
                en="No visits recorded in this period yet. Figures appear as people visit the site."
              />
            </p>
          )}

          <section className="panel">
            <h2><T sw="Ziara kwa siku" en="Visits per day" /></h2>
            <LineChart
              points={data.daily.map((d) => ({ x: d.date, y: d.visits }))}
              ariaLabel={t({ sw: 'Ziara kwa siku. Tumia mishale kusoma kila siku.', en: 'Visits per day. Use arrow keys to read each day.' })}
              formatX={day}
              formatY={num}
              valueName={t({ sw: 'ziara', en: 'visits' })}
            />
            <TableView
              summary={t({ sw: 'Onyesha jedwali', en: 'Show table' })}
              head={[t({ sw: 'Tarehe', en: 'Date' }), t({ sw: 'Ziara', en: 'Visits' }), t({ sw: 'Kurasa', en: 'Page views' }), t({ sw: 'Agiza', en: 'Order clicks' })]}
              rows={[...data.daily].reverse().map((d) => [day(d.date, true), num(d.visits), num(d.pageViews), num(d.orderClicks)])}
            />
          </section>

          <div className="panels-2">
            <section className="panel">
              <h2><T sw="Bidhaa zinazoagizwa zaidi" en="Most ordered products" /></h2>
              <p className="panel-sub"><T sw="Mibofyo ya kitufe cha Agiza (WhatsApp)" en="Clicks on the Order (WhatsApp) button" /></p>
              {data.topProducts.length ? (
                <BarList
                  rows={data.topProducts.map((p) => ({ label: p.name, value: p.clicks }))}
                  format={num}
                  ariaLabel={t({ sw: 'Bidhaa zinazoagizwa zaidi', en: 'Most ordered products' })}
                />
              ) : (
                <p className="muted"><T sw="Bado hakuna mibofyo." en="No order clicks yet." /></p>
              )}
            </section>

            <section className="panel">
              <h2><T sw="Wageni wanatoka wapi" en="Where visitors come from" /></h2>
              <p className="panel-sub"><T sw="Ziara kwa tovuti iliyowaleta" en="Visits by referring site" /></p>
              {data.referrers.length ? (
                <BarList
                  rows={data.referrers.map((r) => ({ label: r.key === 'direct' ? t({ sw: 'Moja kwa moja / WhatsApp', en: 'Direct / WhatsApp' }) : r.key, value: r.visits }))}
                  format={num}
                  ariaLabel={t({ sw: 'Vyanzo vya wageni', en: 'Visitor sources' })}
                />
              ) : (
                <p className="muted">—</p>
              )}
            </section>
          </div>

          <div className="panels-2">
            <section className="panel">
              <h2><T sw="Lugha" en="Language" /></h2>
              <SegmentedBar
                parts={data.languages.map((l) => ({ key: l.key, slot: LANGS[l.key]?.slot ?? 3, label: LANGS[l.key]?.label ?? l.key, value: l.visits }))}
                format={num}
                unit={t({ sw: 'ziara', en: 'visits' })}
                ariaLabel={t({ sw: 'Ziara kwa lugha', en: 'Visits by language' })}
              />
            </section>
            <section className="panel">
              <h2><T sw="Kifaa" en="Device" /></h2>
              <SegmentedBar
                parts={data.devices.map((d) => ({ key: d.key, slot: DEVICES[d.key].slot, label: t(DEVICES[d.key].label), value: d.visits }))}
                format={num}
                unit={t({ sw: 'ziara', en: 'visits' })}
                ariaLabel={t({ sw: 'Ziara kwa kifaa', en: 'Visits by device' })}
              />
            </section>
          </div>

          <p className="small muted">
            <T
              sw={`Bidhaa ${data.catalogue.visible} kati ya ${data.catalogue.total} zinaonekana kwenye tovuti. "Ziara" ni mgeni mmoja kwa siku moja. Hatutumii vidakuzi (cookies) wala kuhifadhi anwani za IP.`}
              en={`${data.catalogue.visible} of ${data.catalogue.total} products are visible on the site. A "visit" is one visitor on one day. No cookies are used and no IP addresses are stored.`}
            />
          </p>
        </div>
      )}
    </>
  )
}
