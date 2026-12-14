import React from "react";
import { Composition } from "remotion";
import { TenereShort, TENERE_FRAMES } from "./videos/tenere/Tenere";
import { VasaShort, VASA_FRAMES } from "./videos/vasa/Vasa";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="VasaShort"
      component={VasaShort}
      durationInFrames={VASA_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TenereShort"
      component={TenereShort}
      durationInFrames={TENERE_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
