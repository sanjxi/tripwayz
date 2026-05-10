export const labels = {
  en: {
    navDashboard: "Dashboard",
    navTrips: "My Trips",
  },
  es: {
    navDashboard: "Panel",
    navTrips: "Mis viajes",
  },
} as const;

export type Locale = keyof typeof labels;
