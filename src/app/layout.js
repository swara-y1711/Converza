import { Plus_Jakarta_Sans } from "next/font/google";
import { THEME_STORAGE_KEY } from "@/lib/storageKeys";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata = {
  title: "Converza",
  description: "Every conversation, converted.",
};

const themeInitScript = `
  try {
    var savedTheme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
    }
  } catch (error) {}
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={jakarta.variable}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
