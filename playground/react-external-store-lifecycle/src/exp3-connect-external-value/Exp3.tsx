import { useState } from 'react';
import { Code, Structure } from '../shared/Figures';
import { Predict } from '../shared/Predict';
import { TracePanel } from '../shared/TracePanel';
import { log } from '../shared/trace';
import { ReadOnlyPrice, SubscribedPrice, priceStore } from './PriceCards';

export function Exp3() {
  const [, setTick] = useState(0);

  const raisePrice = () => {
    const next = priceStore.getSnapshot() + 1000;
    log('외부 가격', `${next}원으로 변경`);
    priceStore.set(next);
  };

  return (
    <>
      <p>두 카드는 React 밖에 있는 같은 가격을 읽습니다. 차이는 변경 알림을 받는지뿐입니다.</p>
      <div className="columns">
        <Structure
          title="A. 읽기만 하기"
          inside={[{ name: '카드 A', detail: '렌더링할 때 읽는다' }]}
          links={[
            { direction: 'out', label: 'getSnapshot' },
            { direction: 'in', label: '알림 없음', missing: true },
          ]}
          outside={[{ name: 'priceStore', detail: '현재 가격' }]}
        />
        <Structure
          title="B. 구독하기"
          inside={[{ name: '카드 B', detail: '알림을 받으면 setPrice' }]}
          links={[
            { direction: 'out', label: 'subscribe' },
            { direction: 'in', label: '변경 알림' },
          ]}
          outside={[{ name: 'priceStore', detail: '현재 가격과 구독자 목록' }]}
        />
      </div>
      <div className="columns">
        <Code
          title="A 핵심 코드"
          marks={['getSnapshot']}
          code={`
function CardA() {
  const price = store.getSnapshot();
  return <b>{price}원</b>;
}`}
        />
        <Code
          title="B 핵심 코드"
          marks={['store.subscribe']}
          code={`
const [price, setPrice] =
  useState(() => store.getSnapshot());

useEffect(() => {
  const sync = () => setPrice(store.getSnapshot());
  sync();
  return store.subscribe(sync);
}, [store]);`}
        />
      </div>
      <Predict
        question="외부 가격을 올리면 두 카드는 어떻게 될까요?"
        options={['둘 다 바뀐다', 'B만 바뀐다', '둘 다 바뀌지 않는다']}
        answer={1}
        why="A도 바뀐 값을 읽을 수는 있지만, 다시 렌더링할 계기가 없습니다. 부모가 다시 렌더링되면 그때서야 새 가격을 읽습니다."
      />
      <section>
        <h2>실행</h2>
        <p className="hint">외부 가격 올리기 → 두 카드 비교 → 부모 다시 렌더링하기</p>
        <div className="actions">
          <button type="button" onClick={raisePrice}>
            외부 가격 올리기
          </button>
          <button type="button" onClick={() => setTick((tick) => tick + 1)}>
            부모 다시 렌더링하기
          </button>
        </div>
        <div className="columns">
          <ReadOnlyPrice />
          <SubscribedPrice />
        </div>
      </section>
      <TracePanel lanes={['외부 가격', 'A 렌더', 'B 렌더']} />
      <p className="files">
        코드: <code>src/exp3-connect-external-value/PriceCards.tsx</code>
      </p>
    </>
  );
}
