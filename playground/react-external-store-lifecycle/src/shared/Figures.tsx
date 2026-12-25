import { useId } from 'react';

type CodeProps = {
  title: string;
  code: string;
  /** 이 문자열이 들어 있는 줄을 강조한다 */
  marks?: string[];
  note?: string;
};

/** 실제 코드에서 기록용 코드를 덜어낸 핵심 조각 */
export function Code({ title, code, marks = [], note }: CodeProps) {
  const lines = code.trim().split('\n');
  return (
    <figure className="code">
      <figcaption>{title}</figcaption>
      <pre>
        {lines.map((line, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 바뀌지 않는 고정된 코드
            key={i}
            className={marks.some((mark) => line.includes(mark)) ? 'line marked' : 'line'}
          >
            {line || ' '}
          </span>
        ))}
      </pre>
      {note && <p className="hint">{note}</p>}
    </figure>
  );
}

type Box = { name: string; detail: string };
type StructureProps = {
  title: string;
  inside: Box[];
  outside: Box[];
  /** out: React 안 → 밖, in: 밖 → 안 */
  links: { direction: 'out' | 'in'; label: string; missing?: boolean }[];
  /** 화면이 사라졌다면 React 쪽과 연결을 흐리게 표시한다 */
  unmounted?: boolean;
};

/** React 안과 밖에 무엇이 있고, 어떻게 이어지는지 보여주는 구조도 */
export function Structure({ title, inside, outside, links, unmounted = false }: StructureProps) {
  const id = useId();
  const boxes = (items: Box[]) =>
    items.map(({ name, detail }) => (
      <div className="node" key={name}>
        <b>{name}</b>
        <span>{detail}</span>
      </div>
    ));

  return (
    <figure className={unmounted ? 'structure unmounted' : 'structure'} aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      <div className="structure-grid">
        <div className="side inside">
          <span className="side-title">React 안 {unmounted && '(화면 없음)'}</span>
          {boxes(inside)}
        </div>
        <ul className="links">
          {links.map(({ direction, label, missing }) => (
            <li key={label} className={`link ${direction}${missing ? ' missing' : ''}`}>
              {label}
            </li>
          ))}
        </ul>
        <div className="side">
          <span className="side-title">React 밖</span>
          {boxes(outside)}
        </div>
      </div>
    </figure>
  );
}

export type Step = {
  title: string;
  detail: string;
  /** 네 칸의 가격. 아직 그리지 않은 칸은 null */
  prices?: (number | null)[];
  tone?: 'bad' | 'good';
};

/** 시간이 흐르는 순서대로 보여주는 그림 */
export function Sequence({ title, steps }: { title: string; steps: Step[] }) {
  return (
    <figure className="sequence">
      <figcaption>{title}</figcaption>
      <ol>
        {steps.map((step) => (
          <li key={step.title} className={step.tone}>
            <b>{step.title}</b>
            {step.prices && (
              <span className="cells">
                {step.prices.map((price, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: 네 칸의 위치가 곧 의미다
                  <i key={i} className={price === 2000 ? 'changed' : ''}>
                    {price?.toLocaleString() ?? '–'}
                  </i>
                ))}
              </span>
            )}
            <span>{step.detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

type Lifetime = { name: string; bars: { from: number; to: number; label: string }[] };

/** 수명의 길이를 비교하는 고정된 타임라인 그림 */
export function Lifetimes({ title, rows }: { title: string; rows: Lifetime[] }) {
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <div className="timeline">
        {rows.map((row) => (
          <div className="timeline-row" key={row.name}>
            <b>{row.name}</b>
            <div className="track">
              {row.bars.map(({ from, to, label }) => (
                <div
                  className="bar alive"
                  key={from}
                  style={{ left: `${from}%`, width: `${to - from}%` }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
