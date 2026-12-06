import React, {useEffect, useId, useRef, useState} from 'react';
import {MusicNotes, Pause} from '@phosphor-icons/react';
import './background-music.css';

const trackUrl = '/assets/salon/evening-prelude.mp3';

export function BackgroundMusic() {
  const player = useRef(null);
  const messageId = useId();
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    function pauseForVideo(event) {
      if (event.target instanceof HTMLVideoElement) player.current?.pause();
    }

    document.addEventListener('play', pauseForVideo, true);
    return () => document.removeEventListener('play', pauseForVideo, true);
  }, []);

  async function toggle() {
    const audio = player.current;
    if (!audio) return;
    setMessage('');

    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (Array.from(document.querySelectorAll('video')).some(video => !video.paused && !video.ended)) {
      setMessage('暂停演奏视频后可播放背景音乐。');
      return;
    }

    audio.volume = .42;
    if (audio.error) audio.load();
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('背景音乐暂时无法播放。');
    }
  }

  return <div className="salon-music">
    <button type="button" className="salon-music-toggle" aria-label="背景音乐" aria-pressed={playing}
      aria-describedby={message ? messageId : undefined} title={playing ? '暂停背景音乐' : '播放背景音乐'} onClick={toggle}>
      {playing ? <Pause size={17} weight="fill" aria-hidden="true"/> : <MusicNotes size={17} weight="duotone" aria-hidden="true"/>}
      <span>音乐</span>
    </button>
    <audio ref={player} src={trackUrl} preload="none" loop hidden
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onError={() => {setPlaying(false); setMessage('背景音乐暂时无法播放。');}}/>
    <span id={messageId} className="salon-music-message" role="status">{message}</span>
  </div>;
}
