import { BrowserRouter } from 'react-router-dom';
import { RouteTree } from '@/routing/RouteTree';
import { clientPages } from '@/routing/pages';
import { DocumentMeta } from '@/routing/DocumentMeta';

export function App() {
  return (
    <BrowserRouter>
      <DocumentMeta />
      <RouteTree pages={clientPages} />
    </BrowserRouter>
  );
}

export default App;
