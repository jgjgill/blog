import { Component, type ReactNode, useState, useSyncExternalStore } from 'react';
import { log } from '../shared/trace';
import {
  type CounterStore,
  createCorrectStore,
  createMutatingStore,
  createUnstableStore,
} from './snapshotRules';

const CASES = [
  { name: '올바른 구현', create: createCorrectStore },
  { name: '객체를 직접 수정', create: createMutatingStore },
  { name: '매번 새 객체 반환', create: createUnstableStore },
];

function Counter({ store }: { store: CounterStore }) {
  const { count } = useSyncExternalStore(store.subscribe, store.getSnapshot);
  log('규칙 실험', `렌더: ${count}`);
  return <span className="big">화면의 값: {count}</span>;
}

export function SnapshotRulesLab() {
  const [selected, setSelected] = useState<{ name: string; store: CounterStore } | null>(null);

  const increase = () => {
    if (!selected) return;
    selected.store.increase();
    log('규칙 실험', `store의 실제 값: ${selected.store.actualCount()}`);
  };

  return (
    <>
      <div className="actions">
        {CASES.map(({ name, create }) => (
          <button
            type="button"
            key={name}
            className="quiet"
            aria-pressed={selected?.name === name}
            onClick={() => {
              log('규칙 실험', `── ${name} ──`);
              setSelected({ name, store: create() });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="screen">
        {selected ? (
          <ErrorBoundary key={selected.name}>
            <Counter store={selected.store} />
          </ErrorBoundary>
        ) : (
          '구현을 하나 고르세요'
        )}
        <button type="button" disabled={!selected} onClick={increase}>
          store 값 올리기
        </button>
      </div>
    </>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }

  componentDidCatch(error: Error) {
    log('규칙 실험', `오류: ${error.message}`);
  }

  render() {
    if (this.state.message) return <span className="error">오류: {this.state.message}</span>;
    return this.props.children;
  }
}
