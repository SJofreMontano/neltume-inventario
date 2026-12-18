import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="theme-color" content="#0d1e19" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Inventario Neltume" />
        <meta name="description" content="Control rápido de inventario de arneses y cascos — Parque Neltume" />
        <link rel="manifest" href="data:application/manifest+json;charset=utf-8,%7B%22name%22%3A%22Parque%20Neltume%20-%20Inventario%22%2C%22short_name%22%3A%22Inventario%22%2C%22start_url%22%3A%22.%22%2C%22display%22%3A%22standalone%22%2C%22background_color%22%3A%22%2307110f%22%2C%22theme_color%22%3A%22%23355543%22%7D" />
        <title>Parque Neltume · Gestión de Inventario</title>
      
        <!-- Tipografías: Montserrat (títulos/botones) + Inter (datos/números) -->
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800&display=swap" rel="stylesheet" />
      
        <!-- Tailwind CSS -->
        <script src="https://cdn.tailwindcss.com"></script>
      
        <!-- Lucide Icons -->
        <script src="https://unpkg.com/lucide@latest"></script>
      
        <style>
          :root {
            --neltume-bg-deep: #07110f;
            --neltume-mist: #14384a;
            --neltume-forest: #162d22;
            --neltume-card: #355543;
            --neltume-card-dark: #264032;
            --neltume-border: rgba(255, 255, 255, 0.14);
            --neltume-lime: #b9d72b;
            --neltume-lime-hover: #c4e22e;
            --neltume-ink-dark: #111f16;
            --state-disponible: #8fd14f;
            --state-reservado: #f5b942;
            --state-en-uso: #4fb3d9;
          }
      
          * {
            box-sizing: border-box;
            -webkit-tap-highlight-color: transparent;
          }
      
          body {
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            background:
              radial-gradient(circle at 12% 8%, rgba(20, 56, 74, 0.92) 0%, rgba(7, 17, 15, 0) 48%),
              radial-gradient(circle at 88% 85%, rgba(22, 45, 34, 0.95) 0%, rgba(7, 17, 15, 0) 55%),
              linear-gradient(155deg, #0b1c24 0%, #07110f 48%, #162d22 100%);
            background-attachment: fixed;
            color: #f4f7f5;
            margin: 0;
            min-height: 100vh;
          }
      
          .font-display {
            font-family: 'Montserrat', system-ui, -apple-system, sans-serif;
          }
      
          /* Select nativo estilizado */
          select {
            appearance: none;
            -webkit-appearance: none;
            background-image: none;
          }
      
          select option {
            background-color: #264032;
            color: #ffffff;
          }
      
          /* Ocultar flechas del input numérico */
          input[type=number]::-webkit-inner-spin-button,
          input[type=number]::-webkit-outer-spin-button {
            -webkit-appearance: none;
            margin: 0;
          }
          input[type=number] {
            -moz-appearance: textfield;
          }
      
          @keyframes toastIn {
            from { opacity: 0; transform: translate(-50%, 14px); }
            to { opacity: 1; transform: translate(-50%, 0); }
          }
          .animate-toast {
            animation: toastIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
      
          /* Estilo claro para inputs de hora en modo oscuro */
          input[type="time"]::-webkit-calendar-picker-indicator {
            filter: invert(88%) sepia(24%) saturate(750%) hue-rotate(25deg) brightness(98%) contrast(92%);
            cursor: pointer;
          }
      
          /* Transición suave para el panel colapsable de reserva */
          .collapsible-panel {
            display: grid;
            grid-template-rows: 0fr;
            opacity: 0;
            transition: grid-template-rows 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
          }
          .collapsible-panel.is-open {
            grid-template-rows: 1fr;
            opacity: 1;
          }
          .collapsible-inner {
            overflow: hidden;
          }
        </style>
      </head>
      <body class="py-4 px-5 sm:py-6 sm:px-8 lg:px-10 xl:px-14 flex flex-col items-stretch">
      
        <!-- Contenedor principal responsivo: aprovechamiento total del ancho en PC -->
        <main class="w-full max-w-none space-y-5 lg:space-y-6">
      
          <!-- Cabecera Parque Neltume -->
          <header class="flex items-center justify-between px-1 pb-1">
            <div class="flex items-center gap-3">
              <!-- Logotipo SVG minimalista inspirado en el árbol geométrico de Parque Neltume -->
              <div class="w-11 h-11 rounded-2xl bg-[#264032]/90 border border-white/15 flex items-center justify-center shadow-lg shadow-black/25 shrink-0">
                <svg viewBox="0 0 40 40" class="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Logotipo Parque Neltume">
                  <path d="M20 35V10" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
                  <path d="M20 28L12 20" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
                  <path d="M20 28L28 20" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
                  <path d="M20 21L10 12" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
                  <path d="M20 21L30 12" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
                  <path d="M20 14L15 8" stroke="#b9d72b" stroke-width="2" stroke-linecap="round"/>
                  <path d="M20 14L25 8" stroke="#b9d72b" stroke-width="2" stroke-linecap="round"/>
                  <path d="M16 35H24" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </div>
              <div>
                <h1 class="font-display text-base sm:text-lg font-extrabold tracking-[0.12em] text-white leading-tight uppercase">
                  Parque Neltume
                </h1>
                <p class="font-display text-[11px] font-semibold tracking-[0.08em] text-[#b9d72b] uppercase mt-0.5">
                  Inventario de Equipos
                </p>
              </div>
            </div>
      
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#264032]/85 border border-white/15 text-[11px] font-medium text-emerald-100/90">
              <span class="w-1.5 h-1.5 rounded-full bg-[#b9d72b] animate-pulse"></span>
              PWA
            </span>
          </header>
      
          <!-- Layout Principal: 1 columna en móvil/tablet vertical, fila superior de 2 controles + paneles a ancho completo en PC -->
          <div class="w-full space-y-4 lg:space-y-5">
      
            <!-- FILA SUPERIOR: Ambos botones/encabezados con la misma altura exacta -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 lg:gap-5 items-stretch">
      
              <!-- Control 1: Botón Reservar artículos -->
              <button
                id="btnToggleReserve"
                type="button"
                aria-expanded="false"
                aria-controls="reserveCollapsible"
                onclick="toggleReservePanel()"
                class="font-display w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#b9d72b] hover:bg-[#c4e22e] active:scale-[0.99] text-[#111f16] font-extrabold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all"
              >
                <i id="toggleReserveIcon" data-lucide="plus" class="w-4 h-4"></i>
                <span id="toggleReserveText">Reservar artículos</span>
              </button>
      
              <!-- Control 2: Encabezado Resumen de inventario (misma altura exacta) -->
              <button
                id="btnToggleSummary"
                type="button"
                aria-expanded="false"
                aria-controls="summaryCollapsible"
                onclick="toggleSummaryPanel()"
                class="w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#264032]/95 hover:bg-[#2c4a3a] active:scale-[0.99] shadow-lg shadow-black/25 flex items-center justify-between gap-2 text-left group transition-all"
              >
                <span class="font-display flex items-center gap-2 text-xs sm:text-sm font-bold text-[#b9d72b] uppercase tracking-[0.09em]">
                  <i data-lucide="boxes" class="w-4 h-4"></i>
                  <span>Resumen de inventario</span>
                </span>
                <span class="inline-flex items-center gap-1.5 text-[11px] text-white/70 group-hover:text-[#b9d72b] font-medium transition-colors">
                  <span id="summaryToggleLabel">Ver detalle</span>
                  <i id="summaryChevron" data-lucide="chevron-down" class="w-4 h-4 transition-transform duration-300"></i>
                </span>
              </button>
      
            </div>
      
            <!-- PANEL DESPLEGABLE 1 (ANCHO COMPLETO): FORMULARIO DE RESERVA -->
            <div id="reserveCollapsible" class="collapsible-panel" aria-hidden="true">
              <div class="collapsible-inner">
                <section class="bg-[#355543] rounded-3xl shadow-2xl shadow-black/40 p-4 sm:p-6">
                  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      
                    <!-- Columna izquierda en PC: selector de artículo + stock actual -->
                    <div class="lg:col-span-5 space-y-4">
                      <div>
                        <label for="itemSelect" class="font-display block text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em] mb-2">
                          Artículo del inventario
                        </label>
                        <div class="relative">
                          <select
                            id="itemSelect"
                            class="w-full bg-[#264032] hover:bg-[#20362a] border border-white/20 rounded-2xl py-4 pl-4 pr-11 text-base font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b] transition-all cursor-pointer shadow-inner"
                          >
                            <!-- Renderizado dinámico -->
                          </select>
                          <div class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#b9d72b]">
                            <i data-lucide="chevron-down" class="w-5 h-5"></i>
                          </div>
                        </div>
                      </div>
      
                      <!-- Resumen compacto de los 3 estados + barra segmentada -->
                      <div class="space-y-3">
                        <div class="flex items-center justify-between text-xs">
                          <span class="font-display font-semibold uppercase tracking-[0.06em] text-white/80 text-[11px]">
                            Stock del artículo
                          </span>
                          <span id="totalBadge" class="font-semibold text-[#111f16] bg-[#b9d72b] px-2.5 py-0.5 rounded-full text-[11px] tabular-nums">
                            0 unidades
                          </span>
                        </div>
      
                        <div class="grid grid-cols-3 gap-2.5">
                          <div class="bg-[#264032] border border-[#8fd14f]/35 rounded-2xl p-2.5 text-center">
                            <div class="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#b9d72b]">
                              <span class="w-2 h-2 rounded-full bg-[#8fd14f]"></span>
                              Disponible
                            </div>
                            <p id="countDisponible" class="text-2xl font-bold text-white mt-0.5 tabular-nums">0</p>
                          </div>
      
                          <div class="bg-[#264032] border border-[#f5b942]/35 rounded-2xl p-2.5 text-center">
                            <div class="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#f5b942]">
                              <span class="w-2 h-2 rounded-full bg-[#f5b942]"></span>
                              Reservado
                            </div>
                            <p id="countReservado" class="text-2xl font-bold text-white mt-0.5 tabular-nums">0</p>
                          </div>
      
                          <div class="bg-[#264032] border border-[#4fb3d9]/35 rounded-2xl p-2.5 text-center">
                            <div class="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#4fb3d9]">
                              <span class="w-2 h-2 rounded-full bg-[#4fb3d9]"></span>
                              En uso
                            </div>
                            <p id="countEnUso" class="text-2xl font-bold text-white mt-0.5 tabular-nums">0</p>
                          </div>
                        </div>
      
                        <div class="w-full h-2.5 rounded-full bg-[#1b2e24] border border-white/10 overflow-hidden flex">
                          <div id="barDisponible" class="h-full bg-[#8fd14f] transition-all duration-300" style="width: 100%"></div>
                          <div id="barReservado" class="h-full bg-[#f5b942] transition-all duration-300" style="width: 0%"></div>
                          <div id="barEnUso" class="h-full bg-[#4fb3d9] transition-all duration-300" style="width: 0%"></div>
                        </div>
                      </div>
                    </div>
      
                    <hr class="border-white/12 lg:hidden" />
      
                    <!-- Columna derecha en PC: Formulario de Reserva -->
                    <form id="reserveForm" class="lg:col-span-7 space-y-4">
                      <!-- Cantidad táctil + Máx -->
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-display text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em]">
                          Cantidad
                        </span>
      
                        <div class="flex items-center gap-2">
                          <div class="inline-flex items-center bg-[#264032] border border-white/15 rounded-2xl p-1">
                            <button
                              type="button"
                              onclick="changeQty(-1)"
                              aria-label="Disminuir cantidad"
                              class="w-10 h-10 rounded-xl bg-[#355543] hover:bg-[#3f644f] active:scale-95 text-white flex items-center justify-center transition-all"
                            >
                              <i data-lucide="minus" class="w-4 h-4"></i>
                            </button>
                            <input
                              id="qtyInput"
                              type="number"
                              min="1"
                              value="1"
                              aria-label="Cantidad a reservar"
                              class="w-14 text-center bg-transparent text-lg font-bold text-white focus:outline-none tabular-nums"
                            />
                            <button
                              type="button"
                              onclick="changeQty(1)"
                              aria-label="Aumentar cantidad"
                              class="w-10 h-10 rounded-xl bg-[#355543] hover:bg-[#3f644f] active:scale-95 text-white flex items-center justify-center transition-all"
                            >
                              <i data-lucide="plus" class="w-4 h-4"></i>
                            </button>
                          </div>
      
                          <button
                            type="button"
                            onclick="setMaxQty()"
                            class="font-display h-12 px-3.5 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-95 border border-[#b9d72b]/45 text-[#b9d72b] text-xs font-bold uppercase tracking-[0.06em] transition-all"
                          >
                            Máx
                          </button>
                        </div>
                      </div>
      
                      <!-- Horario de reserva -->
                      <div class="space-y-2">
                        <div class="flex items-center justify-between">
                          <span class="font-display text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em]">
                            Horario de reserva
                          </span>
                          <span class="text-[11px] text-white/60">09:00 a 19:00 hrs</span>
                        </div>
      
                        <div class="grid grid-cols-2 gap-2.5">
                          <label class="block">
                            <span class="block text-[10px] font-semibold uppercase tracking-[0.06em] text-white/70 mb-1">Inicio</span>
                            <input
                              id="startTimeInput"
                              type="time"
                              value="10:00"
                              required
                              class="w-full bg-[#264032] border border-white/20 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                            />
                          </label>
                          <label class="block">
                            <span class="block text-[10px] font-semibold uppercase tracking-[0.06em] text-white/70 mb-1">Término</span>
                            <input
                              id="endTimeInput"
                              type="time"
                              value="12:00"
                              required
                              class="w-full bg-[#264032] border border-white/20 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                            />
                          </label>
                        </div>
      
                        <!-- Bloques horarios rápidos -->
                        <div class="flex flex-wrap gap-1.5 pt-0.5">
                          <button type="button" onclick="setTimeSlot('09:00','11:00')" class="px-2.5 py-1 rounded-lg bg-[#264032] hover:bg-[#1f3529] border border-white/15 text-[11px] font-medium text-white/85 hover:text-[#b9d72b] transition-colors">09:00–11:00</button>
                          <button type="button" onclick="setTimeSlot('11:00','13:00')" class="px-2.5 py-1 rounded-lg bg-[#264032] hover:bg-[#1f3529] border border-white/15 text-[11px] font-medium text-white/85 hover:text-[#b9d72b] transition-colors">11:00–13:00</button>
                          <button type="button" onclick="setTimeSlot('14:00','16:00')" class="px-2.5 py-1 rounded-lg bg-[#264032] hover:bg-[#1f3529] border border-white/15 text-[11px] font-medium text-white/85 hover:text-[#b9d72b] transition-colors">14:00–16:00</button>
                          <button type="button" onclick="setTimeSlot('16:00','18:00')" class="px-2.5 py-1 rounded-lg bg-[#264032] hover:bg-[#1f3529] border border-white/15 text-[11px] font-medium text-white/85 hover:text-[#b9d72b] transition-colors">16:00–18:00</button>
                        </div>
                      </div>
      
                      <!-- Responsable o grupo (opcional) -->
                      <div>
                        <label for="ownerInput" class="font-display block text-[11px] font-bold text-[#b9d72b] uppercase tracking-[0.1em] mb-1.5">
                          Responsable o grupo <span class="font-normal text-white/50 normal-case tracking-normal">(opcional)</span>
                        </label>
                        <input
                          id="ownerInput"
                          type="text"
                          maxlength="48"
                          placeholder="Ej: Grupo Sendero, Guía Juan..."
                          class="w-full bg-[#264032] border border-white/20 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50 focus:border-[#b9d72b]"
                        />
                      </div>
      
                      <!-- Botones Confirmar y Cancelar -->
                      <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 pt-1">
                        <button
                          id="btnReserve"
                          type="submit"
                          class="font-display w-full py-3.5 px-4 rounded-2xl bg-[#b9d72b] hover:bg-[#c4e22e] active:scale-[0.98] text-[#111f16] font-extrabold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-md shadow-black/25 flex items-center justify-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          <i data-lucide="calendar-check-2" class="w-4 h-4"></i>
                          <span>Confirmar reserva</span>
                        </button>
      
                        <button
                          type="button"
                          onclick="closeReservePanel()"
                          class="font-display py-3.5 px-4 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-[0.98] border border-white/15 text-white/85 hover:text-white font-bold text-xs uppercase tracking-[0.06em] transition-all"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
      
                  </div>
                </section>
              </div>
            </div>
      
            <!-- PANEL DESPLEGABLE 2 (ANCHO COMPLETO): RESUMEN DE INVENTARIO -->
            <div id="summaryCollapsible" class="collapsible-panel" aria-hidden="true">
              <div class="collapsible-inner">
                <section class="bg-[#264032]/95 rounded-3xl shadow-xl shadow-black/30 p-4 sm:p-5 space-y-4">
                  <!-- 1 col móvil, 2 cols tablet, 4 cols en PC (una sola fila horizontal) -->
                  <div id="inventorySummaryList" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <!-- Renderizado dinámico -->
                  </div>
      
                  <!-- Leyenda de colores -->
                  <div class="flex items-center justify-center gap-5 pt-2 border-t border-white/10 text-[11px] font-semibold text-white/75">
                    <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#8fd14f]"></span>Disponible</span>
                    <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#f5b942]"></span>Reservado</span>
                    <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#4fb3d9]"></span>En uso</span>
                  </div>
                </section>
              </div>
            </div>
      
            <!-- SECCIÓN INFERIOR A ANCHO COMPLETO: RESERVAS ACTUALES -->
            <section class="bg-[#264032]/95 rounded-3xl shadow-xl shadow-black/30 p-4 sm:p-5 lg:p-6 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="font-display flex items-center gap-2 text-xs sm:text-sm font-bold text-[#b9d72b] uppercase tracking-[0.09em]">
                  <i data-lucide="calendar-clock" class="w-4 h-4"></i>
                  <span>Reservas actuales</span>
                  <span id="reservationsCount" class="px-2 py-0.5 rounded-full bg-[#355543] border border-white/15 text-white text-[10px] font-bold tabular-nums">0</span>
                </div>
      
                <button
                  id="btnUndo"
                  type="button"
                  onclick="undoLastAction()"
                  class="hidden font-display text-[11px] font-bold uppercase tracking-[0.06em] text-white hover:text-[#b9d72b] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-all"
                >
                  <i data-lucide="undo-2" class="w-3.5 h-3.5"></i>
                  Deshacer
                </button>
              </div>
      
              <!-- Barra de resumen rápido y filtros en línea en pantallas medianas/grandes -->
              <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div class="flex items-center gap-2 text-[11px] text-white/80">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5b942]/15 border border-[#f5b942]/30 text-[#f5b942] font-semibold">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#f5b942]"></span>
                    <span id="summaryReserved">0</span> reservadas
                  </span>
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4fb3d9]/15 border border-[#4fb3d9]/30 text-[#4fb3d9] font-semibold">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#4fb3d9]"></span>
                    <span id="summaryInUse">0</span> en uso
                  </span>
                </div>
      
                <!-- Filtros rápidos -->
                <div class="grid grid-cols-3 gap-1.5 bg-[#1d3226] p-1 rounded-xl border border-white/10 sm:w-auto sm:min-w-[260px]">
                  <button type="button" data-filter="todas" onclick="setFilter('todas')" class="filter-btn font-display py-1.5 px-2.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] transition-all">Todas</button>
                  <button type="button" data-filter="reservado" onclick="setFilter('reservado')" class="filter-btn font-display py-1.5 px-2.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] transition-all">Reservado</button>
                  <button type="button" data-filter="enUso" onclick="setFilter('enUso')" class="filter-btn font-display py-1.5 px-2.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] transition-all">En uso</button>
                </div>
              </div>
      
              <!-- Lista de reservas activas: 1 col en móvil, 2 cols en tablet, 3 cols en PC, 4 cols en pantallas extra anchas -->
              <div id="reservationsList" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
                <!-- Renderizado dinámico -->
              </div>
            </section>
      
          </div>
      
        </main>
      
        <!-- Toast de notificación -->
        <div id="toastContainer" class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center w-full px-4"></div>
      
        <script>
          const RESERVATIONS_KEY = 'parque_neltume_reservas_v2';
      
          // Totales fijos exactos del inventario
          const CATALOG = [
            { id: 'arneses-rojos', name: 'Arneses rojos', total: 16 },
            { id: 'arneses-azules', name: 'Arneses azules', total: 28 },
            { id: 'cascos-grises', name: 'Cascos grises', total: 16 },
            { id: 'cascos-blancos', name: 'Cascos blancos', total: 32 }
          ];
      
          // 2 reservas iniciales coherentes con los totales
          const INITIAL_RESERVATIONS = [
            {
              id: 'res-demo-1',
              itemId: 'arneses-rojos',
              qty: 4,
              startTime: '10:00',
              endTime: '12:00',
              owner: 'Grupo Sendero Salto',
              status: 'reservado'
            },
            {
              id: 'res-demo-2',
              itemId: 'cascos-blancos',
              qty: 6,
              startTime: '11:30',
              endTime: '13:30',
              owner: 'Guía Juan Pérez',
              status: 'enUso'
            }
          ];
      
          let reservations = loadReservations();
          let selectedId = CATALOG[0].id;
          let activeFilter = 'todas';
          let editingId = null;
          let isReserveOpen = false;
          let isSummaryOpen = false;
          let undoStack = [];
      
          function updateSummaryPanelUI() {
            const panel = document.getElementById('summaryCollapsible');
            const btn = document.getElementById('btnToggleSummary');
            const label = document.getElementById('summaryToggleLabel');
            const chevron = document.getElementById('summaryChevron');
      
            panel.classList.toggle('is-open', isSummaryOpen);
            panel.setAttribute('aria-hidden', String(!isSummaryOpen));
            btn.setAttribute('aria-expanded', String(isSummaryOpen));
            label.textContent = isSummaryOpen ? 'Ocultar' : 'Ver detalle';
            chevron.style.transform = isSummaryOpen ? 'rotate(180deg)' : 'rotate(0deg)';
          }
      
          function toggleSummaryPanel() {
            isSummaryOpen = !isSummaryOpen;
            updateSummaryPanelUI();
          }
      
          function updateReservePanelUI() {
            const panel = document.getElementById('reserveCollapsible');
            const btn = document.getElementById('btnToggleReserve');
            const icon = document.getElementById('toggleReserveIcon');
            const text = document.getElementById('toggleReserveText');
      
            panel.classList.toggle('is-open', isReserveOpen);
            panel.setAttribute('aria-hidden', String(!isReserveOpen));
            btn.setAttribute('aria-expanded', String(isReserveOpen));
      
            if (isReserveOpen) {
              icon.setAttribute('data-lucide', 'x');
              text.textContent = 'Ocultar formulario';
              btn.className = 'font-display w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#264032] hover:bg-[#1f3529] active:scale-[0.99] border border-white/20 text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all';
            } else {
              icon.setAttribute('data-lucide', 'plus');
              text.textContent = 'Reservar artículos';
              btn.className = 'font-display w-full min-h-[60px] py-3.5 px-5 rounded-2xl bg-[#b9d72b] hover:bg-[#c4e22e] active:scale-[0.99] text-[#111f16] font-extrabold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-lg shadow-black/25 flex items-center justify-center gap-2 transition-all';
            }
            lucide.createIcons({ nodes: [btn] });
          }
      
          function toggleReservePanel() {
            isReserveOpen = !isReserveOpen;
            updateReservePanelUI();
          }
      
          function closeReservePanel() {
            if (!isReserveOpen) return;
            isReserveOpen = false;
            updateReservePanelUI();
          }
      
          function loadReservations() {
            try {
              const raw = localStorage.getItem(RESERVATIONS_KEY);
              if (!raw) return structuredClone(INITIAL_RESERVATIONS);
              const parsed = JSON.parse(raw);
              return Array.isArray(parsed) ? parsed : structuredClone(INITIAL_RESERVATIONS);
            } catch {
              return structuredClone(INITIAL_RESERVATIONS);
            }
          }
      
          function saveReservations() {
            try {
              localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservations));
            } catch (e) {
              console.warn('No se pudieron guardar las reservas', e);
            }
          }
      
          function getCatalogItem(id) {
            return CATALOG.find(c => c.id === id) || CATALOG[0];
          }
      
          function getItemStats(itemId) {
            const cat = getCatalogItem(itemId);
            const reservado = reservations
              .filter(r => r.itemId === itemId && r.status === 'reservado')
              .reduce((acc, r) => acc + r.qty, 0);
            const enUso = reservations
              .filter(r => r.itemId === itemId && r.status === 'enUso')
              .reduce((acc, r) => acc + r.qty, 0);
            const disponible = Math.max(0, cat.total - reservado - enUso);
            return { total: cat.total, disponible, reservado, enUso };
          }
      
          function escapeHtml(str) {
            return String(str || '')
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;');
          }
      
          function showToast(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            const styles = {
              disponible: 'bg-[#8fd14f] text-[#111f16]',
              reservado: 'bg-[#f5b942] text-[#111f16]',
              enUso: 'bg-[#4fb3d9] text-[#07110f]',
              error: 'bg-rose-500 text-white',
              info: 'bg-[#b9d72b] text-[#111f16]'
            };
            const icons = {
              disponible: 'check-circle-2',
              reservado: 'calendar-clock',
              enUso: 'play',
              error: 'alert-circle',
              info: 'info'
            };
      
            const toast = document.createElement('div');
            toast.className = `animate-toast pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl shadow-black/40 ${styles[type] || styles.info}`;
            toast.innerHTML = `<i data-lucide="${icons[type] || icons.info}" class="w-4 h-4 shrink-0"></i><span>${escapeHtml(message)}</span>`;
      
            container.innerHTML = '';
            container.appendChild(toast);
            lucide.createIcons({ nodes: [toast] });
      
            setTimeout(() => {
              toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
              toast.style.opacity = '0';
              toast.style.transform = 'translate(-50%, 10px)';
              setTimeout(() => toast.remove(), 250);
            }, 2500);
          }
      
          function getQty() {
            const val = parseInt(document.getElementById('qtyInput').value, 10);
            return Number.isFinite(val) && val > 0 ? val : 1;
          }
      
          function changeQty(delta) {
            const stats = getItemStats(selectedId);
            const max = Math.max(1, stats.disponible);
            const next = Math.max(1, Math.min(max, getQty() + delta));
            document.getElementById('qtyInput').value = next;
          }
      
          function setMaxQty() {
            const stats = getItemStats(selectedId);
            document.getElementById('qtyInput').value = Math.max(1, stats.disponible);
          }
      
          function setTimeSlot(start, end) {
            document.getElementById('startTimeInput').value = start;
            document.getElementById('endTimeInput').value = end;
          }
      
          function setFilter(filter) {
            activeFilter = filter;
            renderReservations();
          }
      
          function pushUndoSnapshot() {
            undoStack.push(structuredClone(reservations));
            if (undoStack.length > 15) undoStack.shift();
          }
      
          function undoLastAction() {
            if (undoStack.length === 0) return;
            reservations = undoStack.pop();
            editingId = null;
            saveReservations();
            render();
            showToast('Último cambio deshecho', 'info');
          }
      
          function handleReserve(e) {
            e.preventDefault();
            const cat = getCatalogItem(selectedId);
            const stats = getItemStats(selectedId);
            const qty = getQty();
            const startTime = document.getElementById('startTimeInput').value;
            const endTime = document.getElementById('endTimeInput').value;
            const owner = document.getElementById('ownerInput').value.trim();
      
            if (stats.disponible <= 0) {
              showToast(`No hay ${cat.name} disponibles`, 'error');
              return;
            }
            if (qty > stats.disponible) {
              showToast(`Solo hay ${stats.disponible} disponible(s)`, 'error');
              return;
            }
            if (!startTime || !endTime) {
              showToast('Selecciona hora de inicio y término', 'error');
              return;
            }
            if (startTime >= endTime) {
              showToast('La hora de término debe ser mayor a la de inicio', 'error');
              return;
            }
      
            pushUndoSnapshot();
            reservations.unshift({
              id: 'res-' + Date.now(),
              itemId: cat.id,
              qty,
              startTime,
              endTime,
              owner,
              status: 'reservado'
            });
      
            saveReservations();
            document.getElementById('qtyInput').value = 1;
            document.getElementById('ownerInput').value = '';
            closeReservePanel();
            render();
            showToast(`Reservado: ${qty}× ${cat.name} (${startTime}–${endTime})`, 'reservado');
          }
      
          function markAsInUse(id) {
            const target = reservations.find(r => r.id === id);
            if (!target) return;
            pushUndoSnapshot();
            target.status = 'enUso';
            editingId = null;
            saveReservations();
            render();
            const cat = getCatalogItem(target.itemId);
            showToast(`${target.qty}× ${cat.name} ahora en uso`, 'enUso');
          }
      
          function returnToAvailable(id) {
            const target = reservations.find(r => r.id === id);
            if (!target) return;
            pushUndoSnapshot();
            reservations = reservations.filter(r => r.id !== id);
            editingId = null;
            saveReservations();
            render();
            const cat = getCatalogItem(target.itemId);
            showToast(`${target.qty}× ${cat.name} devuelto(s) a disponible`, 'disponible');
          }
      
          function toggleEditTime(id) {
            editingId = editingId === id ? null : id;
            renderReservations();
          }
      
          function saveEditedTime(id) {
            const target = reservations.find(r => r.id === id);
            if (!target) return;
            const startInput = document.getElementById(`edit-start-${id}`);
            const endInput = document.getElementById(`edit-end-${id}`);
            const start = startInput ? startInput.value : '';
            const end = endInput ? endInput.value : '';
      
            if (!start || !end || start >= end) {
              showToast('Ingresa un horario válido (inicio < término)', 'error');
              return;
            }
      
            pushUndoSnapshot();
            target.startTime = start;
            target.endTime = end;
            editingId = null;
            saveReservations();
            renderReservations();
            showToast(`Horario actualizado: ${start} – ${end} hrs`, 'info');
          }
      
          function resetData() {
            pushUndoSnapshot();
            reservations = structuredClone(INITIAL_RESERVATIONS);
            editingId = null;
            activeFilter = 'todas';
            saveReservations();
            render();
            showToast('Datos de ejemplo restablecidos', 'info');
          }
      
          function renderReservations() {
            const reservedCount = reservations.filter(r => r.status === 'reservado').length;
            const inUseCount = reservations.filter(r => r.status === 'enUso').length;
            document.getElementById('reservationsCount').textContent = reservations.length;
            document.getElementById('summaryReserved').textContent = reservedCount;
            document.getElementById('summaryInUse').textContent = inUseCount;
      
            // Estado botón deshacer
            const btnUndo = document.getElementById('btnUndo');
            if (undoStack.length > 0) btnUndo.classList.remove('hidden');
            else btnUndo.classList.add('hidden');
      
            // Estilo activo de filtros
            document.querySelectorAll('.filter-btn').forEach(btn => {
              const isActive = btn.dataset.filter === activeFilter;
              btn.className = isActive
                ? 'filter-btn font-display py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] bg-[#b9d72b] text-[#111f16] transition-all'
                : 'filter-btn font-display py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-[0.05em] text-white/70 hover:text-white transition-all';
            });
      
            const listEl = document.getElementById('reservationsList');
            const filtered = reservations.filter(r =>
              activeFilter === 'todas' ? true : r.status === activeFilter
            );
      
            if (filtered.length === 0) {
              listEl.innerHTML = `
                <div class="col-span-full py-8 text-center rounded-2xl bg-[#1d3226]/70 border border-dashed border-white/15">
                  <p class="text-xs font-medium text-white/60">No hay reservas en esta categoría.</p>
                </div>
              `;
              lucide.createIcons();
              return;
            }
      
            listEl.innerHTML = filtered.map(res => {
              const cat = getCatalogItem(res.itemId);
              const isReservado = res.status === 'reservado';
              const statusBadge = isReservado
                ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] bg-[#f5b942]/20 text-[#f5b942] border border-[#f5b942]/40"><span class="w-1.5 h-1.5 rounded-full bg-[#f5b942]"></span>Reservado</span>`
                : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.05em] bg-[#4fb3d9]/20 text-[#4fb3d9] border border-[#4fb3d9]/40"><span class="w-1.5 h-1.5 rounded-full bg-[#4fb3d9]"></span>En uso</span>`;
      
              const isEditing = editingId === res.id;
      
              return `
                <article class="bg-[#355543] border ${isReservado ? 'border-[#f5b942]/30' : 'border-[#4fb3d9]/30'} rounded-2xl p-3.5 space-y-3 shadow-md shadow-black/20">
                  <!-- Cabecera: artículo + estado -->
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <h3 class="text-sm font-bold text-white leading-snug">
                        <span class="text-[#b9d72b] tabular-nums">${res.qty} ×</span> ${escapeHtml(cat.name)}
                      </h3>
                      ${res.owner ? `<p class="text-xs text-white/75 mt-0.5 flex items-center gap-1 truncate"><i data-lucide="user" class="w-3 h-3 text-[#b9d72b] shrink-0"></i>${escapeHtml(res.owner)}</p>` : ''}
                    </div>
                    ${statusBadge}
                  </div>
      
                  <!-- Horario reservado -->
                  <div class="flex items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#264032] border border-white/15 text-xs font-semibold text-white tabular-nums">
                      <i data-lucide="clock" class="w-3.5 h-3.5 text-[#b9d72b]"></i>
                      ${escapeHtml(res.startTime)} – ${escapeHtml(res.endTime)} hrs
                    </span>
      
                    <button
                      type="button"
                      onclick="toggleEditTime('${res.id}')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80 hover:text-[#b9d72b] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-colors"
                    >
                      <i data-lucide="pencil" class="w-3 h-3"></i>
                      ${isEditing ? 'Cerrar' : 'Editar horario'}
                    </button>
                  </div>
      
                  <!-- Editor inline de horario -->
                  ${isEditing ? `
                    <div class="bg-[#264032] border border-white/15 rounded-xl p-2.5 space-y-2">
                      <div class="grid grid-cols-2 gap-2">
                        <label class="block">
                          <span class="block text-[10px] font-semibold uppercase tracking-[0.05em] text-white/65 mb-1">Inicio</span>
                          <input
                            id="edit-start-${res.id}"
                            type="time"
                            value="${escapeHtml(res.startTime)}"
                            class="w-full bg-[#1d3226] border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50"
                          />
                        </label>
                        <label class="block">
                          <span class="block text-[10px] font-semibold uppercase tracking-[0.05em] text-white/65 mb-1">Término</span>
                          <input
                            id="edit-end-${res.id}"
                            type="time"
                            value="${escapeHtml(res.endTime)}"
                            class="w-full bg-[#1d3226] border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#b9d72b]/50"
                          />
                        </label>
                      </div>
                      <div class="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onclick="toggleEditTime('${res.id}')"
                          class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white/80 transition-colors"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onclick="saveEditedTime('${res.id}')"
                          class="px-3 py-1.5 rounded-lg bg-[#b9d72b] hover:bg-[#c4e22e] text-[#111f16] text-[11px] font-bold transition-colors"
                        >
                          Guardar horario
                        </button>
                      </div>
                    </div>
                  ` : ''}
      
                  <!-- Acciones rápidas -->
                  <div class="grid ${isReservado ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-1">
                    ${isReservado ? `
                      <button
                        type="button"
                        onclick="markAsInUse('${res.id}')"
                        class="font-display inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#4fb3d9]/20 hover:bg-[#4fb3d9]/30 border border-[#4fb3d9]/45 text-[#4fb3d9] text-[11px] font-bold uppercase tracking-[0.05em] transition-all active:scale-[0.98]"
                      >
                        <i data-lucide="play" class="w-3.5 h-3.5"></i>
                        <span>En uso</span>
                      </button>
                    ` : ''}
                    <button
                      type="button"
                      onclick="returnToAvailable('${res.id}')"
                      class="font-display inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#8fd14f]/20 hover:bg-[#8fd14f]/30 border border-[#8fd14f]/45 text-[#8fd14f] text-[11px] font-bold uppercase tracking-[0.05em] transition-all active:scale-[0.98]"
                    >
                      <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
                      <span>Devolver</span>
                    </button>
                  </div>
                </article>
              `;
            }).join('');
      
            lucide.createIcons();
          }
      
          function renderInventorySummary() {
            const container = document.getElementById('inventorySummaryList');
            if (!container) return;
      
            container.innerHTML = CATALOG.map(cat => {
              const stats = getItemStats(cat.id);
              const pDisp = (stats.disponible / stats.total) * 100;
              const pRes = (stats.reservado / stats.total) * 100;
              const pUso = (stats.enUso / stats.total) * 100;
      
              return `
                <div class="bg-[#355543]/80 border border-white/12 rounded-2xl p-3 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-white truncate">${escapeHtml(cat.name)}</span>
                    <span class="text-[10px] font-semibold text-white/65 tabular-nums">${stats.disponible}/${stats.total} disp.</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-[#1b2e24] overflow-hidden flex">
                    <div class="h-full bg-[#8fd14f] transition-all duration-300" style="width: ${pDisp}%"></div>
                    <div class="h-full bg-[#f5b942] transition-all duration-300" style="width: ${pRes}%"></div>
                    <div class="h-full bg-[#4fb3d9] transition-all duration-300" style="width: ${pUso}%"></div>
                  </div>
                  <div class="grid grid-cols-3 gap-1 text-[10px] font-semibold tabular-nums text-center">
                    <span class="text-[#8fd14f]">${stats.disponible} disp.</span>
                    <span class="text-[#f5b942]">${stats.reservado} res.</span>
                    <span class="text-[#4fb3d9]">${stats.enUso} uso</span>
                  </div>
                </div>
              `;
            }).join('');
          }
      
          function render() {
            // Menú desplegable
            const select = document.getElementById('itemSelect');
            select.innerHTML = CATALOG.map(cat => {
              const stats = getItemStats(cat.id);
              const isSelected = cat.id === selectedId ? 'selected' : '';
              return `<option value="${cat.id}" ${isSelected}>${escapeHtml(cat.name)} — ${stats.disponible} disp. de ${cat.total}</option>`;
            }).join('');
      
            const stats = getItemStats(selectedId);
            document.getElementById('totalBadge').textContent = `${stats.total} unidades`;
            document.getElementById('countDisponible').textContent = stats.disponible;
            document.getElementById('countReservado').textContent = stats.reservado;
            document.getElementById('countEnUso').textContent = stats.enUso;
      
            document.getElementById('barDisponible').style.width = `${(stats.disponible / stats.total) * 100}%`;
            document.getElementById('barReservado').style.width = `${(stats.reservado / stats.total) * 100}%`;
            document.getElementById('barEnUso').style.width = `${(stats.enUso / stats.total) * 100}%`;
      
            // Ajustar límite máximo del selector de cantidad
            const qtyInput = document.getElementById('qtyInput');
            if (stats.disponible > 0 && getQty() > stats.disponible) {
              qtyInput.value = stats.disponible;
            }
      
            const btnReserve = document.getElementById('btnReserve');
            btnReserve.disabled = stats.disponible <= 0;
            btnReserve.querySelector('span').textContent =
              stats.disponible > 0 ? 'Confirmar reserva' : 'Sin stock disponible';
      
            renderInventorySummary();
            renderReservations();
          }
      
          document.getElementById('itemSelect').addEventListener('change', e => {
            selectedId = e.target.value;
            document.getElementById('qtyInput').value = 1;
            render();
          });
      
          document.getElementById('reserveForm').addEventListener('submit', handleReserve);
      
          updateReservePanelUI();
          updateSummaryPanelUI();
          render();
        </script>
      </body>
    </html>
  )
}

export default App
