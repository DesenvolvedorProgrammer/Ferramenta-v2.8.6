// Helpers de tenant: associa o usuário/org Clerk ao workspace_id usado no Supabase.
import { auth, currentUser } from "@clerk/nextjs/server";
import { createServerClient } from "@/lib/supabase/server";

/** Chave de tenant: orgId (organização) tem prioridade sobre userId. */
export async function getClerkTenantKey(): Promise<string> {
  const { userId, orgId } = await auth();

  if (!userId) {
    throw new Error("Usuário não autenticado.");
  }

  return orgId ?? userId;
}

export async function getOrCreateWorkspaceId(): Promise<string> {
  const tenantKey = await getClerkTenantKey();
  const supabase = await createServerClient();

  const { data: existing, error: selectError } = await supabase
    .from("workspaces")
    .select("id")
    .eq("clerk_user_id", tenantKey)
    .maybeSingle();

  if (selectError) {
    throw new Error(`Falha ao buscar workspace: ${selectError.message}`);
  }

  if (existing?.id) {
    return existing.id;
  }

  const user = await currentUser();
  const name =
    user?.fullName?.trim() ||
    user?.username?.trim() ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "Meu workspace";

  const { data: created, error: insertError } = await supabase
    .from("workspaces")
    .insert({ clerk_user_id: tenantKey, name })
    .select("id")
    .single();

  if (insertError || !created?.id) {
    throw new Error(`Falha ao criar workspace: ${insertError?.message ?? "desconhecido"}`);
  }

  return created.id;
}
