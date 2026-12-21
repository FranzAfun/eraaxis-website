import { useLocation } from "react-router-dom";
import { useBootstrap } from "./useBootstrap";
import { resolveSeason } from "../../netlify/shared/season.js";

export function useSeason() {
  const { settings } = useBootstrap();
  const { search } = useLocation();
  return resolveSeason({
    setting: settings?.seasonalTheme,
    override: new URLSearchParams(search).get("season"),
  });
}
