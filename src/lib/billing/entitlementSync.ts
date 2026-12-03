import { getSupabaseAdmin, isSupabaseAdminConfigured } from "@/lib/db/supabase";
import { resolveTierId, type TierId } from "@/lib/config/tierCatalog";
import type { PaymentProviderId } from "./multiRailProviders";

export interface EntitlementSyncInput {
  userId?: string | null;
  email?: string | null;
  tierId: TierId | string;
  provider: PaymentProviderId;
  externalSubscriptionId?: string | null;
  active: boolean;
}

/**
 * Syncs verified paid subscription tier directly into Supabase Auth `app_metadata.tier`
 * (checked cryptographically by Kale Modu Edge JWT shield) + `profiles` table.
 */
export async function syncSubscriberEntitlement(
  input: EntitlementSyncInput
): Promise<{ synced: boolean; resolvedTier: TierId; detail: string }> {
  const resolvedTier: TierId = input.active
    ? resolveTierId(input.tierId) ?? "pro"
    : "observer";

  if (!isSupabaseAdminConfigured()) {
    return {
      synced: false,
      resolvedTier,
      detail: "Supabase admin service role not configured.",
    };
  }

  try {
    const admin = getSupabaseAdmin();
    let targetUserId = input.userId?.trim() || null;

    if (!targetUserId && input.email) {
      const { data: prof } = await admin
        .from("profiles")
        .select("id")
        .eq("email", input.email.trim().toLowerCase())
        .maybeSingle();
      if (prof?.id) targetUserId = String(prof.id);
    }

    if (targetUserId) {
      await admin.auth.admin.updateUserById(targetUserId, {
        app_metadata: {
          tier: resolvedTier,
          payment_provider: input.provider,
          subscription_active: input.active,
          external_subscription_id: input.externalSubscriptionId ?? null,
        },
      });

      await admin
        .from("profiles")
        .update({
          tier: resolvedTier,
          updated_at: new Date().toISOString(),
        })
        .eq("id", targetUserId);

      return {
        synced: true,
        resolvedTier,
        detail: `Synced Supabase app_metadata.tier=${resolvedTier} via ${input.provider}`,
      };
    }

    return {
      synced: false,
      resolvedTier,
      detail: "No matching Supabase userId/email found for entitlement sync.",
    };
  } catch (err) {
    return {
      synced: false,
      resolvedTier,
      detail: err instanceof Error ? err.message : "Entitlement sync failed",
    };
  }
}
