import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';
import Board from './components/Board';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Navigate to="/boards" />} />
            <Route path="/boards" element={<Board />} />
          </Routes>
        </div>
      </Router>
    </Provider>
  );
}

export default App;
