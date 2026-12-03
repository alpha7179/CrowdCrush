import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useInView } from '../hooks/useInView';
import { Block } from '../components/Block';
import { FeatureCard } from '../components/FeatureCard';
import { IncidentChart } from '../components/IncidentChart';
import { PageHeader } from '../components/PageHeader';
import { PositioningMap, type Side } from '../components/PositioningMap';
import { ScrollStatement } from '../components/ScrollStatement';
import { TagList } from '../components/TagList';
import { Timeline, TimelineItem } from '../components/Timeline';
import { useLang } from '../hooks/useLang';
import { SURVEY_URL } from '../data/constants';

function Emphasis({ text }: { text: string }) {
  const parts = text.split(/\[\[(.+?)\]\]/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="font-bold text-accent">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

const SCENARIO_META = ['Street Scene', 'Subway Scene'];
const LEVEL_IMAGES = ['/Street.png', '/Subway.png'];
const FLOW_START = ['STEP 01', 'STEP 02', 'STEP 03', 'STEP 04'];
function SubHeading({
  code,
  title,
  plain = false,
  large = false,
}: {
  code?: string;
  title: string;
  plain?: boolean;
  large?: boolean;
}) {
  return (
    <h3
      className={`flex items-baseline justify-between pb-3 font-display text-strong ${large ? 'text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em]' : 'text-xl font-bold tracking-[-0.02em]'} ${plain ? '' : 'border-b border-strong/40'}`}
    >
      <span>{title}</span>
      {code && <span className="font-mono text-xs font-normal text-accent">{code}</span>}
    </h3>
  );
}

export default function Home() {
  const { ui, pick } = useLang();
  const h = ui.home;

  const [activeSide, setActiveSide] = useState<Side | null>(null);
  const [tableRef, tableSeen] = useInView<HTMLDivElement>(0.2);

  const positioningMaps = h.positioning.maps.map((m) => ({
    ...m,
    points: [
      { label: h.positioning.legacyPoint, x: 0.25, y: 0.25 },
      { label: 'CrowdCrush', x: 0.75, y: 0.75, highlight: true },
    ],
  }));

  return (
    <>
      <PageHeader
        page="overview"
        actions={
          <a
            href={SURVEY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-12 items-center gap-5 rounded-full border border-accent pl-6 pr-1.5 text-sm font-semibold tracking-[-0.01em] text-strong transition-colors duration-300 hover:bg-accent hover:text-on-accent"
          >
            <span>{pick({ ko: '설문조사', en: 'Survey' })}</span>
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-accent text-on-accent transition-colors duration-300 group-hover:bg-on-accent group-hover:text-accent"
            >
              <ArrowUpRight size={16} strokeWidth={1.75} />
            </span>
          </a>
        }
      />

      <ScrollStatement text={h.statement} label={h.statementLabel} />

      <Block label={h.sections.coreValues}>
        <div className="space-y-12">
          <div className="space-y-5">
            <SubHeading title={h.sections.coreValuesSub} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
              {h.values.map((v, i) => (
                <FeatureCard
                  key={v.title}
                  index={i + 1}
                  eyebrow={`VALUE 0${i + 1}`}
                  alignTops
                  meta=""
                  title={v.title}
                  desc={v.desc}
                  footer={<TagList tags={[`“${v.msg}”`]} />}
                />
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <SubHeading title={h.sections.coreGoals} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
              {h.goals.map((g, i) => (
                <FeatureCard
                  key={g.title}
                  index={i + 1}
                  eyebrow={`GOAL 0${i + 1}`}
                  alignTops
                  meta=""
                  title={g.title}
                  desc={g.desc}
                />
              ))}
            </div>
          </div>
        </div>
      </Block>

      <Block label={h.sections.background}>
        <p className="text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.3] font-normal tracking-[-0.03em] text-balance text-strong">
          {h.backgroundLead.first}
          <br />
          <span className="font-bold">
            {h.backgroundLead.before}
            <span className="text-accent">{h.backgroundLead.highlight}</span>
            {h.backgroundLead.after}
          </span>
        </p>
        <div className="mt-16">
          <IncidentChart />
        </div>
      </Block>

      <Block label={h.sections.problem} count={2}>
        <div className="space-y-12">
          {h.limits.map((l) => (
            <div key={l.title}>
              <h3 className="flex items-baseline justify-between font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em] text-strong">
                <span>{l.title}</span>
              </h3>
              <p className="mt-3 text-[clamp(1.125rem,1.8vw,1.5rem)] leading-[1.4] tracking-[-0.02em] text-balance text-muted">
                {l.lead} {l.leadPredicate}
              </p>
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
                {l.points.map((p, i) => (
                  <FeatureCard
                    key={p.head}
                    index={i + 1}
                    eyebrow={`POINT 0${i + 1}`}
                    meta=""
                    title={p.head}
                    desc={p.desc}
                    alignTops
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block label={h.sections.positioning} count={2}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
          {positioningMaps.map((m) => (
            <PositioningMap
              key={m.title}
              title={m.title}
              xAxis={m.x}
              yAxis={m.y}
              points={m.points}
              activeSide={activeSide}
              onHoverSide={setActiveSide}
            />
          ))}
        </div>
        <div ref={tableRef} className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-base">
            <thead>
              <tr className="border-b border-strong/40">
                <th
                  scope="col"
                  className="py-3 pr-8 font-mono text-sm font-semibold uppercase tracking-[0.08em] text-strong"
                >
                  {h.positioning.headers.axis}
                </th>
                <th
                  scope="col"
                  onMouseEnter={() => setActiveSide('legacy')}
                  onMouseLeave={() => setActiveSide(null)}
                  className={`py-3 pr-8 font-mono text-sm font-semibold uppercase tracking-[0.08em] transition-all duration-300 ${
                    activeSide === 'ours' ? 'opacity-30' : ''
                  } ${activeSide === 'legacy' ? 'text-strong' : 'text-muted'}`}
                >
                  {h.positioning.headers.legacy}
                </th>
                <th
                  scope="col"
                  onMouseEnter={() => setActiveSide('ours')}
                  onMouseLeave={() => setActiveSide(null)}
                  className={`py-3 font-mono text-sm font-semibold uppercase tracking-[0.08em] text-accent transition-all duration-300 ${
                    activeSide === 'legacy' ? 'opacity-30' : ''
                  }`}
                >
                  {h.positioning.headers.ours}
                </th>
              </tr>
            </thead>
            <tbody>
              {h.positioning.rows.map((r, i) => (
                <tr
                  key={r.axis}
                  className="border-b border-line"
                  style={{
                    opacity: tableSeen ? 1 : 0,
                    transition: `opacity 700ms var(--ease) ${i * 110}ms`,
                  }}
                >
                  <th
                    scope="row"
                    className="py-3 pr-8 align-top font-mono text-sm font-semibold uppercase tracking-[0.08em] text-strong"
                  >
                    {r.axis}
                  </th>
                  <td
                    onMouseEnter={() => setActiveSide('legacy')}
                    onMouseLeave={() => setActiveSide(null)}
                    className={`py-3 pr-8 align-top leading-[1.5] transition-all duration-300 ${
                      activeSide === 'legacy' ? 'text-strong' : 'text-muted'
                    } ${activeSide === 'ours' ? 'opacity-30' : ''}`}
                  >
                    {r.legacy}
                  </td>
                  <td
                    onMouseEnter={() => setActiveSide('ours')}
                    onMouseLeave={() => setActiveSide(null)}
                    className={`py-3 align-top leading-[1.5] font-medium text-strong transition-all duration-300 ${
                      activeSide === 'legacy' ? 'opacity-30' : ''
                    }`}
                  >
                    {r.ours}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-10 max-w-[44em] text-lg leading-[1.8] text-muted">{h.positioning.note}</p>
      </Block>

      <Block label={h.sections.levelDesign} count={2}>
        <p className="mb-12 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.3] font-normal tracking-[-0.03em] text-balance text-strong">
          <Emphasis text={h.levelDesign.intro} />
        </p>
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2">
          {h.levelDesign.stages.map((sc, si) => (
            <FeatureCard
              key={SCENARIO_META[si]}
              index={si + 1}
              eyebrow={sc.eyebrow}
              meta={SCENARIO_META[si] ?? ''}
              title={sc.title}
              desc={sc.desc}
              alignTops
              bodyMedia={
                si < 2 ? (
                  <img
                    src={si === 0 ? '/stage-01.png' : '/stage-02.png'}
                    alt=""
                    loading="lazy"
                    className="block aspect-[16/10] w-full object-cover"
                  />
                ) : undefined
              }
            />
          ))}
        </div>
      </Block>

      <Block label={h.sections.flow} count={4}>
        <Timeline>
          {h.flow.map((step, i) => (
            <TimelineItem
              key={FLOW_START[i]}
              start={FLOW_START[i] ?? ''}
              end={step.end}
              duration={step.duration}
              present={i === 3}
              title={step.title}
              subtitle={step.subtitle}
            >
              <ul className="mt-4 space-y-2.5 text-muted">
                {step.bullets.map((b) => (
                  <li key={b} className="flex max-w-[44em] gap-3 leading-[1.8]">
                    <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-accent" />
                    {b}
                  </li>
                ))}
              </ul>
            </TimelineItem>
          ))}
        </Timeline>
      </Block>

      <Block label={h.sections.levelFlow} count={2}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2">
          {h.levels.map((lv, i) => (
            <FeatureCard
              key={lv.meta}
              index={i + 1}
              eyebrow={lv.eyebrow}
              meta={lv.meta}
              title={lv.title}
              desc={lv.desc}
              bodyMedia={
                <img
                  src={LEVEL_IMAGES[i] ?? ''}
                  alt=""
                  loading="lazy"
                  className="block h-auto w-full"
                />
              }
              footer={<TagList tags={lv.tags} />}
            />
          ))}
        </div>
      </Block>

      <Block label={h.sections.immersive} count={2}>
        <div className="space-y-12">
          <div className="space-y-5">
            <SubHeading title={h.sections.multisensory} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
              {h.senses.map((s, i) => (
                <FeatureCard
                  key={s.title}
                  index={i + 1}
                  eyebrow={s.channel}
                  meta=""
                  title={s.title}
                  desc={s.desc}
                  footer={<TagList tags={s.tags} />}
                />
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <SubHeading title={h.sections.actionTraining} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
              {h.actions.rows.map((a, i) => (
                <FeatureCard
                  key={a.head}
                  index={i + 1}
                  eyebrow={`ACTION 0${i + 1}`}
                  meta=""
                  title={a.head}
                  desc={a.desc}
                  footer={<TagList tags={a.tags ?? []} />}
                />
              ))}
            </div>
          </div>
        </div>
      </Block>

      <Block label={h.sections.personalized} count={2}>
        <div className="space-y-12">
          <div className="space-y-5">
            <SubHeading title={h.sections.personalizedFeedback} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-3">
              {h.feedback.rows.map((r, i) => (
                <FeatureCard
                  key={r.head}
                  index={i + 1}
                  eyebrow={`FEEDBACK 0${i + 1}`}
                  meta=""
                  title={r.head}
                  desc={r.desc}
                />
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <SubHeading title={h.sections.voiceQa} plain large />
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
              {h.voice.rows.map((r, i) => (
                <FeatureCard
                  key={r.head}
                  index={i + 1}
                  eyebrow={`ASSISTANT 0${i + 1}`}
                  meta=""
                  title={r.head}
                  desc={r.desc}
                  footer={<TagList tags={r.sub ? [r.sub] : []} />}
                />
              ))}
            </div>
          </div>
        </div>
      </Block>

      <Block label={h.sections.tech} count={h.techRows.length}>
        <ol className="focus-list">
          {h.techRows.map((r, i) => (
            <li key={r.head}>
              <div className="hover-row group grid grid-cols-1 items-baseline gap-x-6 gap-y-2 border-b border-line py-6 md:grid-cols-[16rem_1fr]">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-muted transition-colors group-hover:text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-muted">
                    {r.head}
                  </p>
                </div>
                <p className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight font-semibold tracking-[-0.03em] text-strong">
                  {r.value}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Block>
    </>
  );
}
