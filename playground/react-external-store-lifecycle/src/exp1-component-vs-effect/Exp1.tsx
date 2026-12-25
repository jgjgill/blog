import { useState } from 'react';
import { Code, Structure } from '../shared/Figures';
import { Predict } from '../shared/Predict';
import { TracePanel } from '../shared/TracePanel';
import { OrderPage } from './OrderPage';

export function Exp1() {
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState(1);

  return (
    <>
      <p>컴포넌트의 수명과 effect의 수명은 같을까요? 주문 번호만 바꿔서 확인합니다.</p>
      <Structure
        title="effect는 화면과 외부 구독을 맞춥니다"
        unmounted={!open}
        inside={[
          { name: 'OrderPage', detail: `orderId = 주문 ${number}, 메모 state` },
          { name: 'effect', detail: 'orderId에 맞춰 동기화' },
        ]}
        links={[
          { direction: 'out', label: '구독 시작' },
          { direction: 'out', label: '구독 정리' },
        ]}
        outside={[{ name: '주문 상태 알림', detail: '주문마다 따로 구독' }]}
      />
      <Code
        title="핵심 코드"
        marks={['return () =>', '[orderId]']}
        code={`
function OrderPage({ orderId }) {
  const [memo, setMemo] = useState('');

  useEffect(() => {
    subscribeOrder(orderId);            // 시작
    return () => unsubscribeOrder(orderId); // 정리
  }, [orderId]);
}`}
      />
      <Predict
        question="화면을 연 채 주문 번호를 바꾸면 무엇이 끝났다가 다시 시작할까요?"
        options={['컴포넌트와 effect 모두', 'effect만', '아무것도 다시 시작하지 않음']}
        answer={1}
        why="컴포넌트는 그대로라 메모도 남습니다. orderId에 의존하는 effect만 정리되고 다시 시작합니다."
      />
      <section>
        <h2>실행</h2>
        <p className="hint">화면 열기 → 메모 적기 → 주문 번호 바꾸기 → 화면 닫기</p>
        <div className="actions">
          <button type="button" onClick={() => setOpen(!open)}>
            {open ? '화면 닫기' : '화면 열기'}
          </button>
          <button type="button" disabled={!open} onClick={() => setNumber(number + 1)}>
            주문 번호 바꾸기
          </button>
        </div>
        {open ? (
          <OrderPage orderId={`주문 ${number}`} />
        ) : (
          <div className="screen empty">화면 없음</div>
        )}
      </section>
      <TracePanel lanes={['컴포넌트', 'effect']} timeline={['컴포넌트', 'effect']} />
      <p className="files">
        코드: <code>src/exp1-component-vs-effect/OrderPage.tsx</code>
      </p>
    </>
  );
}
