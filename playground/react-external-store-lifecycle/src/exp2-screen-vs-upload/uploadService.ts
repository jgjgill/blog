import { createStore } from '../shared/createStore';
import { log } from '../shared/trace';
import { uploadFile } from './uploadFile';

const LANE = 'B 업로드';

/** null: 시작 전, 0~99: 올리는 중, 100: 완료 */
export type Progress = number | null;
export const isUploading = (progress: Progress) => progress !== null && progress < 100;

// 컴포넌트 밖, 모듈에서 한 번만 만든다. 화면이 사라져도 이 값은 남는다.
const progress = createStore<Progress>(null);

export const uploadService = {
  subscribe: progress.subscribe,
  getSnapshot: progress.getSnapshot,
  async upload() {
    if (isUploading(progress.getSnapshot())) return;
    progress.set(0);
    await uploadFile(LANE, progress.set);
    log(LANE, `service에 100% 저장 (구독 중인 화면 ${progress.subscriberCount()}개)`);
  },
};
