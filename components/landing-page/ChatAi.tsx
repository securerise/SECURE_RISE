// "use client";

// import Script from "next/script";
// import { usePathname } from "next/navigation";
// import { useEffect } from "react";

// const PRIVATE_PREFIXES = ["/user-dashboard", "/admin-dashboard", "/auth-page"];

// const isPrivatePath = (pathname: string | null) =>
//   PRIVATE_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

// export default function ChatAi() {
//   const pathname = usePathname();
//   const isPrivate = isPrivatePath(pathname);

//   // The Tawk widget, once loaded, survives client-side navigations — hide/show it explicitly.
//   useEffect(() => {
//     const tawkApi = (window as any).Tawk_API;
//     if (!tawkApi) return;
//     if (isPrivate) {
//       tawkApi.hideWidget?.();
//     } else {
//       tawkApi.showWidget?.();
//     }
//   }, [pathname, isPrivate]);

//   if (isPrivate) {
//     return null;
//   }

//   return (
//     <Script
//       id="tawk-to"
//       strategy="afterInteractive"
//       dangerouslySetInnerHTML={{
//         __html: `
//           var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
//           (function(){
//             var s1 = document.createElement("script"),
//                 s0 = document.getElementsByTagName("script")[0];
//             s1.async = true;
//             s1.src = 'https://embed.tawk.to/69da7be83d36051c387a7988/1jlun812f';
//             s1.charset = 'UTF-8';
//             s1.setAttribute('crossorigin','*');
//             s0.parentNode.insertBefore(s1,s0);
//           })();
//         `,
//       }}
//     />
//   );
// }
