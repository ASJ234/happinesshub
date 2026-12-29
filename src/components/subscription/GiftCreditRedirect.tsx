"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Gift top-ups used to live on the Subscription page, and older MarzPay links
 * still send payers back to /dashboard/subscription#gift-credit. Forward them
 * to the Gift Credit page so they see their top-up status.
 */
export function GiftCreditRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.hash === "#gift-credit") {
      router.replace("/dashboard/live/gift-credit");
    }
  }, [router]);
  return null;
}
