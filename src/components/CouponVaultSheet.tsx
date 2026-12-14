import React from 'react';
import { Check, Lock, Sparkles, Ticket } from 'lucide-react';
import {
  SECRET_COUPONS,
  getCouponCollectionSummary,
  type SecretCoupon,
  type SecretCouponId,
} from '../utils/secretCoupons';
import { BottomSheet } from './BottomSheet';

interface CouponVaultSheetProps {
  open: boolean;
  onClose: () => void;
  discoveredCouponIds: string[];
  redeemedCouponIds: string[];
  onInspectCoupon: (coupon: SecretCoupon) => void;
  onToggleRedeem: (couponId: SecretCouponId) => void;
}

export function CouponVaultSheet({
  open,
  onClose,
  discoveredCouponIds,
  redeemedCouponIds,
  onInspectCoupon,
  onToggleRedeem,
}: CouponVaultSheetProps) {
  const summary = getCouponCollectionSummary(discoveredCouponIds, redeemedCouponIds);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Tu cuponera secreta"
      subtitle={`${summary.discoveredCount} de ${summary.total} cupones descubiertos · ${summary.redeemedCount} canjeados`}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="btn-tactile btn-twilight w-full min-h-[46px] px-6 py-2.5 text-sm font-semibold"
        >
          Seguir explorando secretos
        </button>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F5EFE6] border border-[#8A6242]/20 p-4 space-y-2.5">
          <p className="text-xs sm:text-sm text-[#3F3832] leading-relaxed">
            Escondí {summary.total} pequeños juegos y cupones válidos entre tú y yo
            por toda la página. Cada vez que encuentres uno, se guarda aquí para
            que lo canjees cuando tú quieras.
          </p>
          <div className="w-full h-2 rounded-full bg-[#141312]/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D96B27] to-[#B91C1C] transition-all duration-500"
              style={{
                width: `${Math.round((summary.discoveredCount / summary.total) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {SECRET_COUPONS.map((coupon) => {
            const isDiscovered = discoveredCouponIds.includes(coupon.id);
            const isRedeemed = redeemedCouponIds.includes(coupon.id);

            if (!isDiscovered) {
              return (
                <div
                  key={coupon.id}
                  data-coupon-slot={coupon.id}
                  data-coupon-unlocked="false"
                  className="rounded-2xl border border-dashed border-[#8A6242]/30 bg-[#F5EFE6]/70 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#524B44]">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#8A6242]" />
                      <span>Cupón escondido · {coupon.code}</span>
                    </span>
                    <span className="text-[11px] text-[#8A6242]">Por descubrir</span>
                  </div>
                  <p className="text-xs text-[#524B44]/90 leading-relaxed">
                    <span className="font-semibold text-[#1E324A]">Pista: </span>
                    {coupon.hint}
                  </p>
                </div>
              );
            }

            return (
              <div
                key={coupon.id}
                data-coupon-slot={coupon.id}
                data-coupon-unlocked="true"
                className="rounded-2xl border border-[#D98A36]/40 bg-gradient-to-br from-[#FFFDF8] to-[#F7ECDA] p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#9A3412] uppercase tracking-wider">
                      <Ticket className="w-3.5 h-3.5 text-[#D96B27]" />
                      <span>{coupon.code}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#1E324A]/75 normal-case tracking-normal font-medium">
                        {coupon.whereLabel}
                      </span>
                    </div>
                    <h4 className="font-display text-base sm:text-lg font-medium text-[#141312] leading-snug">
                      {coupon.title}
                    </h4>
                    <p className="text-xs text-[#524B44] leading-relaxed">
                      {coupon.benefit}
                    </p>
                  </div>

                  {isRedeemed && (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#1E324A] text-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium">
                      <Check className="w-3 h-3" />
                      <span>Canjeado</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onInspectCoupon(coupon)}
                    className="btn-tactile btn-linen min-h-[40px] px-4 py-1.5 text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C95232]" />
                    <span>Abrir vale</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleRedeem(coupon.id)}
                    className={`btn-tactile min-h-[40px] px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${
                      isRedeemed ? 'btn-linen' : 'btn-wax'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isRedeemed ? 'Volver a activar' : 'Canjear cupón'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
