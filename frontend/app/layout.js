import "./globals.css";
import Providers from "../components/Providers";

export const metadata = {
  title: "CRM System",
  description: "Customer Relationship Management system built with MERN and Next.js"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
