// Default WhatsApp number in international format, without +, spaces, or dashes.
const DEFAULT_WHATSAPP_NUMBER = '919247585357'
export const WHATSAPP_DISPLAY = '+91 92475 85357'
export const INSTAGRAM_URL = 'https://www.instagram.com/label_by_niharikabadri/'
export const INSTAGRAM_HANDLE = '@label_by_niharikabadri'

export function getWhatsAppUrl(message, customNumber) {
  const number = (customNumber || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '')
  const encodedMessage = encodeURIComponent(message)
  return number
    ? `https://wa.me/${number}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`
}

export function getProductOrderMessage(design, options = {}) {
  const lines = [`Hi Niharika, I would like to inquire about ordering:`]
  lines.push(`• Piece: ${design.title}${design.sku ? ` (${design.sku})` : ''}`)
  if (options.size) lines.push(`• Size: ${options.size}`)
  if (options.quantity && options.quantity > 1) lines.push(`• Quantity: ${options.quantity}`)
  if (options.measurements?.trim()) {
    lines.push(`• Custom Measurements: ${options.measurements.trim()}`)
  }
  lines.push(`Please share pricing, availability, and delivery timeline.`)
  return lines.join('\n')
}

export function getBagOrderMessage(items) {
  const lines = [`Hi Niharika, I would like to place an order inquiry for the following pieces:`]
  items.forEach((item, index) => {
    const skuPart = item.sku ? ` (${item.sku})` : ''
    lines.push(`${index + 1}. ${item.title}${skuPart} — Size: ${item.size}, Qty: ${item.quantity}`)
    if (item.measurements?.trim()) {
      lines.push(`   Custom notes: ${item.measurements.trim()}`)
    }
  })
  lines.push(`Please share pricing, customization options, and delivery details.`)
  return lines.join('\n')
}

export function getCustomOrderMessage() {
  return 'Hi Niharika, I want to place an order or request a custom fashion design. Please share the next steps.'
}
