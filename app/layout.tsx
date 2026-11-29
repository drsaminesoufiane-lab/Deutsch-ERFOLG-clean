import GlobalFestive from "@/components/festive/GlobalFestive";
import "./administration/parametres/apparence/festive-studio.css";
import "./administration/parametres/apparence/signature-decor.css";
import AnalyticsConsent from "@/components/analytics/AnalyticsConsent";

import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  title: {
    default: "Deutsch-Erfolg | Deutsch lernen. Erfolgreich sein!",
    template: "%s | Deutsch-Erfolg",
  },
  description:
    "Deutsch-Erfolg : Ihre Plattform zum Deutschlernen und zum erfolgreichen Bestehen der Deutschprüfungen.",
  applicationName: "Deutsch-Erfolg",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>
        <LanguageProvider>
          {children}
          <AnalyticsConsent />
          <GlobalFestive />
        </LanguageProvider>
      </body>
    </html>
  );
}
