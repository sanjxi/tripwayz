import { PackageTripForm } from "@/components/admin/package-trip-form";

export default function NewPackagePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-white">New package trip</h1>
      <PackageTripForm mode="create" />
    </div>
  );
}
