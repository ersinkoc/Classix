import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { GettingStarted } from './pages/docs/GettingStarted'
import { Merge } from './pages/docs/Merge'
import { Variants } from './pages/docs/Variants'
import { Slots } from './pages/docs/Slots'
import { APIReference } from './pages/docs/APIReference'
import { Examples } from './pages/Examples'
import { NotFound } from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="docs">
          <Route index element={<GettingStarted />} />
          <Route path="getting-started" element={<GettingStarted />} />
          <Route path="merge" element={<Merge />} />
          <Route path="variants" element={<Variants />} />
          <Route path="slots" element={<Slots />} />
          <Route path="api" element={<APIReference />} />
        </Route>
        <Route path="examples" element={<Examples />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
