import { useState } from 'react';
import { Coins, ExternalLink } from 'lucide-react';
import {
  LONDON_RUN_ROUTE,
  PARIS_RUN_LOOP,
  planningPrinciples,
} from '../data/itineraryData';
import { LeafletMap } from './LeafletMap';
import londonRunImg from '../assets/images/london_canal_run_1798615202781.jpg';
import parisRunImg from '../assets/images/paris_monceau_run_1798615203745.jpg';

type GuideSection = 'transit' | 'running' | 'logic';

interface GuideTabProps {
  initialSection?: GuideSection;
  onOpenDay: (day: number) => void;
  onOpenCurrency: () => void;
}

export function GuideTab({
  initialSection = 'transit',
  onOpenDay,
  onOpenCurrency,
}: GuideTabProps) {
  const [section, setSection] = useState<GuideSection>(initialSection);

  return (
    <div className="space-y-8 animate-panel">
      <div className="flex flex-col gap-4 border-b border-rule pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-ink">實戰指南</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            定點住宿區域、機場進市區動線、雙城 5km 慢跑路線地圖與七項行程規劃原則。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start shrink-0 no-print">
          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1 shrink-0">
            {(
              [
                { key: 'transit', label: '住宿與交通' },
                { key: 'running', label: '5km 慢跑路線' },
                { key: 'logic', label: '規劃邏輯' },
              ] as { key: GuideSection; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSection(tab.key)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  section === tab.key ? 'bg-surface text-ink shadow-xs' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCurrency}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rule bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-brass hover:text-brass whitespace-nowrap"
          >
            <Coins className="h-3.5 w-3.5 text-brass" />
            匯率換算
          </button>
        </div>
      </div>

      {/* Sub-section 1: Lodging & Transit Essentials */}
      {section === 'transit' && (
        <div className="space-y-8 animate-panel">
          <div>
            <h3 className="mb-4 font-editorial text-xl font-semibold text-ink">建議住宿區域（各住一間飯店）</h3>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-rule bg-surface p-6 print-card">
                <div className="text-xs font-semibold text-london">倫敦 · 9/25–10/2（7 晚）</div>
                <h4 className="mt-1.5 font-editorial text-lg font-semibold text-ink">
                  Bloomsbury / Russell Square
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>步行可達大英博物館、大英圖書館。</li>
                  <li>前往西區劇院（《獅子王》）、Covent Garden 方便。</li>
                  <li>10/2 前往 St Pancras 搭 Eurostar 省時；LHR T3 搭 Piccadilly Line 可直達 Russell Square。</li>
                  <li>9/27 早晨前往 Regent’s Canal 5km 慢跑可行性高。</li>
                </ul>
              </div>

              <div className="rounded-xl border border-rule bg-surface p-6 print-card">
                <div className="text-xs font-semibold text-paris">巴黎 · 10/2–10/9（7 晚）</div>
                <h4 className="mt-1.5 font-editorial text-lg font-semibold text-ink">
                  Opéra / Grands Boulevards
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>緊鄰 Galeries Lafayette、巴黎歌劇院與 Café de la Paix。</li>
                  <li>地鐵交會多，前往羅浮宮、蒙馬特、艾菲爾鐵塔與奧賽皆順暢。</li>
                  <li>10/9 前往瑪黑區購物亦不至於太遠。</li>
                  <li>距 8 區 Parc Monceau 交通方便，符合跨區行程需求。</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-editorial text-xl font-semibold text-ink">英法交通與現場實戰備忘</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-rule bg-surface p-5 print-card">
                <h4 className="font-semibold text-london">倫敦交通＆機場</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>
                    <strong className="text-ink">免買 Oyster 卡：</strong>
                    一人一張實體感應信用卡或手機 Apple Pay 直接刷進地鐵與公車，享 Zone 1–2 每日自動封頂。
                  </li>
                  <li>
                    <strong className="text-ink">LHR T3 進 Bloomsbury：</strong>
                    搭 Piccadilly Line 約 45–50 分直達 Russell Square 站免轉車。
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-rule bg-surface p-5 print-card">
                <h4 className="font-semibold text-paris">巴黎交通＆CDG T3</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>
                    <strong className="text-ink">跨週票卡提醒：</strong>
                    10/2（六）到、10/9（六）離，橫跨兩個週一～週日。10/2–4 用手機錢包/Navigo Easy 單程票（地鐵 RER 統一價 €2.55）；10/5–9 可評估買週一～週日 Navigo 週卡（約 €32.4）或續用單程票。
                  </li>
                  <li>
                    <strong className="text-ink">CDG T3 搭 RER B：</strong>
                    請至 Aéroport Charles de Gaulle 1 站（非 2 站），且機場線票（€14）不可與一般單程票同時儲在同張實體卡，建議用手機買。
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-rule bg-surface p-5 print-card">
                <h4 className="font-semibold text-ink">插頭與電壓</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>
                    <strong className="text-ink">英國：</strong>Type G（三扁腳方頭），230V。
                  </li>
                  <li>
                    <strong className="text-ink">法國：</strong>Type E（兩圓腳），230V。兩國轉接頭不同，務必確認萬用轉接頭支援兩種規格。
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-rule bg-surface p-5 print-card">
                <h4 className="font-semibold text-ink">退稅與緊急聯絡</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  <li>
                    <strong className="text-ink">法國退稅：</strong>百貨購物（拉法葉、瑪黑）務必帶實體護照開立退稅單；10/9 預留 15:30 出發赴機場掃 Pablo 機台。
                  </li>
                  <li>
                    <strong className="text-ink">緊急報案：</strong>英國 <span className="font-data font-semibold text-ink">999</span> · 法國 <span className="font-data font-semibold text-ink">112</span>（歐盟通用）。
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-section 2: 5km Running Routes with Photography & Interactive Maps */}
      {section === 'running' && (
        <div className="space-y-8 animate-panel">
          {/* London Run Card */}
          <article className="overflow-hidden rounded-xl border border-rule bg-surface print-card">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="relative min-h-[220px] lg:col-span-5 bg-surface-muted">
                <img
                  src={londonRunImg}
                  alt="倫敦 Regent's Canal 運河晨跑步道"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between p-6 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-london">倫敦主方案 · Day 3（9/27 一）07:00–07:50</span>
                    <button
                      type="button"
                      onClick={() => onOpenDay(3)}
                      className="font-medium text-brass hover:underline"
                    >
                      查看當日行程 →
                    </button>
                  </div>
                  <h3 className="mt-2 font-editorial text-xl font-semibold text-ink">
                    Regent’s Canal 運河步道約 5km 折返
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    從 Russell Square／Bloomsbury 住宿區跑向 King’s Cross，在 Granary Square 接入 Regent’s Canal towpath，沿運河往 Camden 方向跑約 1km 後折返。
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-rule pt-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-ink-muted">總距離</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">5.0–5.2 km</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">預估時間</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">45–55 分鐘</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">地形</dt>
                      <dd className="mt-0.5 font-semibold text-ink">大致平坦</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">備選方案</dt>
                      <dd className="mt-0.5 font-semibold text-ink">Russell Sq 短圈</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                  <a
                    href="https://wheretoruninlondon.co.uk/regents-canal/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-london hover:underline"
                  >
                    路線介紹 <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href="https://canalrivertrust.org.uk/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-london hover:underline"
                  >
                    Canal &amp; River Trust <ExternalLink className="h-3 w-3" />
                  </a>
                  <span>提醒：步道與自行車共用，雨天留意濕滑。</span>
                </div>
              </div>
            </div>
            <div className="border-t border-rule no-print">
              <LeafletMap
                pins={[]}
                runLoop={LONDON_RUN_ROUTE}
                runLoopColor="#245345"
                runLoopLabel="Regent’s Canal 5km 折返示意"
                heightClass="h-[300px]"
                markersOnly={[
                  { lat: 51.5233, lng: -0.126, color: '#1B2028', popup: '起點／終點：Russell Square 住宿區' },
                  { lat: 51.5355, lng: -0.1255, color: '#245345', popup: 'Granary Square：接入 Regent’s Canal' },
                  { lat: 51.539, lng: -0.1355, color: '#245345', popup: '運河段折返參考點' },
                ]}
              />
            </div>
          </article>

          {/* Paris Run Card */}
          <article className="overflow-hidden rounded-xl border border-rule bg-surface print-card">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="relative min-h-[220px] lg:col-span-5 bg-surface-muted">
                <img
                  src={parisRunImg}
                  alt="巴黎 Parc Monceau 清晨樹蔭慢跑道"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-between p-6 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-paris">巴黎主方案（暫定）· Day 10（10/4 一）07:10–08:00</span>
                    <button
                      type="button"
                      onClick={() => onOpenDay(10)}
                      className="font-medium text-brass hover:underline"
                    >
                      查看當日行程 →
                    </button>
                  </div>
                  <h3 className="mt-2 font-editorial text-xl font-semibold text-ink">
                    Parc Monceau 園內環狀 5km
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    由 Opéra／Grands Boulevards 住宿區搭地鐵至 Villiers 或 Monceau，再於園內以環狀路線累積約 5km（暫估約 1km 一圈、跑約 5 圈，實際以手錶校正）。
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-rule pt-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-ink-muted">公園開放</dt>
                      <dd className="mt-0.5 font-semibold text-ink tabular-nums">約 07:00 開門</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">路線型態</dt>
                      <dd className="mt-0.5 font-semibold text-ink">園內約 5 圈</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">環境</dt>
                      <dd className="mt-0.5 font-semibold text-ink">林蔭與景觀步道</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">替代方案</dt>
                      <dd className="mt-0.5 font-semibold text-ink">塞納河左岸河岸</dd>
                    </div>
                  </dl>
                </div>

                <p className="mt-4 text-xs text-ink-muted">
                  提醒：2027 年實際開園時間仍須確認；若改選塞納河左岸河岸步道，請留意觀光人潮與河岸施工狀況。
                </p>
              </div>
            </div>
            <div className="border-t border-rule no-print">
              <LeafletMap
                pins={[]}
                runLoop={PARIS_RUN_LOOP}
                runLoopColor="#234E70"
                runLoopLabel="Parc Monceau 環狀路線示意"
                heightClass="h-[300px]"
                markersOnly={[
                  { lat: 48.8784, lng: 2.306, color: '#1B2028', popup: 'Parc Monceau 入口參考點' },
                ]}
              />
            </div>
          </article>
        </div>
      )}

      {/* Sub-section 3: 7 Planning Principles */}
      {section === 'logic' && (
        <div className="space-y-6 animate-panel">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {planningPrinciples.map((p, idx) => (
              <div
                key={p.num}
                className={`rounded-xl border border-rule bg-surface p-6 print-card ${
                  idx === planningPrinciples.length - 1 ? 'md:col-span-2' : ''
                }`}
              >
                <div className="font-data text-xs font-semibold text-brass">原則 {p.num}</div>
                <h3 className="mt-1 font-editorial text-lg font-semibold text-ink">{p.title}</h3>
                <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-ink-secondary list-disc pl-5">
                  {p.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-rule bg-brass-soft/55 px-5 py-4 text-sm leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-brass">規劃目標：</strong>
            在有限的旅遊天數內，兼顧經典景點、文化體驗、美食、購物與休閒，讓旅程充實但不流於趕場。
          </div>
        </div>
      )}
    </div>
  );
}
