/**
 * 실험 기록 도구. React 를 쓰지 않는 평범한 모듈입니다.
 *
 * - log()   : 순간에 일어난 일을 남긴다
 * - begin() : 수명이 있는 일을 시작하고, 끝낼 때 부를 함수를 돌려준다
 */
export type Entry = { at: number; lane: string; text: string };
export type Span = { lane: string; label: string; start: number; end: number | null };

let origin = performance.now();
let entries: Entry[] = [];
let spans: Span[] = [];
const listeners = new Set<() => void>();

export const now = () => performance.now() - origin;
export const getEntries = () => entries;
export const getSpans = () => spans;

const notify = () => {
  for (const listener of listeners) listener();
};

export function log(lane: string, text: string) {
  entries.push({ at: now(), lane, text });
  notify();
}

export function begin(lane: string, label: string) {
  const span: Span = { lane, label, start: now(), end: null };
  spans.push(span);
  notify();
  return () => {
    span.end = now();
    notify();
  };
}

/** 기록을 지운다. 아직 끝나지 않은 일은 0초부터 다시 표시한다. */
export function reset() {
  origin = performance.now();
  entries = [];
  spans = spans.filter((span) => span.end === null);
  for (const span of spans) span.start = 0;
  notify();
}

export function subscribeTrace(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
