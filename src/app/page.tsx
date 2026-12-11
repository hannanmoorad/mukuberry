import Home from "./client";
import { getSiteData } from "@/lib/site-data";
export const dynamic = "force-dynamic";
export default async function Page() {
  const initial = await getSiteData();
  return <Home initial={initial as never} />;


}
