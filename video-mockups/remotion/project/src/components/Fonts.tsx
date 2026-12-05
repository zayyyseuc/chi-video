import { staticFile } from 'remotion';
export const Fonts = () => (
  <style>{`
    @font-face{font-family:Geist;src:url(${staticFile('fonts/Geist-Variable.woff2')}) format('woff2');font-weight:100 900}
    @font-face{font-family:GeistMono;src:url(${staticFile('fonts/GeistMono-Variable.woff2')}) format('woff2');font-weight:100 900}
  `}</style>
);
