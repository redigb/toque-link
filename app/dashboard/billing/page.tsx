import { redirect } from "next/navigation";

export default async function BillingDashboardPage() {
  redirect("/dashboard/settings");
}
