export type ReservationStatus = 'reservado' | 'enUso'
export type FilterType = 'todas' | ReservationStatus
export type ToastType = 'disponible' | 'reservado' | 'enUso' | 'error' | 'info'

export interface CatalogItem {
  id: string
  name: string
  total: number
}

export interface Reservation {
  id: string
  itemId: string
  qty: number
  startTime: string
  endTime: string
  status: ReservationStatus
  owner: string
  user: string
  reserveTime: string
  returnTime: string
}

export interface ToastMessage {
  id: number
  message: string
  type: ToastType
}