import { Button } from "@components/UI/Button.tsx";
import { playRtttl, type RtttlPlaybackController } from "@core/utils/rtttl.ts";
import { useEffect, useRef, useState } from "react";

export const RingtonePreview = ({ value }: { value: string }) => {
  const playback = useRef<RtttlPlaybackController | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => () => playback.current?.stop(), []);
  const play = async () => {
    setError("");
    try {
      playback.current?.stop();
      const next = await playRtttl(value);
      playback.current = next;
      setPlaying(true);
      await next.done;
      if (playback.current === next) setPlaying(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
      setPlaying(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button disabled={!value || playing} onClick={() => void play()}>
        Preview ringtone
      </Button>
      <Button
        disabled={!playing}
        variant="secondary"
        onClick={() => {
          playback.current?.stop();
          setPlaying(false);
        }}
      >
        Stop preview
      </Button>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
