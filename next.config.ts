import type {NextConfig} from 'next'; import path from 'node:path';
const c:NextConfig={turbopack:{root:path.resolve('.')},poweredByHeader:false,devIndicators:false,
 async redirects(){return[{source:'/categories/:id*',destination:'/products',permanent:false},{source:'/product/:id',destination:'/api/old/:id',permanent:false}];},
 async headers(){return[{source:'/r/:f*',headers:[{key:'Cache-Control',value:'public, max-age=2592000'}]},{source:'/photos/:f*',headers:[{key:'Cache-Control',value:'public, max-age=2592000'}]},{source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},{key:'X-Frame-Options',value:'SAMEORIGIN'}]}];}};
export default c;
