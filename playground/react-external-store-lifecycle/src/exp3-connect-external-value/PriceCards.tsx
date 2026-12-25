import { useEffect, useState } from 'react';
import { type Store, createStore } from '../shared/createStore';
import { log } from '../shared/trace';

export const priceStore = createStore(1000);

/** A. 렌더링할 때 읽기만 한다. 값이 바뀌어도 React 에 알려주는 코드가 없다. */
export function ReadOnlyPrice() {
  const price = priceStore.getSnapshot();
  log('A 렌더', `${price}원`);
  return <PriceCard title="A. 읽기만 하기" price={price} />;
}

/** B. effect 로 구독하고, 알림을 받으면 state 를 바꿔 다시 렌더링한다. */
export function SubscribedPrice() {
  const price = usePriceWithEffect(priceStore);
  log('B 렌더', `${price}원`);
  return <PriceCard title="B. effect로 구독하기" price={price} />;
}

export function usePriceWithEffect(store: Store<number>) {
  const [price, setPrice] = useState(() => store.getSnapshot());

  useEffect(() => {
    const sync = () => setPrice(store.getSnapshot());
    sync(); // 첫 렌더와 구독 사이에 값이 바뀌었을 수 있으므로 다시 읽는다
    return store.subscribe(sync);
  }, [store]);

  return price;
}

function PriceCard({ title, price }: { title: string; price: number }) {
  return (
    <div className="screen">
      <strong>{title}</strong>
      <span className="big">{price.toLocaleString()}원</span>
    </div>
  );
}
