import { useState } from 'react';
import { Code, Structure } from '../shared/Figures';
import { Predict } from '../shared/Predict';
import { TracePanel } from '../shared/TracePanel';
import { UploadPage } from './UploadScreens';

export function Exp2() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <p>
        파일을 올리는 6초 사이에 페이지를 떠납니다. 화면의 수명과 업로드의 수명을 비교하세요. 실제로
        파일을 전송하지는 않습니다.
      </p>
      <div className="columns">
        <Structure
          title="A. 진행률의 주인이 컴포넌트"
          unmounted={!open}
          inside={[{ name: '업로드 화면 A', detail: 'progress state를 가진다' }]}
          links={[
            { direction: 'out', label: '업로드 시작' },
            { direction: 'in', label: 'setProgress' },
          ]}
          outside={[{ name: '실행 중인 uploadFile()', detail: '6초 동안 올린다' }]}
        />
        <Structure
          title="B. 진행률의 주인이 service"
          unmounted={!open}
          inside={[{ name: '업로드 화면 B', detail: 'progress를 읽어서 보여준다' }]}
          links={[
            { direction: 'out', label: 'upload() 호출' },
            { direction: 'in', label: '변경 알림' },
          ]}
          outside={[{ name: 'uploadService', detail: 'progress와 upload()를 가진다' }]}
        />
      </div>
      <div className="columns">
        <Code
          title="A 핵심 코드"
          marks={['useState']}
          code={`
function UploadA() {
  const [progress, setProgress] = useState(null);

  async function upload() {
    setProgress(0);
    await uploadFile(setProgress);
  }
}`}
        />
        <Code
          title="B 핵심 코드"
          marks={['const progress = createStore']}
          code={`
// 컴포넌트 밖
const progress = createStore(null);

const uploadService = {
  async upload() {
    progress.set(0);
    await uploadFile(progress.set);
  },
};`}
        />
      </div>
      <Predict
        question="A와 B 모두 파일을 올리고 바로 떠났다가, 업로드 도중에 돌아오면 어떻게 될까요?"
        options={[
          '떠날 때 둘 다 업로드가 멈춘다',
          '업로드는 둘 다 계속되지만 B만 진행률을 보여준다',
          '업로드도 진행률도 둘 다 유지된다',
        ]}
        answer={1}
        why="페이지를 떠나도 이미 시작한 업로드는 계속됩니다. 다만 A는 진행률을 보관할 state가 화면과 함께 사라졌고, B는 service에 남아 있습니다."
      />
      <section>
        <h2>실행</h2>
        <p className="hint">
          페이지 들어가기 → A와 B 파일 올리기 → 바로 페이지 떠나기 → 2초쯤 뒤에 돌아오기
        </p>
        <div className="actions">
          <button type="button" onClick={() => setOpen(!open)}>
            {open ? '페이지 떠나기' : '페이지 들어가기'}
          </button>
        </div>
        {open ? <UploadPage /> : <div className="screen empty">업로드 페이지 없음</div>}
      </section>
      <TracePanel
        lanes={['화면', 'A 업로드', 'B 업로드']}
        timeline={['화면', 'A 업로드', 'B 업로드']}
      />
      <p className="files">
        코드: <code>src/exp2-screen-vs-upload/UploadScreens.tsx</code>,{' '}
        <code>uploadService.ts</code>
      </p>
    </>
  );
}
