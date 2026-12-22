import { StudentProfileClient } from "@/components/student/profile-client";
import { requireStudentPage } from "@/lib/permissions";
import { getStudentProfilePageData } from "@/services/student-profile.service";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage() {
  const { user } = await requireStudentPage();
  const initialData = await getStudentProfilePageData(user.id);

  return <StudentProfileClient initialData={initialData} />;
}
