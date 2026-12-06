"use client";
import { motion } from "framer-motion";
export default function PageFade({children}){return <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.3}}>{children}</motion.div>;}
