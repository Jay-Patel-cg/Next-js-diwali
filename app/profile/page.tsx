import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";
import { getCurrentUserAndProfile } from "@/lib/data/marketplace";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { user, profile } = await getCurrentUserAndProfile();

  if (!user) {
    redirect("/login?next=/profile");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-stone-900">
          Your Profile
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Update your student details and campus contact preferences.
        </p>
      </div>
      <ProfileForm
        userId={user.id}
        email={user.email || ""}
        profile={profile}
      />
    </div>
  );
}
