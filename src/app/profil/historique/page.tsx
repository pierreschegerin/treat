import { ProfileAnalytics } from "@/components/profile-analytics";
import { Topbar } from "@/components/topbar";

export default function ProfileHistoryPage() {
  return (
    <div>
      <Topbar title="Mon historique" back="/profil" />
      <div className="px-4 pb-6">
        <ProfileAnalytics />
      </div>
    </div>
  );
}
