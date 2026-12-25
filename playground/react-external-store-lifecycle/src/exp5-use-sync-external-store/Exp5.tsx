import { useSyncExternalStore } from 'react';
import {
  type PriceTileProps,
  SlowPriceView,
  TEARING_LANES,
  TearingLab,
} from '../exp4-tearing/TearingLab';
import { Code, Sequence, Structure } from '../shared/Figures';
import { Predict } from '../shared/Predict';
import { TracePanel } from '../shared/TracePanel';
import { SnapshotRulesLab } from './SnapshotRulesLab';

// 실험 4와 다른 점은 가격을 읽는 훅뿐이다.
function ExternalStorePriceTile({ label, store }: PriceTileProps) {
  const price = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return <SlowPriceView label={label} price={price} />;
}

export function Exp5() {
  return (
    <>
      <p>실험 4에서 가격을 읽는 훅만 바꿨습니다. 가격이 바뀌는 시점은 같습니다.</p>
      <Structure
        title="React가 직접 값을 읽고 확인합니다"
        inside={[{ name: 'useSyncExternalStore', detail: '렌더링할 때 읽은 값을 기억한다' }]}
        links={[
          { direction: 'out', label: 'subscribe' },
          { direction: 'in', label: '변경 알림' },
          { direction: 'out', label: 'getSnapshot' },
        ]}
        outside={[{ name: 'store', detail: '실험 4와 같은 외부 가격' }]}
      />
      <Code
        title="핵심 코드"
        marks={['useSyncExternalStore(']}
        code={`
function ExternalStorePriceTile() {
  const price = useSyncExternalStore(
    store.subscribe,    // 언제 바뀌었나
    store.getSnapshot,  // 지금 값은 무엇인가
  );
  return <SlowPriceView price={price} />;
}`}
      />
      <Predict
        question="그리는 도중 가격이 바뀐 것을 React가 발견하면 어떻게 할까요?"
        options={[
          '섞인 결과를 화면에 넣고 나중에 고친다',
          '섞인 결과를 넣지 않고 처음부터 다시 그린다',
          '바뀐 가격을 무시하고 1,000원으로 그린다',
        ]}
        answer={1}
        why="렌더 기록에는 섞인 값이 남지만 DOM 기록에는 없습니다. React가 DOM에 넣기 전에 값을 다시 확인하고, 중간에 쉬지 않고 새로 그리기 때문입니다."
      >
        <Sequence
          title="useSyncExternalStore: 확인하고 나서 넣는다"
          steps={[
            { title: '1. 두 칸 렌더', prices: [1000, 1000, null, null], detail: '1,000원을 읽음' },
            { title: '2. 가격 변경', detail: '외부 가격이 2,000원이 됨' },
            {
              title: '3. 넣기 전에 확인',
              prices: [1000, 1000, 2000, 2000],
              detail: '읽은 값이 달라져서 버림',
              tone: 'bad',
            },
            {
              title: '4. 쉬지 않고 다시 렌더',
              prices: [2000, 2000, 2000, 2000],
              detail: '모두 같은 값을 읽음',
            },
            {
              title: '5. DOM에 반영',
              prices: [2000, 2000, 2000, 2000],
              detail: '일관된 결과만 들어감',
              tone: 'good',
            },
          ]}
        />
      </Predict>
      <section>
        <h2>실행 1: 같은 실험, 다른 훅</h2>
        <TearingLab PriceTile={ExternalStorePriceTile} />
      </section>
      <section>
        <h2>실행 2: getSnapshot 규칙 어기기</h2>
        <p className="hint">
          구현을 고르고 store 값을 올려 보세요. 화면의 값과 기록의 실제 값을 비교합니다.
        </p>
        <Code
          title="세 가지 getSnapshot"
          marks={['state.count += 1', '({ ...state })']}
          code={`
// 올바른 구현: 바뀔 때만 새 객체로 교체
getSnapshot = () => state;
increase = () => { state = { count: state.count + 1 }; };

// 객체를 직접 수정: 참조가 그대로
getSnapshot = () => state;
increase = () => { state.count += 1; };

// 매번 새 객체 반환: 읽을 때마다 참조가 다름
getSnapshot = () => ({ ...state });`}
        />
        <SnapshotRulesLab />
      </section>
      <TracePanel lanes={[...TEARING_LANES, '규칙 실험']} />
      <p className="files">
        코드: <code>src/exp5-use-sync-external-store/Exp5.tsx</code>, <code>snapshotRules.ts</code>
      </p>
    </>
  );
}
