import { createBrowserRouter } from 'react-router';
import { NavBar } from './components/NavBar';
import { Schedule } from './pages/Schedule';
import { BracketPage } from './pages/BracketPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { LocalGuidePage } from './pages/LocalGuidePage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: NavBar,
    children: [
      { index: true, Component: Schedule },
      { path: 'bracket', Component: BracketPage },
      { path: 'simulator', Component: SimulatorPage },
      { path: 'local-guide', Component: LocalGuidePage },
    ],
  },
]);
