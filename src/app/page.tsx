import { StorePage } from "@/components/StorePage";
import { getStore } from "@/data/outfits";

export default async function Home() {
  return <StorePage store={await getStore()} />;
}
