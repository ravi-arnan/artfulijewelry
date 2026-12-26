import type { Metadata } from "next";
import { ArtfuliLanding } from "@/components/landing/ArtfuliLanding";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <ArtfuliLanding />;
}
