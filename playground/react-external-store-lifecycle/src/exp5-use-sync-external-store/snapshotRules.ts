type State = { count: number };

const createListeners = () => {
  const listeners = new Set<() => void>();
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notify: () => {
      for (const listener of listeners) listener();
    },
  };
};

export type CounterStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => State;
  increase: () => void;
  /** 화면과 비교하기 위해 store 안의 실제 값을 읽는다 */
  actualCount: () => number;
};

/** 올바른 구현: 바뀔 때만 새 객체로 교체한다. */
export function createCorrectStore(): CounterStore {
  let state: State = { count: 0 };
  const { subscribe, notify } = createListeners();
  return {
    subscribe,
    getSnapshot: () => state,
    increase: () => {
      state = { count: state.count + 1 };
      notify();
    },
    actualCount: () => state.count,
  };
}

/** 실수 1: 객체를 직접 수정한다. 참조가 같아서 React 는 바뀌지 않았다고 본다. */
export function createMutatingStore(): CounterStore {
  const state: State = { count: 0 };
  const { subscribe, notify } = createListeners();
  return {
    subscribe,
    getSnapshot: () => state,
    increase: () => {
      state.count += 1;
      notify();
    },
    actualCount: () => state.count,
  };
}

/** 실수 2: 읽을 때마다 새 객체를 만든다. React 는 항상 바뀌었다고 본다. */
export function createUnstableStore(): CounterStore {
  let state: State = { count: 0 };
  const { subscribe, notify } = createListeners();
  return {
    subscribe,
    getSnapshot: () => ({ ...state }),
    increase: () => {
      state = { count: state.count + 1 };
      notify();
    },
    actualCount: () => state.count,
  };
}
