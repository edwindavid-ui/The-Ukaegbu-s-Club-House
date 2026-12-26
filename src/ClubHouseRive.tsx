import Rive from "@rive-app/react-webgl2";
import type { CSSProperties } from "react";

type Props = { className?: string; label?: string };

export default function ClubHouseRive({ className = "", label = "Animated learning illustration" }: Props) {
  return (
    <div className={["nc-rive-motion", className].filter(Boolean).join(" ")} role="img" aria-label={label}>
      <Rive
        src="/rive-assets/discovery-pulse/build/discovery-pulse.riv"
        stateMachine="Discovery Pulse State Machine"
        autoplay
        style={{ width: "100%", height: "100%" } as CSSProperties}
      />
    </div>
  );
}
