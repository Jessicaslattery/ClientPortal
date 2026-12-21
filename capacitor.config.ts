import type { CapacitorConfig } from "@capacitor/cli";

// The iPhone app is a native shell that loads the live website, so web and iPhone
// always share the same data and the same code. Change the URL below to your own
// domain once it is connected in Vercel.
const config: CapacitorConfig = {
  appId: "au.com.pivotco.portal",
  appName: "Pivot Co.",
  webDir: "public",
  server: {
    url: "https://pivot-co-portal.vercel.app",
    cleartext: false,
  },
  ios: {
    contentInset: "always",
    backgroundColor: "#FAFAF8",
  },
};

export default config;
