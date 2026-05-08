import { useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";

export function useShadowMode() {
  const [isShadowMode, setIsShadowMode] = useLocalStorage<boolean>("synapse-shadow-mode", false);

  useEffect(() => {
    if (isShadowMode) {
      document.documentElement.classList.add("shadow-mode");
    } else {
      document.documentElement.classList.remove("shadow-mode");
    }
  }, [isShadowMode]);

  const toggleShadowMode = () => {
    setIsShadowMode((prev) => !prev);
  };

  return { isShadowMode, toggleShadowMode };
}
