// Ambient declarations for untyped third-party modules and experimental browser APIs.

declare module "i18next-xhr-backend";
declare module "translation-check";
declare module "@win11react/react-canvas-draw";

interface BatteryManager extends EventTarget {
  charging: boolean;
  level: number;
  onlevelchange: (() => void) | null;
  onchargingchange: (() => void) | null;
}

interface Navigator {
  getBattery?: () => Promise<BatteryManager>;
}

interface Window {
  BatteryManager?: unknown;
  pythonRunner?: any;
  pythonResult?: any;
  onstart?: any;
  dycalendar?: any;
}

declare module "react-lazy-load-image-component";
