import { BASE } from "@/lib/brand";
import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href={BASE + "/manifest.json"} />
        <link rel="apple-touch-icon" href={BASE + "/icon-192.png"} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="CLATutor" />
        {/* Set theme before paint, stored preference wins; with no
            stored preference the portal now DEFAULTS TO LIGHT (approved
            D2 direction) instead of following prefers-color-scheme.
            Runs before first paint, so a stored "dark" never flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{
              var t = localStorage.getItem('ct-theme') || 'light';
              if (t !== 'dark') { t = 'light'; }
              document.documentElement.setAttribute('data-theme', t);
              if (t === 'dark') { document.documentElement.classList.add('dark'); }
            }catch(e){}})();`,
          }}
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
