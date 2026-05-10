import { fetchWeatherRecommendation } from "@/services/weather";
import { GlassCard } from "@/components/ui/glass-card";

export async function WeatherCard({ place }: { place: string }) {
  const w = await fetchWeatherRecommendation(place);
  return (
    <GlassCard className="border-white/15">
      <h3 className="font-semibold">Weather hint</h3>
      <p className="mt-2 text-sm text-muted-foreground">{w.summary}</p>
    </GlassCard>
  );
}
