import { usePriceWithEffect } from '../exp3-connect-external-value/PriceCards';
import { Code, Sequence } from '../shared/Figures';
import { Predict } from '../shared/Predict';
import { TracePanel } from '../shared/TracePanel';
import { type PriceTileProps, SlowPriceView, TEARING_LANES, TearingLab } from './TearingLab';

// 실험 3에서 잘 동작하던 effect 구독을 그대로 쓴다.
function EffectPriceTile({ label, store }: PriceTileProps) {
  const price = usePriceWithEffect(store);
  return <SlowPriceView label={label} price={price} />;
}

export function Exp4() {
  return (
    <>
      <p>
        네 칸은 같은 가격을 읽습니다. React가 끊어 가며 그리는 사이에 가격을 1,000원에서 2,000원으로
        바꿉니다.
      </p>
      <Code
        title="핵심 코드"
        marks={['startTransition', 'store.set(2000)']}
        code={`
// 네 칸이 각자 가격을 읽는다. 한 칸을 그리는 데 0.4초
function EffectPriceTile() {
  const price = usePriceWithEffect(store); // 실험 3의 B
  return <SlowPriceView price={price} />;
}

startTransition(() => openTiles());        // 끊어 가며 그린다
setTimeout(() => store.set(2000), 300);    // 그리는 도중 바뀐다`}
      />
      <Predict
        question="실험 3의 effect 구독을 쓰면, 처음 나타나는 네 칸의 가격은 어떨까요?"
        options={['모두 1,000원', '모두 2,000원', '1,000원과 2,000원이 섞임']}
        answer={2}
        why="칸마다 읽은 시점이 달라서 섞입니다. effect의 sync()는 화면에 반영된 뒤 실행되므로, 섞인 결과가 들어간 다음에야 고칩니다."
      >
        <Sequence
          title="effect 구독: 넣고 나서 고친다 (섞이는 칸 수는 실행마다 다를 수 있음)"
          steps={[
            { title: '1. 두 칸 렌더', prices: [1000, 1000, null, null], detail: '1,000원을 읽음' },
            { title: '2. 가격 변경', detail: '외부 가격이 2,000원이 됨' },
            { title: '3. 나머지 렌더', prices: [1000, 1000, 2000, 2000], detail: '2,000원을 읽음' },
            {
              title: '4. DOM에 반영',
              prices: [1000, 1000, 2000, 2000],
              detail: '섞인 결과가 들어감',
              tone: 'bad',
            },
            {
              title: '5. effect의 sync()',
              prices: [2000, 2000, 2000, 2000],
              detail: '다시 읽고 고침',
              tone: 'good',
            },
          ]}
        />
      </Predict>
      <section>
        <h2>실행</h2>
        <TearingLab PriceTile={EffectPriceTile} />
      </section>
      <TracePanel lanes={TEARING_LANES} />
      <p className="files">
        코드: <code>src/exp4-tearing/Exp4.tsx</code>, <code>TearingLab.tsx</code>
      </p>
    </>
  );
}
