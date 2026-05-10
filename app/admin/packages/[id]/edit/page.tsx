import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { PackageTripForm } from "@/components/admin/package-trip-form";

type Props = { params: { id: string } };

export default async function EditPackagePage({ params }: Props) {
  const pkg = await prisma.packageTrip.findUnique({ where: { id: params.id } });
  if (!pkg) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-white">Edit package</h1>
      <PackageTripForm mode="edit" pkg={pkg} />
    </div>
  );
}
