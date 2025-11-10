// app/layout.tsx
import "./globals.css";
import HeaderAccount from "../components/header";

import "../styles/navbar.module.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{backgroundColor:"#FFFFFF"}}>
      <body>
        {/* <HeaderSignIn /> */}
        <HeaderAccount />
        <main>{children}</main>
      </body>
    </html>
  );
}
