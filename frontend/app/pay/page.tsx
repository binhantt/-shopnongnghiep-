import { Suspense } from "react";
import { PayScreen } from "@/features/pay/components/PayScreen";

export default function PayPage() {
  return (
    <Suspense>
      <PayScreen />
    </Suspense>
  );
}
