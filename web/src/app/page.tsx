import { AppShowcase } from "./components/AppShowcase";
import { Availability } from "./components/Availability";
import { Essentials } from "./components/Essentials";
import { FounderLetter } from "./components/FounderLetter";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { MadeFor } from "./components/MadeFor";
import { RentalOffer } from "./components/RentalOffer";
import { TheChoice } from "./components/TheChoice";
import { TheUnit } from "./components/TheUnit";

export default function Page() {
  return (
    <>
      <Header />
      <Hero />
      <TheChoice />
      <Essentials />
      <FounderLetter />
      <MadeFor />
      <TheUnit />
      <AppShowcase />
      <RentalOffer />
      <Availability />
      <Footer />
    </>
  );
}
