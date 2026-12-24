import c from 'classnames';
import { FC } from 'react';
import Link from '~/components/link';
import useLocale from '~/hooks/useLocale';

type VideoProps = {
  src: string;
};

const driveLabels = {
  es: '¿No se reproduce? Abrir el video en Google Drive',
  en: "Doesn't play? Open the video in Google Drive"
};

const Video: FC<VideoProps> = ({ src }) => {
  const { locale } = useLocale();
  // Drive's embedded player often fails on phones, so also offer its own page
  const driveUrl = src.startsWith('https://drive.google.com/')
    ? src.replace(/\/preview$/u, '/view')
    : undefined;

  return (
    <div className={c('my-4')}>
      <div className={c('aspect-video', 'w-full')}>
        <iframe
          className={c('h-full', 'w-full', 'rounded')}
          src={src}
          title="Video"
          loading="lazy"
          // The player needs `autoplay` to start from a tap on mobile browsers
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      {driveUrl && (
        <p className={c('mt-1', 'text-sm', 'text-right')}>
          <Link href={driveUrl}>{driveLabels[locale]}</Link>
        </p>
      )}
    </div>
  );
};

export default Video;
