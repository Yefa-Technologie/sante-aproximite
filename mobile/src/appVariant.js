import Constants from "expo-constants";

// One code base, three Android apps. The variant is fixed at build time (APP_VARIANT in eas.json).
// "all" (local development) keeps every login profile.
export const VARIANTS = {
  public: {
    title: "Santé Aproximité",
    subtitle: "Signalez une urgence, trouvez un centre de santé et suivez vos demandes.",
    profile: "USER",
    roles: ["USER", "UTILISATEUR", "PATIENT"],
  },
  sante: {
    title: "Santé Aproximité Pro",
    subtitle: "Espace des établissements sanitaires : centre, orientations et évaluations.",
    profile: "CHEF_ETABLISSEMENT",
    roles: ["ETABLISSEMENT", "CHEF_ETABLISSEMENT", "DISTRICT", "REGION"],
  },
  secours: {
    title: "Santé Aproximité Secours",
    subtitle: "Espace des secours et de la sécurité : alertes de votre base et interventions.",
    profile: "EMERGENCY",
    roles: ["SAMU", "SAPEUR_POMPIER", "SAPPEUR_POMPIER", "POLICE", "GENDARMERIE", "PROTECTION_CIVILE", "NATIONAL", "REGULATOR", "DEVELOPER"],
  },
};

export const APP_VARIANT = VARIANTS[Constants.expoConfig?.extra?.appVariant] ? Constants.expoConfig.extra.appVariant : "all";
export const variantConfig = VARIANTS[APP_VARIANT] || null;

export function variantAllows(roles) {
  if (!variantConfig) return true;
  return roles.some((r) => variantConfig.roles.includes(r));
}

export function appNameForRoles(roles) {
  const match = Object.values(VARIANTS).find((v) => roles.some((r) => v.roles.includes(r)));
  return match?.title || VARIANTS.public.title;
}
