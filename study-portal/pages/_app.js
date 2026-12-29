import { BASE } from "@/lib/brand";
import axios from 'axios';
import '@/styles/globals.css'
import {HeroUIProvider} from "@heroui/react";
import Head from 'next/head';

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import 'react-quill-new/dist/quill.snow.css'
import { Toaster } from 'react-hot-toast';
import { NMNContextProvider } from '@/components/NMNContext';

import {  posthog } from 'posthog-js';
import { useRouter } from 'next/router';
import {PostHogProvider} from 'posthog-js/react'
import { Analytics } from '@vercel/analytics/react';
// The portal can sit under a sub-address (/study). Links know that by themselves; our own API calls learn it here.
if (typeof window !== "undefined" && BASE && !window.__baseFetch) {
  window.__baseFetch = window.fetch.bind(window);
  window.fetch = (input, init) => window.__baseFetch(typeof input === "string" && input.startsWith("/api/") ? BASE + input : input, init);
  axios.interceptors.request.use((c) => { if ((c.url || "").startsWith("/api/")) c.url = BASE + c.url; return c; });
}

export default function App({ Component, pageProps }) {
  
const [userData,setUserData] = useState();

async function getUserData(){
  const {data} = await supabase.auth.getUser();
  
  if(data && data.user != undefined){
    setUserData(data.user)
  }
  else{
    setUserData('no data')
  }
}


const router = useRouter()

useEffect(()=>{
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY,{
    api_host:process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    person_profiles:'always',
    loaded:(posthog)=>{
      if(process.env.NODE_ENV == "development") posthog.debug()
    }
  })

  const handleRouteChange = () => posthog?.capture('$pageview')
  router.events.on('routeChangeComplete',handleRouteChange)

  return ()=>{
  router.events.off('routeChangeComplete',handleRouteChange)
  }
},[])

useEffect(()=>{
getUserData()
},[])

  return <HeroUIProvider>
    <Head>
    <link rel="icon" href={BASE + "/mark.png"} />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"></meta>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@200;300;400;500;700;800&display=swap" rel="stylesheet"/>

    </Head>
   
 <PostHogProvider client={posthog}>
    <Toaster position="bottom-right" toastOptions={{className:" font-sans text-sm",duration: 2000,style:{pointerEvents:"none"} /* a message must never block a button under it (Submit on phones) */}}></Toaster>
    <NMNContextProvider>
    <Component {...pageProps} /></NMNContextProvider></PostHogProvider>
    <Analytics />
    <style jsx global>{`
      html[data-theme="dark"] .qcontent,
      html[data-theme="dark"] .qcontent * {
        color: var(--c-text-primary, #f5f5f4) !important;
        background-color: transparent !important;
      }
      html[data-theme="dark"] .qcontent img {
        background-color: #ffffff !important;
        border-radius: 6px;
        padding: 4px;
      }
    `}</style>
    </HeroUIProvider>
}




