import swiper1 from '@/assets/img/swiper/1.jpg'
import swiper2 from '@/assets/img/swiper/2.jpg'
import swiper3 from '@/assets/img/swiper/3.jpg'
import swiper4 from '@/assets/img/swiper/4.jpg'
import swiper5 from '@/assets/img/swiper/5.jpg'

export interface SwiperItem {
  picImg: string
}

// 轮播图的数据
export const swiperList: SwiperItem[] = [
  { picImg: swiper1 },
  { picImg: swiper2 },
  { picImg: swiper3 },
  { picImg: swiper4 },
  { picImg: swiper5 }
]
