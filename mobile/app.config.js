// app.config.js
import 'dotenv/config';
import { networkInterfaces } from "os";

function detectLanIp() {
  const nets = networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        candidates.push({ name, address: net.address });
      }
    }
  }
  if (candidates.length === 0) return null;
  const preferred = candidates.find((c) => /wi-?fi|ethernet/i.test(c.name));
  return (preferred || candidates[0]).address;
}

export default ({ config }) => {
  const env = process.env.NODE_ENV || 'development';
  const isProd = env === "production";

  // En dev, l'IP locale de la machine change souvent (reseau Wi-Fi different) : on la
  // detecte automatiquement plutot que de dependre d'une valeur figee dans .env.
  // EXPO_PUBLIC_LAN_IP permet de forcer une IP precise si la detection se trompe.
  const lanIp = !isProd ? (process.env.EXPO_PUBLIC_LAN_IP || detectLanIp()) : null;

  // EXPO_PUBLIC_API_URL_OVERRIDE force l'URL de l'API (ex: tunnel ngrok quand le telephone
  // ne peut pas joindre le PC en Wi-Fi local).
  const apiUrlOverride = String(process.env.EXPO_PUBLIC_API_URL_OVERRIDE || "").trim();
  const apiUrl = apiUrlOverride
    ? apiUrlOverride
    : isProd
      ? (process.env.EXPO_PUBLIC_API_URL_PROD || process.env.EXPO_PUBLIC_API_URL)
      : (lanIp ? `http://${lanIp}:8081/api` : (process.env.EXPO_PUBLIC_API_URL_DEV || process.env.EXPO_PUBLIC_API_URL));
  const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "";

  // Three Android apps from the same code: public (citizens), sante (health facilities),
  // secours (rescue & security). The public app keeps the historical package so updates install over it.
  const VARIANTS = {
    public:  { name: "Sante Aproximite",         package: "com.yefa.sante" },
    sante:   { name: "Sante Aproximite Pro",     package: "com.yefa.sante.etablissement" },
    secours: { name: "Sante Aproximite Secours", package: "com.yefa.sante.secours" },
  };
  const appVariant = VARIANTS[process.env.APP_VARIANT] ? process.env.APP_VARIANT : "all";
  const variant = VARIANTS[appVariant] || VARIANTS.public;

  return {
    ...config,
    name: variant.name,
    updates: {
      enabled: false,
    },
    android: {
      ...(config.android || {}),
      package: variant.package,
    },
    ios: {
      ...(config.ios || {}),
      bundleIdentifier: variant.package,
    },
    extra: {
      ...(config?.extra || {}),
      apiUrl,
      googleMapsApiKey,
      appVariant
    }
  };
};
