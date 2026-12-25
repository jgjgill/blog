import { type ReactNode, useState } from 'react';

type Props = {
  question: string;
  options: string[];
  answer: number;
  why: string;
  /** 답과 함께 열리는 그림 */
  children?: ReactNode;
};

/** 먼저 예측을 고르고, 실험한 뒤 정답을 연다. */
export function Predict({ question, options, answer, why, children }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <section className="predict">
      <h2>먼저 예측하기</h2>
      <p>{question}</p>
      <div className="options">
        {options.map((option, i) => (
          <button
            type="button"
            key={option}
            className="quiet"
            aria-pressed={picked === i}
            disabled={open}
            onClick={() => setPicked(i)}
          >
            {option}
          </button>
        ))}
      </div>
      {picked !== null && !open && (
        <button type="button" className="quiet" onClick={() => setOpen(true)}>
          실험해 봤어요. 답 확인하기
        </button>
      )}
      {open && (
        <output>
          <strong>{picked === answer ? '예측이 맞았습니다.' : `답: ${options[answer]}`}</strong>{' '}
          {why}
        </output>
      )}
      {open && children}
    </section>
  );
}
