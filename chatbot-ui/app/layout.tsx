import type { Metadata } from "next";

import { CopilotKit } from "@copilotkit/react-core";
import "./globals.css";
import "@copilotkit/react-ui/styles.css";

export const metadata: Metadata = {
  title: "Sports Dashboard - AI-Powered Live Sports Intelligence",
  description: "Get real-time scoreboards, schedules, news, and team info across 20+ leagues with your AI sports assistant.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={"antialiased"}>
        <CopilotKit runtimeUrl="/api/copilotkit" agent="SportsBot">
          {children}
        </CopilotKit>
      </body>
    </html>
  );
}
