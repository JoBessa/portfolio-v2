import { Fullpage } from "@/components/fullpage";
import { Connect } from "@/components/sections/connect";
import { CoreSys } from "@/components/sections/core-sys";
import { Hero } from "@/components/sections/hero";
import { Lab } from "@/components/sections/lab";

export default function Home() {
  return (
    <main>
      {/* L'ordre des sections doit suivre SECTION_IDS (lib/fullpage.ts). */}
      <Fullpage>
        <Hero />
        <CoreSys />
        <Lab />
        <Connect />
      </Fullpage>
    </main>
  );
}
