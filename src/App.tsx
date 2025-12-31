import { useEffect } from 'react';
import { TodoList } from './components/TodoList';
import { initDemoData } from './demoData';

function App() {
  useEffect(() => {
    initDemoData();
  }, []);

  return <TodoList />;
}

export default App;
