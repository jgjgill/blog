import { useEffect, useRef } from 'react';
import { getEntries, getSpans, now, reset, subscribeTrace } from './trace';

type Props = {
  /** 이 실험에서 보여줄 기록의 종류 */
  lanes: string[];
  /** 막대로 보여줄 수명. 없으면 로그만 표시한다. */
  timeline?: string[];
};

const el = (tag: string, className: string, text = '') => {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
};

/**
 * 막대와 로그를 state 로 그리지 않고 DOM 에 직접 씁니다.
 * 로그 때문에 React 렌더가 추가되면, 관찰하려는 렌더링이 중단되고 다시 시작될 수 있습니다.
 */
export function TracePanel({ lanes, timeline = [] }: Props) {
  const barsRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLOListElement>(null);
  const laneKey = lanes.join('|');
  const timelineKey = timeline.join('|');

  useEffect(() => {
    const list = logRef.current;
    if (!list) return;
    const visibleLanes = laneKey.split('|');
    let source = getEntries();
    let drawn = 0;

    const draw = () => {
      if (source !== getEntries()) {
        source = getEntries();
        drawn = 0;
        list.replaceChildren();
      }
      for (; drawn < source.length; drawn++) {
        const { at, lane, text } = source[drawn];
        const laneIndex = visibleLanes.indexOf(lane);
        if (laneIndex < 0) continue;
        const row = el('li', '');
        row.append(
          el('time', '', `${(at / 1000).toFixed(2)}초`),
          el('span', `lane lane-${laneIndex}`, lane),
          el('span', '', text),
        );
        list.append(row);
      }
      list.scrollTop = list.scrollHeight;
    };
    draw();
    return subscribeTrace(draw);
  }, [laneKey]);

  useEffect(() => {
    const box = barsRef.current;
    if (!box || !timelineKey) return;

    const draw = () => {
      const total = Math.max(12_000, now());
      box.replaceChildren(
        ...timelineKey.split('|').map((lane) => {
          const row = el('div', 'timeline-row');
          const track = el('div', 'track');
          for (const span of getSpans().filter((s) => s.lane === lane)) {
            const bar = el('div', span.end === null ? 'bar alive' : 'bar', span.label);
            bar.style.left = `${(span.start / total) * 100}%`;
            bar.style.width = `${(((span.end ?? now()) - span.start) / total) * 100}%`;
            track.append(bar);
          }
          row.append(el('b', '', lane), track);
          return row;
        }),
      );
    };
    draw();
    const timer = setInterval(draw, 100);
    return () => clearInterval(timer);
  }, [timelineKey]);

  return (
    <section>
      <div className="panel-title">
        <h2>기록</h2>
        <button type="button" className="quiet" onClick={reset}>
          기록 지우기
        </button>
      </div>
      {timelineKey && (
        <>
          <p className="hint">진한 막대는 지금 살아 있는 것, 흐린 막대는 끝난 것입니다.</p>
          <div ref={barsRef} className="timeline" />
        </>
      )}
      <ol ref={logRef} className="log" />
    </section>
  );
}
