import { ThemeProvider } from '@/app/ThemeProvider'
import { LanguageProvider } from '@/app/LanguageProvider'
import { DemoAuthProvider } from '@/app/DemoAuthProvider'
import { MockStoreProvider } from '@/app/MockStoreProvider'
import AppRouter from '@/app/Router'

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <DemoAuthProvider>
          <MockStoreProvider>
            <AppRouter />
          </MockStoreProvider>
        </DemoAuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
