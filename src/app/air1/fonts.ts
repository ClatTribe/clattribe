import { Archivo, Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-air1" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-air1-display" });

/** Class for the root of every page that uses air1.css. */
export const rootClass = `air1 ${poppins.variable} ${archivo.variable}`;
