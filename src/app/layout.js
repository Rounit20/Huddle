import "./globals.css";
import { dbConn } from "@/lib/mongo";
import "react-toastify/dist/ReactToastify.css";
import { ConvexClientProvider } from "./ConvexClientProvider";
import Script from "next/script";

export const metadata = {
  metadataBase: new URL("https://find-your-hackathonmates.onrender.com"),
  title: "Huddle by MicroLand — AI-Powered Skill Matching & Team Formation",
  description:
    "Build smarter hackathon teams with AI. Describe your project, get an AI-generated architecture plan, and connect with skill-matched teammates instantly.",
  keywords: [
    "huddle by microland",
    "huddle hackathon",
    "microland team builder",
    "AI team matching",
    "hackathon teams",
    "skill matching",
    "find hackathon teammates",
    "hackathon collaboration",
    "team formation AI",
    "microland hackathon",
  ],
  openGraph: {
    title: "Huddle by MicroLand",
    description: "Build Smarter Teams. Ship Faster.",
    url: "https://find-your-hackathonmates.onrender.com",
    siteName: "MicroLand Team Builder",
    images: [
      {
        url: "/home.png",
        width: 1200,
        height: 630,
        alt: "MicroLand AI Team Builder",
      },
    ],
    type: "website",
  },
};

const Layout = async ({ children }) => {
  return (
    <ConvexClientProvider>
      {children}
    </ConvexClientProvider>
  );
};

export default async function RootLayout({ children }) {
  await dbConn();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("huddle-theme");if(t==="light"){document.documentElement.classList.add("light");document.documentElement.setAttribute("data-theme","light");}else{document.documentElement.classList.remove("light");document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();`,
          }}
        />
        <meta name="google-site-verification" content="t-M6n3gcnibq6sTIUyCs_buoYz4KkqLK6HXJeDD5j_0" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <Script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "MicroLand Team Builder",
              url: "https://find-your-hackathonmates.onrender.com",
              applicationCategory: "DeveloperTool",
              operatingSystem: "Web",
              description:
                "AI-powered team builder for hackathons. Find skill-matched teammates and generate implementation plans.",
              offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            }),
          }}
        />
      </head>
      <body>
        <Layout children={children} />
      </body>
    </html>
  );
}
