
// db-client.ts é deprecated. Use lib/supabase/client.ts em seu lugar.
// Mantido para compatibilidade com código legado.

import { createAuthenticatedClient } from "@/lib/supabase/client";

export async function getClient(getToken: (options: { template: string }) => Promise<string | null>) {
  const token = await getToken({ template: "supabase" });
  console.log("TOKEN DO CLERK:", token);
  if (!token) throw new Error("Usuário não autenticado");
  return createAuthenticatedClient(token);
}