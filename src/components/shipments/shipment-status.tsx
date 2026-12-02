import { AlertTriangle, CheckCircle2, CircleDot, PackageCheck, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { TrackingState } from "@/lib/api/tracking";

export const stateTone: Record<TrackingState, StatusTone> = {
  booked: "neutral",
  picked_up: "info",
  in_transit: "info",
  out_for_delivery: "info",
  delivered: "success",
  exception: "error",
};

export const stateIcon = {
  booked: CircleDot,
  picked_up: PackageCheck,
  in_transit: Truck,
  out_for_delivery: Truck,
  delivered: CheckCircle2,
  exception: AlertTriangle,
};

/** Shipment state badge used by tracking, portal and admin (icon + text). */
export async function ShipmentStatus({ state }: { state: TrackingState }) {
  const t = await getTranslations("Tracking.states");
  return (
    <StatusBadge tone={stateTone[state]} icon={stateIcon[state]}>
      {t(state)}
    </StatusBadge>
  );
}
