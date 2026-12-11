import "./globals.css";
import { Inter } from "next/font/google";
import PlayerProvider from "@/components/PlayerProvider";
import Player from "@/components/Player";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import ThemeToggle from "@/components/ThemeToggle";
import LockScreenPlayer from "@/components/LockScreenPlayer";
import InstallPrompt from "@/components/InstallPrompt";
const inter=Inter({subsets:["latin"],variable:"--font-inter"});
export const metadata={title:"MusicZ",description:"Music that moves your mood",appleWebApp:{capable:true,title:"MusicZ",statusBarStyle:"default"},manifest:"/manifest.json"};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#e2563b"};
const themeScript=`try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;
export default function RootLayout({children}){
  return <html lang="en" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:themeScript}}/>
    {/* PWA and iOS meta tags for lock screen media controls */}
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="MusicZ" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
    <link rel="icon" href="/icon-192.png" sizes="192x192" />
    <meta name="theme-color" content="#e2563b" />
    <meta name="apple-mobile-web-app-launch-screen" content="image-minimal" />
    <link rel="manifest" href="/manifest.json" />
  </head>
    <body className={`${inter.variable} font-sans`}>
    <PlayerProvider>
      <Sidebar/>
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 z-30 bg-bg border-b-2 border-line flex items-center px-4">
        <span className="text-xl font-black tracking-tight text-accent">MUSICZ</span>
      </div>
      <ThemeToggle/>
      <LockScreenPlayer />
      <InstallPrompt />
      <main className="md:ml-56 p-4 pt-[4.5rem] md:p-8 pb-64 md:pb-64 min-h-screen overflow-x-hidden">{children}</main>
      <Player/><BottomNav/>
    </PlayerProvider>
    </body></html>;
}
