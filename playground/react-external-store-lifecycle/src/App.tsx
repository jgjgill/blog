import { useEffect, useState } from 'react';
import { Overview } from './exp0-overview/Overview';
import { Exp1 } from './exp1-component-vs-effect/Exp1';
import { Exp2 } from './exp2-screen-vs-upload/Exp2';
import { Exp3 } from './exp3-connect-external-value/Exp3';
import { Exp4 } from './exp4-tearing/Exp4';
import { Exp5 } from './exp5-use-sync-external-store/Exp5';
import { reset } from './shared/trace';

const experiments = [
  { title: '전체 그림', Component: Overview },
  { title: '1. 컴포넌트와 effect', Component: Exp1 },
  { title: '2. 화면과 업로드', Component: Exp2 },
  { title: '3. 외부 값 연결', Component: Exp3 },
  { title: '4. tearing', Component: Exp4 },
  { title: '5. useSyncExternalStore', Component: Exp5 },
];

export function App() {
  const [index, setIndex] = useState(0);
  const { title, Component } = experiments[index];

  return (
    <>
      <nav aria-label="실험 선택">
        {experiments.map((experiment, i) => (
          <button
            type="button"
            key={experiment.title}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {experiment.title}
          </button>
        ))}
      </nav>
      <main key={index}>
        <ResetTrace />
        <h1>{title}</h1>
        <Component />
      </main>
    </>
  );
}

/** 탭을 옮기면 이전 실험의 기록을 지운다. */
function ResetTrace() {
  useEffect(() => reset(), []);
  return null;
}
