import { useRef, useState, useSyncExternalStore } from 'react';

// 화면에 보이는 진행률과 실제 업로드의 진행률을 나란히 보여주는 예제.
// 화면은 버튼을 누를 때마다 실제로 마운트되고 언마운트된다.
// owner로 진행률의 주인을 바꾸면, 다시 돌아왔을 때 보이는 값이 달라진다.

type Progress = number | null;
type OnProgress = (percent: number) => void;
type Upload = (onProgress: OnProgress) => void;

// 파일을 7초 동안 올리는 흉내만 낸다. 실제로 전송하지는 않는다.
async function uploadFile(onProgress: OnProgress) {
  for (let percent = 10; percent <= 100; percent += 10) {
    await new Promise((resolve) => setTimeout(resolve, 700));
    onProgress(percent);
  }
}

const isUploading = (progress: Progress) => progress !== null && progress < 100;

/** 진행률의 주인이 컴포넌트인 화면. 언마운트되면 progress도 사라진다. */
function ComponentOwnedPage({ upload }: { upload: Upload }) {
  const [progress, setProgress] = useState<Progress>(null);

  const handleUpload = () => {
    setProgress(0);
    upload(setProgress);
  };

  return <UploadView progress={progress} onUpload={handleUpload} />;
}

/** 진행률의 주인이 service인 화면. 언마운트되면 구독만 끝난다. */
function ServiceOwnedPage({ service, upload }: { service: UploadService; upload: Upload }) {
  const progress = useSyncExternalStore(
    service.subscribe,
    service.getProgress,
    service.getProgress, // 블로그를 빌드할 때 쓰는 초깃값
  );

  return <UploadView progress={progress} onUpload={() => service.upload(upload)} />;
}

type UploadService = ReturnType<typeof createUploadService>;

function createUploadService() {
  let progress: Progress = null;
  const listeners = new Set<() => void>();

  const setProgress = (next: number) => {
    progress = next;
    for (const listener of listeners) listener();
  };

  return {
    getProgress: () => progress,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    upload(upload: Upload) {
      setProgress(0);
      upload(setProgress);
    },
  };
}

function UploadView({ progress, onUpload }: { progress: Progress; onUpload: () => void }) {
  return (
    <>
      <Bar label="화면의 진행률" progress={progress} color="var(--color-fg)" />
      <button
        type="button"
        className={`${button} mt-4`}
        disabled={isUploading(progress)}
        onClick={onUpload}
      >
        파일 올리기
      </button>
    </>
  );
}

type Owner = 'component' | 'service';

export default function UploadDemo({ owner = 'component' }: { owner?: Owner }) {
  // 화면보다 오래 살도록 화면 바깥에서 한 번만 만든다
  const [service] = useState(createUploadService);
  const [open, setOpen] = useState(true);
  const [returned, setReturned] = useState(false);
  const [actual, setActual] = useState<Progress>(null);
  const latestUpload = useRef(0);

  // 화면과 상관없이 실제 업로드가 어디까지 진행됐는지 함께 기록한다
  const upload: Upload = (onProgress) => {
    const id = ++latestUpload.current;
    setActual(0);
    setReturned(false);
    uploadFile((percent) => {
      onProgress(percent);
      if (id === latestUpload.current) setActual(percent);
    });
  };

  const togglePage = () => {
    setReturned(!open && actual !== null);
    setOpen(!open);
  };

  return (
    <figure className="not-prose my-8">
      <div className="rounded-xl border border-border p-4 sm:p-5">
        <div
          className={`flex min-h-40 flex-col items-start justify-center rounded-lg border-2 p-4 ${
            open ? 'border-fg' : 'border-dashed border-border'
          }`}
        >
          {open ? (
            owner === 'service' ? (
              <ServiceOwnedPage service={service} upload={upload} />
            ) : (
              <ComponentOwnedPage upload={upload} />
            )
          ) : (
            <p className="w-full text-center text-sm text-muted">다른 페이지</p>
          )}
        </div>

        <button type="button" className={`${button} my-4`} onClick={togglePage}>
          {open ? '페이지 떠나기' : '페이지로 돌아오기'}
        </button>

        <Bar label="실제 업로드" progress={actual} color="#c87828" />
        <p className="mt-4 min-h-10 text-sm text-fg" aria-live="polite">
          {getGuide({ owner, open, returned, actual })}
        </p>
      </div>
    </figure>
  );
}

type GuideInput = { owner: Owner; open: boolean; returned: boolean; actual: Progress };

function getGuide({ owner, open, returned, actual }: GuideInput) {
  if (actual === null) return '파일을 올린 뒤, 끝나기 전에 페이지를 떠나 보자.';
  if (!open && isUploading(actual)) return '화면은 사라졌지만 업로드는 계속된다. 다시 돌아와 보자.';
  if (!open) return '화면이 없는 동안 업로드가 끝났다. 다시 돌아와 보자.';
  if (returned && owner === 'service') return '새로 마운트된 화면이 진행률을 이어서 보여준다.';
  if (returned) return '새로 마운트된 화면은 업로드가 어디까지 진행됐는지 모른다.';
  if (isUploading(actual)) return '두 진행률이 같다. 지금 페이지를 떠나 보자.';
  return '화면에 머무는 동안에는 두 진행률이 끝까지 같다.';
}

const button =
  'min-h-11 cursor-pointer rounded-lg border border-fg px-4 text-sm font-medium text-fg disabled:cursor-not-allowed disabled:opacity-40';

type BarProps = { label: string; progress: Progress; color: string };

function Bar({ label, progress, color }: BarProps) {
  return (
    <div className="w-full">
      <div className="mb-2 flex justify-between text-sm text-fg">
        <span>{label}</span>
        <span className="tabular-nums">{progress === null ? '없음' : `${progress}%`}</span>
      </div>
      {/* 같은 값을 위에 글자로 보여주므로 막대는 장식이다 */}
      <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-border">
        <div className="h-full" style={{ width: `${progress ?? 0}%`, background: color }} />
      </div>
    </div>
  );
}
