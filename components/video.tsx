import c from 'classnames';
import { FC } from 'react';

type VideoProps = {
  src: string;
};

const Video: FC<VideoProps> = ({ src }) => {
  return (
    <div className={c('my-4', 'aspect-video', 'w-full')}>
      <iframe
        className={c('h-full', 'w-full', 'rounded')}
        src={src}
        title="Video"
        loading="lazy"
        allow="encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
};

export default Video;
