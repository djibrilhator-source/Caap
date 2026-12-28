import "./globals.css";import type {Metadata} from "next";
export const metadata:Metadata={title:"CAAP — Connecte-toi",description:"Le réseau social ouvert à tous."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}