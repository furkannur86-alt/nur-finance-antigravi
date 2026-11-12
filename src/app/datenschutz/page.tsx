import { redirect } from "next/navigation";
import { LEGAL_ENTITY } from "@/lib/config/legalEntity";

export default function DatenschutzPage() {
  redirect(LEGAL_ENTITY.legalRoutes.privacy);
}
