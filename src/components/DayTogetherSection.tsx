import React from 'react';
import { CalendarHeart, Check, Film, Music, Pencil, Utensils } from 'lucide-react';
import {
  DAY_INVITATION,
  JAQUI_DESSERT_OPTIONS,
  JAQUI_FOOD_OPTIONS,
  JAQUI_MOVIE_OPTIONS,
  JAQUI_MUSIC_OPTIONS,
} from '../data/jaquiContent';
import type { DayPlanSelection } from '../utils/experienceState';
import type { DayInvitationData } from '../utils/supabaseContent';

interface DayTogetherSectionProps {
  invitation?: DayInvitationData;
  isEditMode?: boolean;
  dayPlan: DayPlanSelection;
  onUpdatePlan: (patch: Partial<DayPlanSelection>) => void;
  onConfirmPlan: () => void;
  onEditInvitation?: () => void;
}

export function DayTogetherSection({
  invitation = DAY_INVITATION,
  isEditMode = false,
  dayPlan,
  onUpdatePlan,
  onConfirmPlan,
  onEditInvitation,
}: DayTogetherSectionProps) {
  return (
    <section
      aria-labelledby="day-heading"
      className="space-y-8"
    >
      {/* Tarjeta principal de invitación */}
      <div className="bg-[#1E324A] text-[#FAF7F2] rounded-3xl p-7 sm:p-10 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#F3D5B5]">
            <CalendarHeart className="w-4 h-4" />
            <span>{invitation.kicker}</span>
          </div>
          {isEditMode && onEditInvitation && (
            <button
              type="button"
              data-testid="edit-day-invitation-btn"
              onClick={onEditInvitation}
              className="btn-tactile btn-moonlight min-h-[36px] px-3.5 py-1 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5 text-[#F3D5B5]" />
              <span>Editar invitación</span>
            </button>
          )}
        </div>

        <h1
          id="day-heading"
          className="font-display text-3xl sm:text-4xl font-medium leading-tight max-w-2xl"
        >
          {invitation.title}
        </h1>

        <p className="text-sm sm:text-base text-[#FAF7F2]/82 leading-relaxed max-w-2xl">
          {invitation.introText}
        </p>

        {/* Detalles cálidos de la cita (editables en Supabase) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl bg-[#FAF7F2]/8 border border-[#FAF7F2]/12 p-4 space-y-1">
            <p className="text-xs text-[#F3D5B5]/85">Nuestro momento</p>
            <p className="text-sm font-medium text-[#FAF7F2]">
              {invitation.datePlaceholder}
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2]/8 border border-[#FAF7F2]/12 p-4 space-y-1">
            <p className="text-xs text-[#F3D5B5]/85">El plan</p>
            <p className="text-sm font-medium text-[#FAF7F2]">
              {invitation.placePlaceholder}
            </p>
          </div>
        </div>
      </div>

      {/* Selector interactivo con los gustos reales de Jaqui */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Comida y postre */}
        <div className="bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 p-6 sm:p-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]">
              <Utensils className="w-4 h-4 text-[#B91C1C]" />
              <span>01. ¿Qué se te antoja comer?</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {JAQUI_FOOD_OPTIONS.map((item) => {
                const selected = dayPlan.food === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdatePlan({ food: item })}
                    className={`btn-tactile min-h-[44px] px-5 py-2 text-sm font-medium ${
                      selected ? 'btn-twilight' : 'btn-choice'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#141312]/8">
            <p className="text-xs font-medium text-[#1E324A]">
              02. Y para el postre
            </p>
            <div className="flex flex-wrap gap-2.5">
              {JAQUI_DESSERT_OPTIONS.map((item) => {
                const selected = dayPlan.dessert === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdatePlan({ dessert: item })}
                    className={`btn-tactile min-h-[44px] px-5 py-2 text-sm font-medium ${
                      selected ? 'btn-wax' : 'btn-choice'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Película y música */}
        <div className="bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 p-6 sm:p-7 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]">
              <Film className="w-4 h-4 text-[#B91C1C]" />
              <span>03. ¿Qué película vemos juntos?</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {JAQUI_MOVIE_OPTIONS.map((item) => {
                const selected = dayPlan.movie === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdatePlan({ movie: item })}
                    className={`btn-tactile min-h-[44px] px-5 py-2 text-sm font-medium ${
                      selected ? 'btn-twilight' : 'btn-choice'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#141312]/8">
            <div className="flex items-center gap-2 text-xs font-medium text-[#1E324A]">
              <Music className="w-4 h-4 text-[#B91C1C]" />
              <span>04. ¿Quién suena en el camino?</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {JAQUI_MUSIC_OPTIONS.map((item) => {
                const selected = dayPlan.music === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdatePlan({ music: item })}
                    className={`btn-tactile min-h-[44px] px-4 py-2 text-sm font-medium ${
                      selected ? 'btn-lantern' : 'btn-choice'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Nota libre y confirmación */}
      <div className="bg-[#FAF7F2] rounded-3xl border border-[#141312]/10 p-6 sm:p-7 space-y-4">
        {(dayPlan.food || dayPlan.dessert || dayPlan.movie || dayPlan.music) && (
          <p className="text-xs text-[#1E324A]/80 leading-relaxed">
            Tu plan hasta ahora:{' '}
            {[dayPlan.food, dayPlan.dessert, dayPlan.movie, dayPlan.music]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="flex-1 space-y-2">
            <label
              htmlFor="day-custom-note"
              className="block text-sm font-medium text-[#141312]"
            >
              ¿Quieres agregar algún antojo o idea extra para nuestro día?
            </label>
            <input
              id="day-custom-note"
              type="text"
              value={dayPlan.customNote}
              onChange={(e) => onUpdatePlan({ customNote: e.target.value })}
              placeholder="Ej. Armar un Lego juntos después de cenar..."
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F5EFE6] border border-[#141312]/15 text-sm text-[#141312] placeholder:text-[#524B44]/60 focus:outline-2 focus:outline-[#1E324A]"
            />
          </div>

          <button
            type="button"
            onClick={onConfirmPlan}
            className="btn-tactile btn-wax min-h-[50px] px-7 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Check className="w-4 h-4" />
            <span>
              {dayPlan.confirmedAt ? 'Actualizar elección' : 'Confirmar nuestro día'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
