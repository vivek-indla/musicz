import "./globals.css";
import { Inter } from "next/font/google";
import PlayerProvider from "@/components/PlayerProvider";
import Player from "@/components/Player";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import ThemeToggle from "@/components/ThemeToggle";
const inter=Inter({subsets:["latin"],variable:"--font-inter"});
export const metadata={title:"MusicZ",description:"Music that moves your mood"};
const themeScript=`try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
export default function RootLayout({children}){
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head>
    <body className={`${inter.variable} font-sans`}>
    <PlayerProvider><Sidebar/><ThemeToggle/>
      <main className="md:ml-56 p-4 md:p-8 pb-64 md:pb-64 min-h-screen">{children}</main>
      <Player/><BottomNav/>
    </PlayerProvider></body></html>;
}
