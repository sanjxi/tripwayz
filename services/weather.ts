export type WeatherRecommendation = {
  summary: string;
  tempsC?: { min: number; max: number };
};

export async function fetchWeatherRecommendation(
  city: string,
): Promise<WeatherRecommendation> {
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const geoRes = await fetch(geoUrl, { next: { revalidate: 3600 } });
    const geo = await geoRes.json();
    const lat = geo?.results?.[0]?.latitude;
    const lon = geo?.results?.[0]?.longitude;
    if (lat == null || lon == null) {
      return { summary: "Weather data unavailable for this place name." };
    }
    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    const wRes = await fetch(wUrl, { next: { revalidate: 1800 } });
    const w = await wRes.json();
    const max = w?.daily?.temperature_2m_max?.[0];
    const min = w?.daily?.temperature_2m_min?.[0];
    return {
      summary: `Typical upcoming daily range around ${min}°C–${max}°C — dress in layers and check rain radar before hikes.`,
      tempsC: { min, max },
    };
  } catch {
    return { summary: "Could not load weather. Try again later." };
  }
}
