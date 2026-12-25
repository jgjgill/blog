import { type ComponentType, startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { type Store, createStore } from '../shared/createStore';
import { log } from '../shared/trace';
import { type Result, watchTiles } from './watchTiles';

export type PriceTileProps = { label: string; store: Store<number> };
type Run = { id: number; store: Store<number> };

const LABELS = ['상품 카드', '장바구니', '주문 요약', '결제 버튼'];

export const TEARING_LANES = ['렌더', '외부 가격', 'DOM', '화면'];

/** 네 칸을 그리는 도중에 외부 가격을 바꾼다. 가격을 읽는 방법은 PriceTile 이 정한다. */
export function TearingLab({ PriceTile }: { PriceTile: ComponentType<PriceTileProps> }) {
  const [run, setRun] = useState<Run | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef(() => {});

  useEffect(() => () => cleanupRef.current(), []);

  const start = () => {
    if (!boxRef.current) return;
    cleanupRef.current();
    const store = createStore(1000);
    setRun(null);
    setResult(null);
    setRunning(true);

    const stopWatching = watchTiles(boxRef.current, 2000, (next) => {
      setResult(next);
      setRunning(false);
    });

    // 중간에 끊어 가며 그려도 되는 렌더링으로 네 칸을 연다.
    startTransition(() => setRun({ id: Date.now(), store }));

    // 한 칸에 0.4초가 걸리므로, 앞의 몇 칸만 그린 상태에서 가격이 바뀐다.
    const timer = setTimeout(() => {
      log('외부 가격', '1,000 → 2,000');
      store.set(2000);
    }, 300);

    cleanupRef.current = () => {
      stopWatching();
      clearTimeout(timer);
    };
  };

  // 결과를 표시할 때 느린 네 칸까지 다시 렌더링하지 않도록 재사용한다.
  const tiles = useMemo(
    () =>
      run &&
      LABELS.map((label) => (
        <PriceTile key={`${run.id}-${label}`} label={label} store={run.store} />
      )),
    [run, PriceTile],
  );

  return (
    <>
      <div className="actions">
        <button type="button" disabled={running} onClick={start}>
          {running ? '실행 중' : '네 칸 그리기'}
        </button>
      </div>
      <div ref={boxRef} className="tiles">
        {tiles}
      </div>
      <dl className="result" aria-live="polite">
        <div>
          <dt>섞인 가격이 DOM에 들어갔나?</dt>
          <dd>{result ? (result.tornInDom ? '예' : '아니요') : '실행 전'}</dd>
        </div>
        <div>
          <dt>섞인 가격이 화면에 그려졌나?</dt>
          <dd>{result ? (result.tornOnScreen ? '예' : '아니요') : '실행 전'}</dd>
        </div>
      </dl>
    </>
  );
}

/** 읽은 가격을 기록하고 일부러 0.4초 동안 느리게 그린다. */
export function SlowPriceView({ label, price }: { label: string; price: number }) {
  log('렌더', `${label}: ${price.toLocaleString()}`);
  const startedAt = performance.now();
  while (performance.now() - startedAt < 400) {
    // 무거운 화면을 흉내 낸다
  }

  return (
    <div className={price === 2000 ? 'tile changed' : 'tile'} data-price={price}>
      {label}
      <b>{price.toLocaleString()}원</b>
    </div>
  );
}
