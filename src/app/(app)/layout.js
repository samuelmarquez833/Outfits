import { BottomBar, TopBar } from '@/components/Nav'
import { ClosetProvider } from '@/lib/closet-store'
import { ToastProvider } from '@/lib/toast-context'
import { ToastContainer } from '@/components/ToastContainer'

export default function AppLayout({ children }) {
  return (
    <ToastProvider>
      <ClosetProvider>
        <div className="flex min-h-[100dvh] flex-col">
          <TopBar />
          <div className="flex-1 overflow-y-auto pb-20">{children}</div>
          <BottomBar />
        </div>
        <ToastContainer />
      </ClosetProvider>
    </ToastProvider>
  )
}
