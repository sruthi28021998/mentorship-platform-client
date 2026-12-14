'use client';
import { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';

const ICE = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export default function VideoCall({ socket }: { socket: Socket }) {
  const localRef = useRef<HTMLVideoElement>(null);
  const remoteRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const iceQueue = useRef<RTCIceCandidateInit[]>([]);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [status, setStatus] = useState('Waiting for the other person…');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const createPc = () => {
      pcRef.current?.close();
      iceQueue.current = [];
      const pc = new RTCPeerConnection(ICE);
      streamRef.current?.getTracks().forEach((t) => pc.addTrack(t, streamRef.current!));
      pc.onicecandidate = (e) => e.candidate && socket.emit('webrtc-ice', e.candidate);
      pc.ontrack = (e) => {
        if (remoteRef.current) remoteRef.current.srcObject = e.streams[0];
      };
      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') setStatus('Connected');
        else if (pc.connectionState === 'failed') setStatus('Connection failed');
        else if (pc.connectionState === 'connecting') setStatus('Connecting…');
      };
      pcRef.current = pc;
      return pc;
    };

    const flushIce = async (pc: RTCPeerConnection) => {
      for (const c of iceQueue.current) await pc.addIceCandidate(c).catch(() => {});
      iceQueue.current = [];
    };

    // The person already in the room creates the offer
    const onPeerJoined = async () => {
      const pc = createPc();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('webrtc-offer', offer);
    };

    const onOffer = async (offer: RTCSessionDescriptionInit) => {
      const pc = createPc();
      await pc.setRemoteDescription(offer);
      await flushIce(pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc-answer', answer);
    };

    const onAnswer = async (answer: RTCSessionDescriptionInit) => {
      const pc = pcRef.current;
      if (!pc) return;
      try {
        await pc.setRemoteDescription(answer);
        await flushIce(pc);
      } catch {}
    };

    const onIce = async (c: RTCIceCandidateInit) => {
      const pc = pcRef.current;
      if (pc && pc.remoteDescription) await pc.addIceCandidate(c).catch(() => {});
      else iceQueue.current.push(c);
    };

    const onPeerLeft = () => {
      pcRef.current?.close();
      pcRef.current = null;
      if (remoteRef.current) remoteRef.current.srcObject = null;
      setStatus('Waiting for the other person…');
    };

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        streamRef.current = stream;
        if (localRef.current) localRef.current.srcObject = stream;
        socket.on('peer-joined', onPeerJoined);
        socket.on('webrtc-offer', onOffer);
        socket.on('webrtc-answer', onAnswer);
        socket.on('webrtc-ice', onIce);
        socket.on('peer-left', onPeerLeft);
        socket.emit('video-ready');
      })
      .catch(() => setError('Camera/microphone permission denied'));

    return () => {
      cancelled = true;
      socket.off('peer-joined', onPeerJoined);
      socket.off('webrtc-offer', onOffer);
      socket.off('webrtc-answer', onAnswer);
      socket.off('webrtc-ice', onIce);
      socket.off('peer-left', onPeerLeft);
      pcRef.current?.close();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [socket]);

  const toggle = (kind: 'audio' | 'video') => {
    const tracks =
      kind === 'audio' ? streamRef.current?.getAudioTracks() : streamRef.current?.getVideoTracks();
    tracks?.forEach((t) => (t.enabled = !t.enabled));
    if (kind === 'audio') setMicOn((v) => !v);
    else setCamOn((v) => !v);
  };

  return (
    <div className="rounded bg-slate-800 p-2">
      {error ? (
        <p className="p-4 text-sm text-red-400">{error}</p>
      ) : (
        <>
          <div className="relative">
            <video ref={remoteRef} autoPlay playsInline className="aspect-video w-full rounded bg-black" />
            <video
              ref={localRef}
              autoPlay
              playsInline
              muted
              className="absolute bottom-2 right-2 w-1/3 rounded border border-slate-600 bg-black"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-400">{status}</span>
            <div className="flex gap-2">
              <button
                onClick={() => toggle('audio')}
                className={`rounded px-3 py-1 ${micOn ? 'bg-slate-700' : 'bg-red-600'}`}
              >
                {micOn ? 'Mic on' : 'Mic off'}
              </button>
              <button
                onClick={() => toggle('video')}
                className={`rounded px-3 py-1 ${camOn ? 'bg-slate-700' : 'bg-red-600'}`}
              >
                {camOn ? 'Cam on' : 'Cam off'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}