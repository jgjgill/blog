/**
 * React 를 전혀 모르는 가장 작은 store.
 * React 와 이어지는 접점은 "지금 값(getSnapshot)"과 "바뀌면 알려줘(subscribe)" 둘뿐입니다.
 */
export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => value,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set: (next: T) => {
      value = next;
      for (const listener of listeners) listener();
    },
    subscriberCount: () => listeners.size,
  };
}

export type Store<T> = ReturnType<typeof createStore<T>>;
