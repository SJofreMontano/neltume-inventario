import type { CatalogItem, Reservation, ReservationStatus } from '../types'

const API_URL = import.meta.env.VITE_API_URL || ''
const USE_MOCK = !API_URL
const RESERVATIONS_KEY = 'parque_neltume_reservas_v2'

export const DEFAULT_CATALOG: CatalogItem[] = [
  { id: 'arneses-rojos', name: 'Arneses rojos', total: 16 },
  { id: 'arneses-azules', name: 'Arneses azules', total: 28 },
  { id: 'cascos-grises', name: 'Cascos grises', total: 16 },
  { id: 'cascos-blancos', name: 'Cascos blancos', total: 32 },
]

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'res-demo-1',
    itemId: 'arneses-rojos',
    qty: 4,
    startTime: '10:00',
    endTime: '12:00',
    owner: 'Grupo Sendero Salto',
    status: 'reservado',
  },
  {
    id: 'res-demo-2',
    itemId: 'cascos-blancos',
    qty: 6,
    startTime: '11:30',
    endTime: '13:30',
    owner: 'Guía Juan Pérez',
    status: 'enUso',
  },
]

function loadLocalReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(RESERVATIONS_KEY)
    if (!raw) return INITIAL_RESERVATIONS.map((r) => ({ ...r }))
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : INITIAL_RESERVATIONS.map((r) => ({ ...r }))
  } catch {
    return INITIAL_RESERVATIONS.map((r) => ({ ...r }))
  }
}

export function saveLocalReservations(reservations: Reservation[]): void {
  try {
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations))
  } catch (e) {
    console.warn('No se pudieron guardar las reservas', e)
  }
}

export async function fetchCatalog(): Promise<CatalogItem[]> {
  if (USE_MOCK) return DEFAULT_CATALOG
  const res = await fetch(`${API_URL}/inventario`)
  if (!res.ok) throw new Error('Error al cargar el inventario')
  return res.json()
}

export async function fetchReservations(): Promise<Reservation[]> {
  if (USE_MOCK) return loadLocalReservations()
  const res = await fetch(`${API_URL}/prestamos`)
  if (!res.ok) throw new Error('Error al cargar las reservas')
  return res.json()
}

export async function createReservation(
  data: Omit<Reservation, 'id' | 'status'>
): Promise<Reservation> {
  const newItem: Reservation = {
    ...data,
    id: `res-${Date.now()}`,
    status: 'reservado',
  }

  if (USE_MOCK) return newItem

  const res = await fetch(`${API_URL}/prestamos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newItem),
  })
  if (!res.ok) throw new Error('Error al crear la reserva')
  return res.json()
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<void> {
  if (USE_MOCK) return
  const res = await fetch(`${API_URL}/prestamos/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Error al actualizar estado')
}

export async function updateReservationTime(
  id: string,
  startTime: string,
  endTime: string
): Promise<void> {
  if (USE_MOCK) return
  const res = await fetch(`${API_URL}/prestamos/${id}/horario`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ startTime, endTime }),
  })
  if (!res.ok) throw new Error('Error al actualizar horario')
}

export async function returnReservation(id: string): Promise<void> {
  if (USE_MOCK) return
  const res = await fetch(`${API_URL}/prestamos/${id}/devolver`, {
    method: 'PATCH',
  })
  if (!res.ok) throw new Error('Error al devolver artículos')
}