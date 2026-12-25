import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// StrictMode 는 개발 중에 렌더와 effect 를 일부러 한 번 더 실행합니다.
// 로그를 처음 읽을 때 헷갈리지 않도록 꺼 두었습니다. (README 의 "더 해보기"에서 켜 봅니다)
const root = document.getElementById('root');
if (root) createRoot(root).render(<App />);
