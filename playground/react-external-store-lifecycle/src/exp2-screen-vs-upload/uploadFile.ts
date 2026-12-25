import { begin, log } from '../shared/trace';

/**
 * 파일을 6초 동안 올리는 일을 흉내 낸다. 실제로 전송하지는 않는다.
 * 진행률을 알려줄 뿐, 화면이 있는지는 모른다.
 */
export async function uploadFile(lane: string, onProgress: (percent: number) => void) {
  const end = begin(lane, '업로드 중');
  log(lane, '업로드 시작');
  for (let percent = 10; percent <= 100; percent += 10) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    onProgress(percent);
    if (percent === 50) log(lane, '50% 전송');
  }
  end();
  log(lane, '업로드 완료');
}
