import prisma from "@/lib/prisma";
import { requireUser } from "@/lib/auth-guard";
import { GlassCard } from "@/components/ui/glass-card";
import { WishlistForm } from "@/components/wishlist/wishlist-form";
import { WishlistList } from "@/components/wishlist/wishlist-list";

export default async function WishlistPage() {
  const user = await requireUser();
  const items = await prisma.wishlistItem.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Wishlist / favorites</h1>
      <GlassCard className="border-white/15">
        <WishlistForm />
        <WishlistList items={items} />
      </GlassCard>
    </div>
  );
}
