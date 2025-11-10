// app/layout.tsx
import "./globals.css";
import HeaderSignIn from "../components/header-signin";
import HeaderAccount from "../components/header-account";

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
