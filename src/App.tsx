import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Boxes,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Info,
  Minus,
  Pencil,
  Play,
  Plus,
  Undo2,
  User,
  X,
} from 'lucide-react'
import type { CatalogItem, FilterType, Reservation, ToastMessage, ToastType } from './types'
import {
  DEFAULT_CATALOG,
  createReservation,
  fetchCatalog,
  fetchReservations,
  returnReservation,
  saveLocalReservations,
  updateReservationStatus,
  updateReservationTime,
} from './services/api'

const TIME_SLOTS: [string, string][] = [
  ['09:00', '11:00'],
  ['11:00', '13:00'],
  ['14:00', '16:00'],
  ['16:00', '18:00'],
]

export default function App() {
  const [catalog, setCatalog] = useState<CatalogItem[]>(DEFAULT_CATALOG)
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_CATALOG[0].id)
  const [activeFilter, setActiveFilter] = useState<FilterType>('todas')
  const [isReserveOpen, setIsReserveOpen] = useState(false)
  const [isSummaryOpen, setIsSummaryOpen] = useState(false)
  const [undoStack, setUndoStack] = useState<Reservation[][]>([])

  // Campos del formulario de reserva
  const [qty, setQty] = useState<number>(1)
  const [startTime, setStartTime] = useState<string>('10:00')
  const [endTime, setEndTime] = useState<string>('12:00')
  const [owner, setOwner] = useState<string>('')

  // Edición inline de horario
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editStart, setEditStart] = useState<string>('')
  const [editEnd, setEditEnd] = useState<string>('')

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    async function init() {
      try {
        const [catData, resData] = await Promise.all([fetchCatalog(), fetchReservations()])
        setCatalog(catData)
        setReservations(resData)
        if (catData.length > 0) setSelectedId(catData[0].id)
      } catch {
        showToast('No se pudo conectar al servidor, usando datos locales', 'error')
      }
    }
    init()
  }, [])

  function showToast(message: string, type: ToastType = 'info') {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ id: Date.now(), message, type })
    toastTimerRef.current = setTimeout(() => setToast(null), 2500)
  }

  function getCatalogItem(id: string): CatalogItem {
    return catalog.find((c) => c.id === id) || catalog[0]
  }

  function getItemStats(itemId: string) {
    const cat = getCatalogItem(itemId)
    const reservado = reservations
      .filter((r) => r.itemId === itemId && r.status === 'reservado')
      .reduce((acc, r) => acc + r.qty, 0)
    const enUso = reservations
      .filter((r) => r.itemId === itemId && r.status === 'enUso')
      .reduce((acc, r) => acc + r.qty, 0)
    const disponible = Math.max(0, cat.total - reservado - enUso)
    return { total: cat.total, disponible, reservado, enUso }
  }

  function pushUndoSnapshot(current: Reservation[]) {
    setUndoStack((prev) => [...prev.slice(-14), current.map((r) => ({ ...r }))])
  }

  function handleUndo() {
    if (undoStack.length === 0) return
    const previous = undoStack[undoStack.length - 1]
    setUndoStack((prev) => prev.slice(0, -1))
    setReservations(previous)
    saveLocalReservations(previous)
    setEditingId(null)
    showToast('Último cambio deshecho', 'info')
  }

  function changeQty(delta: number) {
    const stats = getItemStats(selectedId)
    const max = Math.max(1, stats.disponible)
    setQty((prev) => Math.max(1, Math.min(max, prev + delta)))
  }

  function handleSelectItem(id: string) {
    setSelectedId(id)
    setQty(1)
  }

  async function handleReserve(e: FormEvent) {
    e.preventDefault()
    const cat = getCatalogItem(selectedId)
    const stats = getItemStats(selectedId)

    if (stats.disponible <= 0) {
      showToast(`No hay ${cat.name} disponibles`, 'error')
      return
    }
    if (qty > stats.disponible) {
      showToast(`Solo hay ${stats.disponible} disponible(s)`, 'error')
      return
    }
    if (!startTime || !endTime) {
      showToast('Selecciona hora de inicio y término', 'error')
      return
    }
    if (startTime >= endTime) {
      showToast('La hora de término debe ser mayor a la de inicio', 'error')
      return
    }

    try {
      const created = await createReservation({
        itemId: cat.id,
        qty,
        startTime,
        endTime,
        owner: owner.trim(),
      })

      pushUndoSnapshot(reservations)
      const next = [created, ...reservations]
      setReservations(next)
      saveLocalReservations(next)

      setQty(1)
      setOwner('')
      setIsReserveOpen(false)
      showToast(`Reservado: ${qty}× ${cat.name} (${startTime}–${endTime})`, 'reservado')
    } catch {
      showToast('Error al guardar la reserva', 'error')
    }
  }

  async function handleMarkAsInUse(res: Reservation) {
    try {
      await updateReservationStatus(res.id, 'enUso')
      pushUndoSnapshot(reservations)
      const next = reservations.map((r) =>
        r.id === res.id ? { ...r, status: 'enUso' as const } : r
      )
      setReservations(next)
      saveLocalReservations(next)
      setEditingId(null)
      const cat = getCatalogItem(res.itemId)
      showToast(`${res.qty}× ${cat.name} ahora en uso`, 'enUso')
    } catch {
      showToast('Error al actualizar estado', 'error')
    }
  }

  async function handleReturnToAvailable(res: Reservation) {
    try {
      await returnReservation(res.id)
      pushUndoSnapshot(reservations)
      const next = reservations.filter((r) => r.id !== res.id)
      setReservations(next)
      saveLocalReservations(next)
      setEditingId(null)
      const cat = getCatalogItem(res.itemId)
      showToast(`${res.qty}× ${cat.name} devuelto(s) a disponible`, 'disponible')
    } catch {
      showToast('Error al devolver artículos', 'error')
    }
  }

  function toggleEditTime(res: Reservation) {
    if (editingId === res.id) {
      setEditingId(null)
    } else {
      setEditingId(res.id)
      setEditStart(res.startTime)
      setEditEnd(res.endTime)
    }
  }

  async function handleSaveEditedTime(id: string) {
    if (!editStart || !editEnd || editStart >= editEnd) {
      showToast('Ingresa un horario válido (inicio < término)', 'error')
      return
    }
    try {
      await updateReservationTime(id, editStart, editEnd)
      pushUndoSnapshot(reservations)
      const next = reservations.map((r) =>
        r.id === id ? { ...r, startTime: editStart, endTime: editEnd } : r
      )
      setReservations(next)
      saveLocalReservations(next)
      setEditingId(null)
      showToast(`Horario actualizado: ${editStart} – ${editEnd} hrs`, 'info')
    } catch {
      showToast('Error al actualizar el horario', 'error')
    }
  }

  const selectedStats = getItemStats(selectedId)
  const reservedCount = reservations.filter((r) => r.status === 'reservado').length
  const inUseCount = reservations.filter((r) => r.status === 'enUso').length
  const filteredReservations = reservations.filter((r) =>
    activeFilter === 'todas' ? true : r.status === activeFilter
  )

  const toastStyles: Record<ToastType, string> = {
    disponible: 'bg-[#8fd14f] text-[#111f16]',
    reservado: 'bg-[#f5b942] text-[#111f16]',
    enUso: 'bg-[#4fb3d9] text-[#07110f]',
    error: 'bg-rose-500 text-white',
    info: 'bg-[#b9d72b] text-[#111f16]',
  }

  const renderToastIcon = (type: ToastType) => {
    switch (type) {
      case 'disponible':
        return <CheckCircle2 className="w-4 h-4 shrink-0" />
      case 'reservado':
        return <CalendarClock className="w-4 h-4 shrink-0" />
      case 'enUso':
        return <Play className="w-4 h-4 shrink-0" />
      case 'error':
        return <AlertCircle className="w-4 h-4 shrink-0" />
      default:
        return <Info className="w-4 h-4 shrink-0" />
    }
  }

  return (
    <div className="min-h-screen py-4 px-5 sm:py-6 sm:px-8 lg:px-10 xl:px-14 flex flex-col items-stretch">
      <main className="w-full max-w-none space-y-5 lg:space-y-6">
        {/* Cabecera Parque Neltume */}
        <header className="flex items-center justify-between px-1 pb-1">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#264032]/90 border border-white/15 flex items-center justify-center shadow-lg shadow-black/25 shrink-0">
              <svg
                viewBox="0 0 40 40"
                className="w-7 h-7"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Logotipo Parque Neltume"
              >
                <path d="M20 35V10" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M20 28L12 20" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <path d="M20 28L28 20" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <path d="M20 21L10 12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <path d="M20 21L30 12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                <path d="M20 14L15 8" stroke="#b9d72b" strokeWidth="2" strokeLinecap="round" />
                <path d="M20 14L25 8" stroke="#b9d72b" strokeWidth="2" strokeLinecap="round" />
                <path d="M16 35H24" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-base sm:text-lg font-extrabold tracking-[0.12em] text-white leading-tight uppercase">
                Parque Neltume
              </h1>
              <p className="font-display text-[11px] font-semibold tracking-[0.08em] text-[#b9d72b] uppercase mt-0.5">
                Inventario de Equipos
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#264032]/85 border border-white/15 text-[11px] font-medium text-emerald-100/90">
            <span className="w-1.5 h-1.5 rounded-full bg-[#b9d72b] animate-pulse" />
            PWA
          </span>
        </header>

        {/* Layout Principal */}
        <div className="w-full space-y-4 lg:space-y-5">
          {/* FILA SUPERIOR */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 lg:gap-5 items-stretch">
            <button
              type="button"
              aria-expanded={isReserveOpen}
              onClick={() => setIsReserveOpen((prev) => !prev)}
              className={
                isReserveOpen
                  ? 'font-display w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-[0.99] border border-white/20 text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all cursor-pointer'
                  : 'font-display w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#b9d72b] hover:bg-[#c4e22e] active:scale-[0.99] text-[#111f16] font-extrabold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all cursor-pointer'
              }
            >
              {isReserveOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isReserveOpen ? 'Ocultar formulario' : 'Reservar artículos'}</span>
            </button>

            <button
              type="button"
              aria-expanded={isSummaryOpen}
              onClick={() => setIsSummaryOpen((prev) => !prev)}
              className="w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#264032]/95 hover:bg-[#2c4a3a] active:scale-[0.99] shadow-lg shadow-black/25 flex items-center justify-between gap-2 text-left group transition-all cursor-pointer"
            >
              <span className="font-display flex items-center gap-2 text-xs sm:text-sm font-bold text-[#b9d72b] uppercase tracking-[0.09em]">
                <Boxes className="w-4 h-4" />
                <span>Resumen de inventario</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-white/70 group-hover:text-[#b9d72b] font-medium transition-colors">
                <span>{isSummaryOpen ? 'Ocultar' : 'Ver detalle'}</span>
                <ChevronDown
                  className="w-4 h-4 transition-transform duration-300"
                  style={{ transform: isSummaryOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </span>
            </button>
          </div>

          {/* PANEL DESPLEGABLE 1: FORMULARIO DE RESERVA */}
          <div className={`collapsible-panel ${isReserveOpen ? 'is-open' : ''}`} aria-hidden={!isReserveOpen}>
            <div className="collapsible-inner">
              <section className="bg-[#355543] rounded-3xl shadow-2xl shadow-black/40 p-4 sm:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                  {/* Columna izquierda */}
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <label
                        htmlFor="itemSelect"
                        className="font-display block text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em] mb-2"
                      >
                        Artículo del inventario
                      </label>
                      <div className="relative">
                        <select
                          id="itemSelect"
                          value={selectedId}
                          onChange={(e) => handleSelectItem(e.target.value)}
                          className="w-full bg-[#264032] hover:bg-[#20362a] border border-white/20 rounded-2xl py-4 pl-4 pr-11 text-base font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b] transition-all cursor-pointer shadow-inner"
                        >
                          {catalog.map((cat) => {
                            const s = getItemStats(cat.id)
                            return (
                              <option key={cat.id} value={cat.id}>
                                {cat.name} — {s.disponible} disp. de {cat.total}
                              </option>
                            )
                          })}
                        </select>
                        <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9d72b]">
                          <ChevronDown className="w-5 h-5" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-display font-semibold uppercase tracking-[0.06em] text-white/80 text-[11px]">
                          Stock del artículo
                        </span>
                        <span className="font-semibold text-[#111f16] bg-[#b9d72b] px-2.5 py-0.5 rounded-full text-[11px] tabular-nums">
                          {selectedStats.total} unidades
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="bg-[#264032] border border-[#8fd14f]/35 rounded-2xl p-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#b9d72b]">
                            <span className="w-2 h-2 rounded-full bg-[#8fd14f]" />
                            Disponible
                          </div>
                          <p className="text-2xl font-bold text-white mt-0.5 tabular-nums">
                            {selectedStats.disponible}
                          </p>
                        </div>

                        <div className="bg-[#264032] border border-[#f5b942]/35 rounded-2xl p-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#f5b942]">
                            <span className="w-2 h-2 rounded-full bg-[#f5b942]" />
                            Reservado
                          </div>
                          <p className="text-2xl font-bold text-white mt-0.5 tabular-nums">
                            {selectedStats.reservado}
                          </p>
                        </div>

                        <div className="bg-[#264032] border border-[#4fb3d9]/35 rounded-2xl p-2.5 text-center">
                          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#4fb3d9]">
                            <span className="w-2 h-2 rounded-full bg-[#4fb3d9]" />
                            En uso
                          </div>
                          <p className="text-2xl font-bold text-white mt-0.5 tabular-nums">
                            {selectedStats.enUso}
                          </p>
                        </div>
                      </div>

                      <div className="w-full h-2.5 rounded-full bg-[#1b2e24] border border-white/10 overflow-hidden flex">
                        <div
                          className="h-full bg-[#8fd14f] transition-all duration-300"
                          style={{ width: `${(selectedStats.disponible / selectedStats.total) * 100}%` }}
                        />
                        <div
                          className="h-full bg-[#f5b942] transition-all duration-300"
                          style={{ width: `${(selectedStats.reservado / selectedStats.total) * 100}%` }}
                        />
                        <div
                          className="h-full bg-[#4fb3d9] transition-all duration-300"
                          style={{ width: `${(selectedStats.enUso / selectedStats.total) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="border-white/12 lg:hidden" />

                  {/* Columna derecha: Formulario */}
                  <form onSubmit={handleReserve} className="lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em]">
                        Cantidad
                      </span>

                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center bg-[#264032] border border-white/15 rounded-2xl p-1">
                          <button
                            type="button"
                            onClick={() => changeQty(-1)}
                            aria-label="Disminuir cantidad"
                            className="w-10 h-10 rounded-xl bg-[#355543] hover:bg-[#3f644f] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            value={qty}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10)
                              setQty(Number.isFinite(val) && val > 0 ? val : 1)
                            }}
                            aria-label="Cantidad a reservar"
                            className="w-14 text-center bg-transparent text-lg font-bold text-white focus:outline-none tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => changeQty(1)}
                            aria-label="Aumentar cantidad"
                            className="w-10 h-10 rounded-xl bg-[#355543] hover:bg-[#3f644f] active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setQty(Math.max(1, selectedStats.disponible))}
                          className="font-display h-12 px-3.5 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-95 border border-[#b9d72b]/45 text-[#b9d72b] text-xs font-bold uppercase tracking-[0.06em] transition-all cursor-pointer"
                        >
                          Máx
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em]">
                          Horario de reserva
                        </span>
                        <span className="text-[11px] text-white/60">09:00 a 19:00 hrs</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <label className="block">
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-white/70 mb-1">
                            Inicio
                          </span>
                          <input
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            required
                            className="w-full bg-[#264032] border border-white/20 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                          />
                        </label>
                        <label className="block">
                          <span className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-white/70 mb-1">
                            Término
                          </span>
                          <input
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            required
                            className="w-full bg-[#264032] border border-white/20 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {TIME_SLOTS.map(([s, e]) => (
                          <button
                            key={`${s}-${e}`}
                            type="button"
                            onClick={() => {
                              setStartTime(s)
                              setEndTime(e)
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#264032] hover:bg-[#1f3529] border border-white/15 text-[11px] font-medium text-white/85 hover:text-[#b9d72b] transition-colors cursor-pointer"
                          >
                            {s}–{e}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="ownerInput"
                        className="font-display block text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em] mb-1.5"
                      >
                        Responsable o grupo{' '}
                        <span className="font-normal text-white/50 normal-case tracking-normal">
                          (opcional)
                        </span>
                      </label>
                      <input
                        id="ownerInput"
                        type="text"
                        maxLength={48}
                        value={owner}
                        onChange={(e) => setOwner(e.target.value)}
                        placeholder="Ej: Grupo Sendero, Guía Juan..."
                        className="w-full bg-[#264032] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={selectedStats.disponible <= 0}
                        className="font-display w-full py-3.5 px-4 rounded-2xl bg-[#b9d72b] hover:bg-[#c4e22e] active:scale-[0.98] text-[#111f16] font-extrabold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-md shadow-black/25 flex items-center justify-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <CalendarCheck2 className="w-4 h-4" />
                        <span>
                          {selectedStats.disponible > 0 ? 'Confirmar reserva' : 'Sin stock disponible'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsReserveOpen(false)}
                        className="font-display py-3.5 px-4 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-[0.98] border border-white/15 text-white/85 hover:text-white font-bold text-xs uppercase tracking-[0.06em] transition-all cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              </section>
            </div>
          </div>

          {/* PANEL DESPLEGABLE 2: RESUMEN DE INVENTARIO */}
          <div className={`collapsible-panel ${isSummaryOpen ? 'is-open' : ''}`} aria-hidden={!isSummaryOpen}>
            <div className="collapsible-inner">
              <section className="bg-[#264032]/95 rounded-3xl shadow-xl shadow-black/30 p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {catalog.map((cat) => {
                    const s = getItemStats(cat.id)
                    return (
                      <div
                        key={cat.id}
                        className="bg-[#355543]/80 border border-white/12 rounded-2xl p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">{cat.name}</span>
                          <span className="text-[10px] font-semibold text-white/65 tabular-nums">
                            {s.disponible}/{cat.total} disp.
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#1b2e24] overflow-hidden flex">
                          <div
                            className="h-full bg-[#8fd14f] transition-all duration-300"
                            style={{ width: `${(s.disponible / cat.total) * 100}%` }}
                          />
                          <div
                            className="h-full bg-[#f5b942] transition-all duration-300"
                            style={{ width: `${(s.reservado / cat.total) * 100}%` }}
                          />
                          <div
                            className="h-full bg-[#4fb3d9] transition-all duration-300"
                            style={{ width: `${(s.enUso / cat.total) * 100}%` }}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-1 text-[10px] font-semibold tabular-nums text-center">
                          <span className="text-[#8fd14f]">{s.disponible} disp.</span>
                          <span className="text-[#f5b942]">{s.reservado} res.</span>
                          <span className="text-[#4fb3d9]">{s.enUso} uso</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center justify-center gap-5 pt-2 border-t border-white/10 text-[11px] font-semibold text-white/75">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#8fd14f]" />
                    Disponible
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#f5b942]" />
                    Reservado
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#4fb3d9]" />
                    En uso
                  </span>
                </div>
              </section>
            </div>
          </div>

          {/* SECCIÓN INFERIOR: RESERVAS ACTUALES */}
          <section className="bg-[#264032]/95 rounded-3xl shadow-xl shadow-black/30 p-4 sm:p-5 lg:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display flex items-center gap-2 text-xs sm:text-sm font-bold text-[#b9d72b] uppercase tracking-[0.09em]">
                <CalendarClock className="w-4 h-4" />
                <span>Reservas actuales</span>
                <span className="px-2 py-0.5 rounded-full bg-[#355543] border border-white/15 text-white text-[10px] font-bold tabular-nums">
                  {reservations.length}
                </span>
              </div>

              {undoStack.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="font-display text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:text-[#b9d72b] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-all cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Deshacer
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-white/80">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5b942]/15 border border-[#f5b942]/30 text-[#f5b942] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f5b942]" />
                  <span>{reservedCount}</span> reservadas
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4fb3d9]/15 border border-[#4fb3d9]/30 text-[#4fb3d9] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4fb3d9]" />
                  <span>{inUseCount}</span> en uso
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 bg-[#1d3226] p-1 rounded-xl border border-white/10 sm:w-auto sm:min-w-[260px]">
                {(
                  [
                    ['todas', 'Todas'],
                    ['reservado', 'Reservado'],
                    ['enUso', 'En uso'],
                  ] as [FilterType, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setActiveFilter(value)}
                    className={
                      activeFilter === value
                        ? 'font-display py-1.5 px-2.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] bg-[#b9d72b] text-[#111f16] transition-all cursor-pointer'
                        : 'font-display py-1.5 px-2.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] text-white/70 hover:text-white transition-all cursor-pointer'
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
              {filteredReservations.length === 0 ? (
                <div className="col-span-full py-8 text-center rounded-2xl bg-[#1d3226]/70 border border-dashed border-white/15">
                  <p className="text-xs font-medium text-white/60">
                    No hay reservas en esta categoría.
                  </p>
                </div>
              ) : (
                filteredReservations.map((res) => {
                  const cat = getCatalogItem(res.itemId)
                  const isReservado = res.status === 'reservado'
                  const isEditing = editingId === res.id

                  return (
                    <article
                      key={res.id}
                      className={`bg-[#355543] border ${
                        isReservado ? 'border-[#f5b942]/30' : 'border-[#4fb3d9]/30'
                      } rounded-2xl p-3.5 space-y-3 shadow-md shadow-black/20`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white leading-snug">
                            <span className="text-[#b9d72b] tabular-nums">{res.qty} ×</span> {cat.name}
                          </h3>
                          {res.owner && (
                            <p className="text-xs text-white/75 mt-0.5 flex items-center gap-1 truncate">
                              <User className="w-3 h-3 text-[#b9d72b] shrink-0" />
                              {res.owner}
                            </p>
                          )}
                        </div>

                        {isReservado ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] bg-[#f5b942]/20 text-[#f5b942] border border-[#f5b942]/40 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#f5b942]" />
                            Reservado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] bg-[#4fb3d9]/20 text-[#4fb3d9] border border-[#4fb3d9]/40 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4fb3d9]" />
                            En uso
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#264032] border border-white/15 text-xs font-semibold text-white tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#b9d72b]" />
                          {res.startTime} – {res.endTime} hrs
                        </span>

                        <button
                          type="button"
                          onClick={() => toggleEditTime(res)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 hover:text-[#b9d72b] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          {isEditing ? 'Cerrar' : 'Editar horario'}
                        </button>
                      </div>

                      {isEditing && (
                        <div className="bg-[#264032] border border-white/15 rounded-xl p-2.5 space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <label className="block">
                              <span className="block text-[10px] font-semibold uppercase tracking-[0.05em] text-white/65 mb-1">
                                Inicio
                              </span>
                              <input
                                type="time"
                                value={editStart}
                                onChange={(e) => setEditStart(e.target.value)}
                                className="w-full bg-[#1d3226] border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50"
                              />
                            </label>
                            <label className="block">
                              <span className="block text-[10px] font-semibold uppercase tracking-[0.05em] text-white/65 mb-1">
                                Término
                              </span>
                              <input
                                type="time"
                                value={editEnd}
                                onChange={(e) => setEditEnd(e.target.value)}
                                className="w-full bg-[#1d3226] border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50"
                              />
                            </label>
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white/80 transition-colors cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEditedTime(res.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#b9d72b] hover:bg-[#c4e22e] text-[#111f16] text-[11px] font-bold transition-colors cursor-pointer"
                            >
                              Guardar horario
                            </button>
                          </div>
                        </div>
                      )}

                      <div className={`grid ${isReservado ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-1`}>
                        {isReservado && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsInUse(res)}
                            className="font-display inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#4fb3d9]/20 hover:bg-[#4fb3d9]/30 border border-[#4fb3d9]/45 text-[#4fb3d9] text-[11px] font-bold uppercase tracking-[0.05em] transition-all active:scale-[0.98] cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>En uso</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleReturnToAvailable(res)}
                          className="font-display inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#8fd14f]/20 hover:bg-[#8fd14f]/30 border border-[#8fd14f]/45 text-[#8fd14f] text-[11px] font-bold uppercase tracking-[0.05em] transition-all active:scale-[0.98] cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Devolver</span>
                        </button>
                      </div>
                    </article>
                  )
                })
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center w-full px-4">
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl shadow-black/40 ${toastStyles[toast.type]}`}
          >
            {renderToastIcon(toast.type)}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  )
}