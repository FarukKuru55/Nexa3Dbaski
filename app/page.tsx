import StudioBackdrop from "@/app/components/home/StudioBackdrop";
import StudioStage from "@/app/components/home/StudioStage";
import BustShowcase from "@/app/components/home/BustShowcase";
import ReliefStage from "@/app/components/home/ReliefStage";
import ProductRail from "@/app/components/home/ProductRail";
import Workshop from "@/app/components/Workshop";
import ZAxisRail from "@/app/components/ZAxisRail";

export default function Home() {
  return (
    <div className="relative isolate">
      <StudioBackdrop />
      <ZAxisRail />
      <StudioStage />
      <BustShowcase />
      <ReliefStage />
      <ProductRail />
      <Workshop />
    </div>
  );
}
