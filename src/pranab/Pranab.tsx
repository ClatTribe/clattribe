"use client";
import { Archivo, Poppins } from "next/font/google";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isClatutorPage, isUnder } from "@/site/routes";
import LeavingOffer from "./LeavingOffer";
import PranabChat from "./PranabChat";
import { rememberVisit, sendUnsentLeads } from "./save";
import "./pranab.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--pr-sans" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--pr-display" });

/* Pranab AI and the call-back offer, on every CLATutor page. It lives in the root layout
   so that a chat stays open while the visitor moves between pages. */
export default function Pranab() {
  const path = usePathname() ?? "";
  const ours = isClatutorPage(path);
  // A timed test is no place for a chat.
  const testing = isUnder(path, "/portal/test");

  useEffect(() => {
    if (!ours) return;
    rememberVisit();
    sendUnsentLeads();
  }, [ours]);

  if (!ours || testing) return null;
  const studying = isUnder(path, "/portal") || isUnder(path, "/gk-capsule");
  return (
    <div className={`pr ${poppins.variable} ${archivo.variable}`}>
      <PranabChat path={path} quiet={studying} />
      {!studying && path !== "/counselling" && <LeavingOffer />}
    </div>
  );
}
