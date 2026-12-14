import { Suspense } from "react";
import { GlobalAppShell } from "@/components/GlobalAppShell";
import { getCurrentUser } from "@/lib/auth";

async function HomePageContent() {
  const initialBuyer = await getCurrentUser();
  return <GlobalAppShell initialBuyer={initialBuyer} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<GlobalAppShell initialBuyer={null} />}>
      <HomePageContent />
    </Suspense>
  );
}
