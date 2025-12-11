import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // For now, allow access - you can add auth check here if needed
  // if (!user) {
  //   redirect("/login");
  // }

  return <>{children}</>;
}

