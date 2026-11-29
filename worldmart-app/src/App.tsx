import { ThemeProvider } from '@/app/ThemeProvider'
import { DemoAuthProvider } from '@/app/DemoAuthProvider'
import { MockStoreProvider } from '@/app/MockStoreProvider'
import AppRouter from '@/app/Router'

export default function App() {
  return (
    <ThemeProvider>
      <DemoAuthProvider>
        <MockStoreProvider>
          <AppRouter />
        </MockStoreProvider>
      </DemoAuthProvider>
    </ThemeProvider>
  )
}
