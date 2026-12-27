import { useStore } from '../context/StoreContext.jsx'
import { getCustomOrderMessage, getWhatsAppUrl } from '../utils/whatsapp.js'

export default function FloatingWhatsApp() {
  const { siteSettings, pathname } = useStore()

  if (pathname.startsWith('/admin')) {
    return null
  }

  return (
    <a
      href={getWhatsAppUrl(getCustomOrderMessage(), siteSettings.whatsappNumber)}
      target="_blank"
      rel="noreferrer"
      className="floating-whatsapp"
      aria-label="Chat with Niharika on WhatsApp"
      title="Order or customize on WhatsApp"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 3C9.1 3 3.5 8.5 3.5 15.3c0 2.4.7 4.7 2 6.7L4 28.5l6.7-1.7c1.6.9 3.4 1.3 5.3 1.3 6.9 0 12.5-5.5 12.5-12.3S22.9 3 16 3Zm0 22.7c-1.7 0-3.3-.4-4.7-1.3l-.3-.2-4 1 1-3.9-.2-.3c-1.1-1.7-1.7-3.6-1.7-5.7C6.1 9.9 10.6 5.6 16 5.6s9.9 4.3 9.9 9.7-4.5 10.4-9.9 10.4Zm5.4-7.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2.1 3.2 5 4.4.7.3 1.3.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z" />
      </svg>
    </a>
  )
}
