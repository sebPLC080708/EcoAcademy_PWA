import { useEffect } from "react";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title}` : "EcoAcademy";
    return () => {
      document.title = "EcoAcademy"; // reset on unmount
    };
  }, [title]);
}
