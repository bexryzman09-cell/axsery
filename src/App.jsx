import { BrowserRouter } from 'react-router-dom'
import { StoreProvider, useStore } from './context/Store'
import AppRouter from './routes/AppRouter'
import Splash from './components/Splash'
// key={lang} перерисовывает весь сайт при смене языка
function Inner() { const { lang, ready } = useStore(); return <><Splash ready={ready} /><div key={lang}><AppRouter /></div></> }
export default function App() {
  return <StoreProvider><BrowserRouter><Inner /></BrowserRouter></StoreProvider>
}
