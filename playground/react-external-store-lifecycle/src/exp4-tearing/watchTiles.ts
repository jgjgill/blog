import { log } from '../shared/trace';

export type Result = { tornInDom: boolean; tornOnScreen: boolean };

const readPrices = (box: HTMLElement) =>
  [...box.querySelectorAll('[data-price]')].map((node) => Number(node.getAttribute('data-price')));

const isTorn = (prices: number[]) => new Set(prices).size > 1;
const format = (prices: number[]) =>
  `${prices.map((price) => price.toLocaleString()).join(' / ')}${isTorn(prices) ? '  ← 섞임' : ''}`;

/**
 * React 의 설명을 믿는 대신 두 곳에서 직접 관찰한다.
 * - DOM  : 노드가 실제로 바뀌었을 때 (MutationObserver)
 * - 화면 : 브라우저가 그리기 직전 (requestAnimationFrame)
 */
export function watchTiles(box: HTMLElement, finalPrice: number, onDone: (result: Result) => void) {
  const result: Result = { tornInDom: false, tornOnScreen: false };
  let lastOnScreen = '';
  let settledFrames = 0;
  let frame = 0;

  const observer = new MutationObserver(() => {
    const prices = readPrices(box);
    if (prices.length === 0) return;
    result.tornInDom ||= isTorn(prices);
    log('DOM', format(prices));
  });
  observer.observe(box, { childList: true, subtree: true, attributes: true });

  const check = () => {
    const prices = readPrices(box);
    const text = format(prices);
    if (prices.length > 0 && text !== lastOnScreen) {
      lastOnScreen = text;
      result.tornOnScreen ||= isTorn(prices);
      log('화면', text);
    }
    const settled = prices.length > 0 && prices.every((price) => price === finalPrice);
    settledFrames = settled ? settledFrames + 1 : 0;
    if (settledFrames > 10) {
      stop();
      onDone(result);
      return;
    }
    frame = requestAnimationFrame(check);
  };
  frame = requestAnimationFrame(check);

  const stop = () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
  return stop;
}
