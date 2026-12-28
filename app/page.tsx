import StudioStage from "@/app/components/home/StudioStage";
import BustShowcase from "@/app/components/home/BustShowcase";
import ReliefStage from "@/app/components/home/ReliefStage";
import ProductRail from "@/app/components/home/ProductRail";
import Workshop from "@/app/components/Workshop";
import { getProducts } from "@/lib/shopier";

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <StudioStage />
      <BustShowcase />
      <ReliefStage />
      <ProductRail products={products} />
      <Workshop />
    </>
  );
}
