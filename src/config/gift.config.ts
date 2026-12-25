export interface BilingualText {
  vi: string
  fr: string
}

export interface GiftConfig {
  senderName: string
  recipientName: string
  title: BilingualText
  mainWish: BilingualText
  closingNote: BilingualText
}

export const giftConfig: GiftConfig = {
  senderName: 'Khoa Nguyễn',
  recipientName: 'Thanh Trúc',
  title: {
    vi: 'Gửi Thanh Trúc — Những mảnh ký ức mùa đông dịu dàng',
    fr: 'Pour Thanh Trúc — Doux fragments de notre carnet d’hiver',
  },
  mainWish: {
    vi: 'Chúc Thanh Trúc một mùa Giáng sinh thật bình yên, ấm áp và rạng rỡ. Mong từng ngày sắp tới của cậu đều nhẹ nhàng như bản nhạc đêm đông, luôn có niềm vui nhỏ bé gõ cửa và những người thương yêu ở cạnh bên.',
    fr: 'Je te souhaite, Thanh Trúc, un Noël paisible, chaleureux et lumineux. Que chaque jour à venir soit doux comme une mélodie d’hiver, rempli de petites joies et entouré de ceux qui comptent pour toi.',
  },
  closingNote: {
    vi: 'Thân mến,',
    fr: 'Bien affectueusement,',
  },
}
