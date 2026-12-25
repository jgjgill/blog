import { useEffect, useState, useSyncExternalStore } from 'react';
import { begin, log } from '../shared/trace';
import { uploadFile } from './uploadFile';
import { type Progress, isUploading, uploadService } from './uploadService';

/** A. 진행률의 주인이 컴포넌트다. */
function LocalStateUpload() {
  const [progress, setProgress] = useState<Progress>(null);

  const upload = async () => {
    setProgress(0);
    // 화면이 이미 사라졌다면 setProgress 를 불러도 아무 일도 일어나지 않는다
    await uploadFile('A 업로드', setProgress);
    log('A 업로드', 'setProgress(100) 호출');
  };

  return <UploadView title="A. useState에 진행률 저장" progress={progress} onUpload={upload} />;
}

/** B. 진행률의 주인이 컴포넌트 밖의 service 다. */
function ServiceUpload() {
  // 밖에 있는 값을 화면에 잇는 코드. 왜 이 훅을 쓰는지는 실험 3~5에서 확인한다.
  const progress = useSyncExternalStore(uploadService.subscribe, uploadService.getSnapshot);

  return (
    <UploadView
      title="B. 모듈의 service에 저장"
      progress={progress}
      onUpload={uploadService.upload}
    />
  );
}

export function UploadPage() {
  useEffect(() => {
    const end = begin('화면', '업로드 페이지');
    log('화면', '마운트');
    return () => {
      end();
      log('화면', '언마운트');
    };
  }, []);

  return (
    <div className="columns">
      <LocalStateUpload />
      <ServiceUpload />
    </div>
  );
}

type ViewProps = { title: string; progress: Progress; onUpload: () => void };

function UploadView({ title, progress, onUpload }: ViewProps) {
  const label = progress === null ? '파일 없음' : progress === 100 ? '완료' : `${progress}%`;

  return (
    <div className="screen">
      <strong>{title}</strong>
      <span className="big">{label}</span>
      <progress aria-label={`${title} 진행률`} max={100} value={progress ?? 0} />
      <button type="button" disabled={isUploading(progress)} onClick={onUpload}>
        파일 올리기
      </button>
    </div>
  );
}
