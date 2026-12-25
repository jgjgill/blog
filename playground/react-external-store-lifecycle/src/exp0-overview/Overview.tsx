import { Lifetimes, Structure } from '../shared/Figures';

export function Overview() {
  return (
    <>
      <p>
        파일 업로드 화면을 예로 다섯 개념을 이어 봅니다. 화면이 사는 시간과 업로드가 사는 시간은
        다릅니다.
      </p>
      <section>
        <h2>무엇이 언제까지 살아 있나</h2>
        <Lifetimes
          title="업로드 중에 페이지를 떠났다가 돌아올 때"
          rows={[
            {
              name: '컴포넌트',
              bars: [
                { from: 0, to: 40, label: '업로드 페이지' },
                { from: 75, to: 100, label: '다시 들어옴' },
              ],
            },
            {
              name: 'effect',
              bars: [
                { from: 0, to: 20, label: '구독 1' },
                { from: 20.5, to: 40, label: '구독 2' },
                { from: 75, to: 100, label: '구독 2' },
              ],
            },
            { name: '업로드', bars: [{ from: 25, to: 60, label: '시작부터 완료까지' }] },
            { name: 'service', bars: [{ from: 0, to: 100, label: '모듈에 있는 진행률' }] },
          ]}
        />
        <p>
          <strong>컴포넌트 생명주기</strong>는 첫 줄, <strong>비즈니스 생명주기</strong>는 셋째
          줄입니다. effect는 컴포넌트가 있는 동안에도 여러 번 끝나고 시작할 수 있습니다.
        </p>
      </section>
      <section>
        <h2>어떻게 이어지나</h2>
        <Structure
          title="화면과 service가 주고받는 것"
          inside={[
            { name: '컴포넌트', detail: '값을 화면에 보여준다' },
            { name: 'useSyncExternalStore', detail: '밖의 값을 안전하게 읽는다' },
          ]}
          links={[
            { direction: 'out', label: 'subscribe: 바뀌면 알려줘' },
            { direction: 'in', label: '알림: 바뀌었어' },
            { direction: 'out', label: 'getSnapshot: 지금 값은?' },
          ]}
          outside={[{ name: 'service (store)', detail: '진행률과 upload()의 주인' }]}
        />
        <p>
          <strong>tearing</strong>은 이 연결에서 생기는 문제입니다. React가 화면을 그리는 도중 밖의
          값이 바뀌면, 한 화면에 옛 값과 새 값이 섞일 수 있습니다.
        </p>
      </section>
      <section>
        <h2>실험에서 확인할 질문</h2>
        <ol>
          <li>effect의 수명은 컴포넌트의 수명과 같은가?</li>
          <li>화면이 사라지면 업로드도 멈추는가?</li>
          <li>밖의 값이 바뀐 것을 React는 어떻게 아는가?</li>
          <li>그리는 도중에 값이 바뀌면 무엇이 보이는가?</li>
          <li>useSyncExternalStore는 그 문제를 언제 막는가?</li>
        </ol>
      </section>
    </>
  );
}
