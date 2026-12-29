import { CreditCard, DollarSign, Gift, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fetchSubscriptionPlans } from "@/lib/videos";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { SubscriptionPanel } from "@/components/subscription/SubscriptionPanel";
import { GiftCreditRedirect } from "@/components/subscription/GiftCreditRedirect";
import { paymentMode } from "@/lib/payment-links";
import { subscriptionState, type SubscriptionRecord } from "@/lib/subscriptions";

export default async function SubscriptionPage() {
  const user = await requireUser();
  const supabase = await createClient();

  if (user.role === "admin") {
    return (
      <div className="space-y-6">
        <PageHeader
          icon={<CreditCard className="text-primary" size={28} />}
          title="Subscription"
          description="Pick a plan, pay with mobile money, and every padlock opens until it expires"
        />
        <Card className="p-6">
          <span className="inline-flex items-center gap-2 text-primary font-medium">
            <ShieldCheck size={18} />
            Free admin access
          </span>
          <p className="text-sm text-muted mt-2">
            You&apos;re an admin — every video is unlocked for you without paying.
          </p>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline mt-4"
          >
            <DollarSign size={15} />
            Approve customer deposits on the Admin Panel
          </Link>
        </Card>
      </div>
    );
  }

  const [latestResult, plans] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
    fetchSubscriptionPlans(supabase),
  ]);

  // A running subscription wins over a newer failed or abandoned attempt.
  const recent = (latestResult.data ?? []) as SubscriptionRecord[];
  const latest =
    recent.find((row) => subscriptionState(row) === "active") ?? recent[0] ?? null;
  const state = subscriptionState(latest);

  return (
    <div className="space-y-6">
      <GiftCreditRedirect />
      <PageHeader
        icon={<CreditCard className="text-primary" size={28} />}
        title="Subscription"
        description="Pick a plan, pay with mobile money, and every padlock opens until it expires"
      />

      <SubscriptionPanel
        latest={latest}
        plans={plans}
        mode={paymentMode()}
        state={state}
      />

      <p className="flex items-start gap-2 text-sm text-muted">
        <Gift size={15} className="mt-0.5 shrink-0" />
        <span>
          Looking to send gifts on live streams? Gift credit is bought separately on the{" "}
          <Link href="/dashboard/live/gift-credit" className="text-primary hover:underline">
            Gift Credit page
          </Link>
          .
        </span>
      </p>
    </div>
  );
}