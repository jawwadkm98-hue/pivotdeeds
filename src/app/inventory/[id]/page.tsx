import { redirect } from "next/navigation";

export default async function InventoryListingRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/deals/${id}`);
}
