import { StorePage } from "@/components/StorePage";
import { getOutfits } from "@/data/outfits";

export default async function Home() {
  return <StorePage outfits={await getOutfits()} />;
}
