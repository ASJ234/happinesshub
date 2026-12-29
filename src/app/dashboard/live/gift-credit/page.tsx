import { Gift, Radio } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { chipButtonClass } from "@/components/ui/styles";
import { GiftTopUpForm } from "@/components/wallet/GiftTopUpForm";
import { money } from "@/lib/wallet";
import { fetchGiftTopUpState } from "@/lib/gift-topups";

export default async function GiftCreditPage() {
  const user = await requireUser();
  const supabase = await createClient();

  const [topUp, giftBalance] = await Promise.all([
    fetchGiftTopUpState(supabase, user.id),
    supabase.rpc("gift_balance").then(({ data }) => Number(data ?? 0)),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Gift className="text-primary" size={28} />}
        title="Gift Credit"
        description="Credit for sending gifts to creators during live streams. It is separate from your subscription and doesn't unlock videos."
        actions={
          <Link href="/dashboard/live" className={chipButtonClass}>
            <Radio size={14} />
            Back to Live
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StatCard label="Gift credit to spend on live streams" value={money(giftBalance)} icon={Gift} />
        <div className="lg:col-span-2">
          <GiftTopUpForm topUp={topUp} />
        </div>
      </div>
    </div>
  );
}
