import { useEffect, useState } from 'react';
import { begin, log } from '../shared/trace';

export function OrderPage({ orderId }: { orderId: string }) {
  const [memo, setMemo] = useState('');

  // 의존성이 [] 이라 마운트와 언마운트 때 한 번씩만 실행된다.
  // 컴포넌트의 수명을 기록하려고 effect 를 빌려 쓴 것이다.
  useEffect(() => {
    const end = begin('컴포넌트', 'OrderPage');
    log('컴포넌트', '마운트');
    return () => {
      end();
      log('컴포넌트', '언마운트');
    };
  }, []);

  // orderId 에 맞춰 외부와의 동기화를 시작하고 멈춘다.
  useEffect(() => {
    const end = begin('effect', orderId);
    log('effect', `${orderId} 구독 시작`);
    return () => {
      end();
      log('effect', `${orderId} 구독 정리`);
    };
  }, [orderId]);

  return (
    <div className="screen">
      <strong>{orderId} 주문 화면</strong>
      <label>
        배송 메모 (컴포넌트의 state)
        <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="적어 보세요" />
      </label>
    </div>
  );
}
