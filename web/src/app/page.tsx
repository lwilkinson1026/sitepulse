import { AppShowcase } from "./components/AppShowcase";
import { Availability } from "./components/Availability";
import { Essentials } from "./components/Essentials";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { MadeFor } from "./components/MadeFor";
import { RentalOffer } from "./components/RentalOffer";
import { TheUnit } from "./components/TheUnit";

export default function Page() {
  return (
    <>
      <Header />
      <Hero />
      <Essentials />
      <MadeFor />
      <TheUnit />
      <AppShowcase />
      <RentalOffer />
      <Availability />
      <Footer />
    </>
  );
}
