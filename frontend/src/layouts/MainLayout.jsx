import { useState } from 'react'
import Footer from '../components/Footer'
import InfoModal from '../components/InfoModal'
import Navbar from '../components/Navbar'

/**
 * Shared public layout wrapping sticky navbar, main content, footer, and modal.
 */
function MainLayout({ apiStatus, children }) {
  const [activeModal, setActiveModal] = useState(null)

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-[#17231B]">
      <Navbar onOpenModal={setActiveModal} />
      <main className="flex-1">{children(setActiveModal)}</main>
      <Footer apiStatus={apiStatus} onOpenModal={setActiveModal} />
      <InfoModal modalKey={activeModal} onClose={() => setActiveModal(null)} />
    </div>
  )
}

export default MainLayout
