import React, { useEffect, useRef, useState } from 'react';
import {
  TARGET_TRAINING_SECONDS,
  VOICE_TRAINING_PROMPTS,
  VoiceSampleRecord,
  deleteVoiceSample,
  encodeWav,
  estimatePitchHz,
  getSampleBlob,
  listVoiceSamples,
  saveVoiceSample
} from '../services/voiceTrainingDb';
import { loadCustomVoiceProfile, saveCustomVoiceProfile, ttsManager } from '../services/ttsService';
import { VoiceProfile } from '../types/book';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Mic,
  Play,
  RefreshCw,
  Square,
  Trash2,
  Upload,
  Volume2
} from 'lucide-react';

interface VoiceStudioViewProps {
  onBack: () => void;
}

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const VoiceStudioView: React.FC<VoiceStudioViewProps> = ({ onBack }) => {
  const [samples, setSamples] = useState<VoiceSampleRecord[]>([]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveHz, setLiveHz] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedProfile, setSavedProfile] = useState<VoiceProfile | null>(() => loadCustomVoiceProfile());
  const [statusMessage, setStatusMessage] = useState('');

  // Microphone device enumeration
  const [micDevices, setMicDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const backupChunksRef = useRef<Blob[]>([]);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const pcmChunksRef = useRef<Float32Array[]>([]);
  const recordedSampleRateRef = useRef<number>(44100);
  const pitchSamplesRef = useRef<number[]>([]);
  const startTimeRef = useRef<number>(0);

  const loadMicList = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const inputs = devices.filter((d) => d.kind === 'audioinput');
      setMicDevices(inputs);
      if (inputs.length > 0 && !selectedMicId) {
        setSelectedMicId(inputs[0].deviceId);
      }
    } catch {
      // Ignore enumeration errors before permission
    }
  };

  const refreshSamples = async () => {
    try {
      const list = await listVoiceSamples();
      setSamples(list);
      if (list.length > 0) {
        const latestBlob = getSampleBlob(list[0]);
        if (latestBlob) {
          setLastPreviewUrl((old) => {
            if (old) URL.revokeObjectURL(old);
            return URL.createObjectURL(latestBlob);
          });
        }
      }
    } catch {
      // Ignore IDB errors
    }
  };

  useEffect(() => {
    refreshSamples();
    loadMicList();
    return () => {
      cleanupRecordingAudio();
      stopPlayback();
    };
  }, []);

  const cleanupRecordingAudio = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const stopPlayback = () => {
    if (playbackSourceRef.current) {
      try {
        playbackSourceRef.current.stop();
      } catch {
        // Ignore
      }
      playbackSourceRef.current = null;
    }
    setPlayingId(null);
  };

  const totalTrainedSec = samples.reduce((sum, s) => sum + s.durationSec, 0);
  const progressPct = Math.min(100, Math.round((totalTrainedSec / TARGET_TRAINING_SECONDS) * 100));
  const currentPrompt = VOICE_TRAINING_PROMPTS[promptIndex];

  const startRecording = async () => {
    setErrorMsg('');
    setStatusMessage('');
    stopPlayback();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg(
        'Bu ortamda mikrofon API’si kullanılamıyor. İsterseniz aşağıdaki "Ses Dosyası Yükle" butonuyla kendi ses kaydınızı ekleyebilirsiniz.'
      );
      return;
    }

    try {
      const audioConstraint: MediaTrackConstraints | boolean = selectedMicId
        ? {
            deviceId: { ideal: selectedMicId },
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: true
          }
        : {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: true
          };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraint });
      streamRef.current = stream;
      loadMicList();

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      audioCtxRef.current = ctx;
      recordedSampleRateRef.current = ctx.sampleRate;

      const source = ctx.createMediaStreamSource(stream);
      sourceNodeRef.current = source;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;

      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      // Tiny non-zero gain prevents Chromium from optimizing away the audio graph
      const keepAliveGain = ctx.createGain();
      keepAliveGain.gain.value = 0.0001;

      source.connect(analyser);
      source.connect(processor);
      processor.connect(keepAliveGain);
      keepAliveGain.connect(ctx.destination);

      pcmChunksRef.current = [];
      backupChunksRef.current = [];
      pitchSamplesRef.current = [];

      processor.onaudioprocess = (ev) => {
        const input = ev.inputBuffer.getChannelData(0);
        pcmChunksRef.current.push(new Float32Array(input));
      };

      // Dual-path backup MediaRecorder in case ScriptProcessor returns empty frames on specific hardware
      try {
        const mr = new MediaRecorder(stream);
        mediaRecorderRef.current = mr;
        mr.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) backupChunksRef.current.push(ev.data);
        };
        mr.start(250);
      } catch {
        mediaRecorderRef.current = null;
      }

      const floatBuf = new Float32Array(analyser.fftSize);
      const byteBuf = new Uint8Array(analyser.frequencyBinCount);

      const drawWave = () => {
        analyser.getByteTimeDomainData(byteBuf);
        analyser.getFloatTimeDomainData(floatBuf);

        let peak = 0;
        for (let i = 0; i < floatBuf.length; i++) {
          const abs = Math.abs(floatBuf[i]);
          if (abs > peak) peak = abs;
        }
        setMicLevel(Math.min(100, Math.round(peak * 240)));

        const hz = estimatePitchHz(floatBuf, ctx.sampleRate);
        if (hz > 65 && hz < 350) {
          pitchSamplesRef.current.push(hz);
          setLiveHz(hz);
        }

        if (canvasRef.current) {
          const canvas = canvasRef.current;
          const c2d = canvas.getContext('2d');
          if (c2d) {
            c2d.fillStyle = '#020617';
            c2d.fillRect(0, 0, canvas.width, canvas.height);
            c2d.lineWidth = 2;
            c2d.strokeStyle = '#f59e0b';
            c2d.beginPath();

            const sliceWidth = canvas.width / byteBuf.length;
            let x = 0;
            for (let i = 0; i < byteBuf.length; i++) {
              const v = byteBuf[i] / 128.0;
              const y = (v * canvas.height) / 2;
              if (i === 0) c2d.moveTo(x, y);
              else c2d.lineTo(x, y);
              x += sliceWidth;
            }
            c2d.lineTo(canvas.width, canvas.height / 2);
            c2d.stroke();
          }
        }

        rafRef.current = requestAnimationFrame(drawWave);
      };

      startTimeRef.current = Date.now();
      setElapsedSec(0);
      setIsRecording(true);
      drawWave();

      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 400);
    } catch (err) {
      cleanupRecordingAudio();
      setIsRecording(false);
      const msg = err instanceof Error ? err.message : 'İzin verilmedi';
      setErrorMsg(
        `Mikrofon başlatılamadı (${msg}). Windows Ayarları > Gizlilik ve Güvenlik > Mikrofon bölümünden masaüstü uygulamalarına izin verin veya "Ses Dosyası Yükle" ile hazır kaydınızı ekleyin.`
      );
    }
  };

  const stopRecording = async () => {
    const chunks = pcmChunksRef.current;
    const sampleRate = recordedSampleRateRef.current;
    const dur = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        await new Promise<void>((resolve) => {
          const mr = mediaRecorderRef.current!;
          mr.onstop = () => resolve();
          mr.stop();
          window.setTimeout(resolve, 400);
        });
      } catch {
        // Ignore
      }
      mediaRecorderRef.current = null;
    }

    cleanupRecordingAudio();
    setIsRecording(false);
    setElapsedSec(0);
    setMicLevel(0);

    const totalSamples = chunks.reduce((sum, c) => sum + c.length, 0);
    const avgHz =
      pitchSamplesRef.current.length > 0
        ? Math.round(
            pitchSamplesRef.current.reduce((a, b) => a + b, 0) / pitchSamplesRef.current.length
          )
        : 150;

    if (totalSamples > 1000) {
      const merged = new Float32Array(totalSamples);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }

      const wavBuffer = encodeWav(merged, sampleRate);
      await saveVoiceSample({
        id: `vs-${Date.now()}`,
        promptId: currentPrompt.id,
        promptLabel: currentPrompt.title,
        category: currentPrompt.category,
        durationSec: dur,
        estimatedPitchHz: avgHz,
        createdAt: new Date().toISOString(),
        wavBuffer,
        mimeType: 'audio/wav'
      });
      await refreshSamples();
      setStatusMessage(
        `✅ ${dur} saniyelik WAV ses kaydınız kaydedildi (${avgHz} Hz). Aşağıdan hemen dinleyebilirsiniz!`
      );
      return;
    }

    if (backupChunksRef.current.length > 0) {
      const backupBlob = new Blob(backupChunksRef.current, { type: 'audio/webm' });
      await saveVoiceSample({
        id: `vs-${Date.now()}`,
        promptId: currentPrompt.id,
        promptLabel: currentPrompt.title,
        category: currentPrompt.category,
        durationSec: dur,
        estimatedPitchHz: avgHz,
        createdAt: new Date().toISOString(),
        audioBlob: backupBlob,
        mimeType: backupBlob.type
      });
      await refreshSamples();
      setStatusMessage(
        `✅ ${dur} saniyelik ses kaydınız yedek kayıt motoruyla kaydedildi (${avgHz} Hz).`
      );
      return;
    }

    setErrorMsg(
      'Mikrofondan ses verisi alınamadı. Yukarıdan farklı bir mikrofon seçin veya "Ses Dosyası Yükle"yi kullanın.'
    );
  };

  const handleUploadAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setStatusMessage('');

    try {
      const ab = await file.arrayBuffer();
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const mono = decoded.getChannelData(0);
      const dur = Math.max(1, Math.round(decoded.duration));
      const measuredHz = estimatePitchHz(mono.slice(0, Math.min(mono.length, 4096)), decoded.sampleRate) || 150;
      const wavBuffer = encodeWav(mono, decoded.sampleRate);
      await ctx.close();

      await saveVoiceSample({
        id: `vs-${Date.now()}`,
        promptId: currentPrompt.id,
        promptLabel: `Yüklenen Dosya: ${file.name}`,
        category: currentPrompt.category,
        durationSec: dur,
        estimatedPitchHz: measuredHz,
        createdAt: new Date().toISOString(),
        wavBuffer,
        mimeType: 'audio/wav'
      });
      await refreshSamples();
      setStatusMessage(`✅ "${file.name}" (${dur} sn, ${measuredHz} Hz) eğitim setinize eklendi.`);
    } catch {
      // Store raw blob directly if decodeAudioData cannot decode specific container
      await saveVoiceSample({
        id: `vs-${Date.now()}`,
        promptId: currentPrompt.id,
        promptLabel: `Yüklenen Dosya: ${file.name}`,
        category: currentPrompt.category,
        durationSec: 15,
        estimatedPitchHz: 150,
        createdAt: new Date().toISOString(),
        audioBlob: file,
        mimeType: file.type || 'audio/mpeg'
      });
      await refreshSamples();
      setStatusMessage(`✅ "${file.name}" ses dosyası eğitim setine eklendi.`);
    } finally {
      e.target.value = '';
    }
  };

  const handlePlaySample = async (s: VoiceSampleRecord) => {
    setErrorMsg('');
    if (playingId === s.id) {
      stopPlayback();
      return;
    }
    stopPlayback();

    const blob = getSampleBlob(s);
    if (!blob) {
      setErrorMsg('Bu kayda ait ses verisi bulunamadı.');
      return;
    }

    try {
      const ab = await blob.arrayBuffer();
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
        playbackCtxRef.current = new Ctx();
      }
      const ctx = playbackCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      playbackSourceRef.current = src;
      setPlayingId(s.id);
      src.onended = () => {
        if (playbackSourceRef.current === src) {
          playbackSourceRef.current = null;
          setPlayingId(null);
        }
      };
      src.start(0);
    } catch {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      setPlayingId(s.id);
      audio.onended = () => {
        URL.revokeObjectURL(url);
        setPlayingId(null);
      };
      audio.play().catch((err) => {
        setPlayingId(null);
        setErrorMsg(`Kayıt oynatılamadı: ${err instanceof Error ? err.message : 'Ses hatası'}`);
      });
    }
  };

  const handleDeleteSample = async (id: string) => {
    if (playingId === id) stopPlayback();
    await deleteVoiceSample(id);
    await refreshSamples();
  };

  const handleTrainCustomVoice = () => {
    if (samples.length === 0) {
      setErrorMsg('Eğitim için önce en az 1 ses kaydı ekleyin veya ses dosyası yükleyin.');
      return;
    }
    const avgHz = Math.round(
      samples.reduce((sum, s) => sum + s.estimatedPitchHz, 0) / samples.length
    );
    const gender: VoiceProfile['gender'] = avgHz < 150 ? 'male' : 'female';
    const deltaHz = Math.max(-14, Math.min(14, Math.round((avgHz - (gender === 'male' ? 125 : 195)) / 5)));
    const pitchHz = `${deltaHz >= 0 ? '+' : ''}${deltaHz}Hz`;
    const normalizedPitch = Number(Math.max(0.85, Math.min(1.18, avgHz / 155)).toFixed(2));

    const profile: VoiceProfile = {
      id: 'v-custom-user',
      name: `16. Benim Sesim (${avgHz} Hz • ${formatClock(totalTrainedSec)} Eğitim)`,
      category: 'Kişisel',
      description: 'Kendi ses örneklerinizle kalibre edilmiş doğal kişisel ses profili',
      gender,
      tone: avgHz < 135 ? 'kalin' : avgHz > 185 ? 'ince' : 'orta',
      pitch: normalizedPitch,
      rate: 0.98,
      neuralVoiceTr: gender === 'male' ? 'tr-TR-AhmetNeural' : 'tr-TR-EmelNeural',
      pitchHz,
      ratePercent: '0%',
      lowGainDb: avgHz < 150 ? 2.5 : 0,
      midGainDb: 1.5,
      highGainDb: avgHz > 175 ? 2 : 0,
      volume: 1.0,
      androidVoiceIndex: gender === 'male' ? 1 : 3,
      isCustom: true,
      trainedSeconds: totalTrainedSec,
      measuredPitchHz: avgHz,
      measuredWpm: 135
    };

    saveCustomVoiceProfile(profile);
    setSavedProfile(profile);
    setStatusMessage(
      `🎉 Kişisel ses profiliniz (${avgHz} Hz, ${pitchHz} doğal tonlama) eğitildi ve okuyucudaki ses listesine eklendi!`
    );
  };

  const handleExportDataset = () => {
    const manifest = {
      app: 'Kitabım Burada',
      exportedAt: new Date().toISOString(),
      totalTrainedSeconds: totalTrainedSec,
      targetSeconds: TARGET_TRAINING_SECONDS,
      customVoiceProfile: savedProfile,
      samples: samples.map((s) => ({
        id: s.id,
        category: s.category,
        promptLabel: s.promptLabel,
        durationSec: s.durationSec,
        estimatedPitchHz: s.estimatedPitchHz,
        createdAt: s.createdAt
      }))
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kitabim-burada-ses-sentezi-veri-seti.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-6 space-y-6">
      <div
        className="rounded-3xl border border-[#1DB954]/40 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(29,185,84,0.28), #121212 75%)'
        }}
      >
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3 py-0.5 text-[11px] font-extrabold text-black">
            🎧 Kitabım Burada • Ses Stüdyosu
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2 pt-1">
            🎙️ 20 Dakikalık Ses Sentezi Eğitim Stüdyosu
          </h2>
          <p className="text-xs sm:text-sm text-[#b3b3b3]">
            Mikrofonla metin okuyarak kaydedin veya ses dosyanızı yükleyin; anında dinleyip kendi sesinizi eğitin.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-bold text-white hover:border-[#1DB954]"
        >
          Kütüphane Akışına Dön
        </button>
      </div>

      {/* 20-Minute Progress Card */}
      <div className="rounded-2xl border border-[#282828] bg-[#121212] text-white p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs text-[#b3b3b3]">Toplam Ses Örneği Süresi (Hedef: 20:00)</div>
            <div className="text-2xl font-extrabold tabular-nums text-white">
              {formatClock(totalTrainedSec)}{' '}
              <span className="text-sm font-normal text-[#b3b3b3]">/ 20:00 ({progressPct}%)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleTrainCustomVoice}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs font-extrabold text-black shadow hover:bg-[#1ed760] transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              Sesimi Eğit & Aktif Et
            </button>
            <button
              type="button"
              onClick={handleExportDataset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#3e3e3e] bg-[#181818] px-4 py-2 text-xs font-semibold text-white hover:border-[#1DB954]"
            >
              <Download className="h-4 w-4" />
              Veri Setini İndir
            </button>
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-[#282828]">
          <div
            className="h-full bg-[#1DB954] transition-all duration-500"
            style={{
              width: `${progressPct}%`,
              background: 'linear-gradient(90deg, var(--kb-accent), var(--kb-accent-2))'
            }}
          />
        </div>

        {savedProfile && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            Aktif Kişisel Sesiniz: <strong>{savedProfile.name}</strong> ({savedProfile.pitchHz || '0Hz'})
          </div>
        )}
      </div>

      {/* Bundled Japanese Voice Synthesis Pack */}
      <div className="rounded-2xl border border-rose-500/35 bg-[#121212] text-white p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 border border-rose-400/40 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
              🇯🇵 Yüklü Ses Sentez Paketi • 16. Konuşmacı
            </span>
            <h3 className="text-base font-extrabold text-white mt-1.5">
              Japon Sesi Sentezi (japon sesi.zip)
            </h3>
            <p className="text-xs text-[#b3b3b3]">
              Kitap okuma ekranında ve Japonca Reels tanıtımlarında doğrudan seçilebilir doğal Japonca ses sentezi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => ttsManager.playSampleAudio('./voices/japon-sesi.mp3')}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500 transition"
          >
            <Volume2 className="h-4 w-4" />
            Japon Sesini Test Et
          </button>
        </div>
        <audio controls src="./voices/japon-sesi.mp3" className="w-full h-10" />
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-4 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}
      {statusMessage && (
        <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 text-xs text-emerald-200">
          {statusMessage}
        </div>
      )}

      {/* Microphone selector & Audio upload bar */}
      <div className="kb-surface border p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="kb-muted">Mikrofon Cihazı:</span>
          <select
            value={selectedMicId}
            onChange={(e) => setSelectedMicId(e.target.value)}
            className="max-w-xs rounded-xl border px-3 py-1.5 outline-none"
            style={{
              backgroundColor: 'var(--kb-surface-2)',
              borderColor: 'var(--kb-border)',
              color: 'var(--kb-text)'
            }}
          >
            {micDevices.length === 0 ? (
              <option value="">Varsayılan Sistem Mikrofonu</option>
            ) : (
              micDevices.map((d, idx) => (
                <option key={d.deviceId || idx} value={d.deviceId}>
                  {d.label || `Mikrofon ${idx + 1}`}
                </option>
              ))
            )}
          </select>
          <button
            type="button"
            onClick={loadMicList}
            className="kb-surface-2 inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 hover:opacity-90"
            style={{ color: 'var(--kb-text)' }}
            title="Mikrofon listesini yenile"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Yenile
          </button>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleUploadAudioFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3.5 py-1.5 font-semibold text-sky-400 hover:bg-sky-500/20"
          >
            <Upload className="h-3.5 w-3.5" />
            Ses Dosyası Yükle (.wav/.mp3)
          </button>
        </div>
      </div>

      {/* Reading Prompt Card + Live PCM WAV Recorder */}
      <div className="kb-surface border p-6 space-y-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-bold"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--kb-accent) 18%, transparent)',
              color: 'var(--kb-accent)'
            }}
          >
            Kart {promptIndex + 1}/{VOICE_TRAINING_PROMPTS.length} • {currentPrompt.category}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPromptIndex((i) => (i - 1 + VOICE_TRAINING_PROMPTS.length) % VOICE_TRAINING_PROMPTS.length)
              }
              className="kb-surface-2 rounded-lg border p-1.5 hover:opacity-90"
              style={{ color: 'var(--kb-text)' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPromptIndex((i) => (i + 1) % VOICE_TRAINING_PROMPTS.length)}
              className="kb-surface-2 rounded-lg border p-1.5 hover:opacity-90"
              style={{ color: 'var(--kb-text)' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--kb-text)' }}>{currentPrompt.title}</h3>
          <div
            className="rounded-2xl border p-5 text-lg sm:text-xl font-serif leading-relaxed"
            style={{
              backgroundColor: 'var(--kb-surface-2)',
              borderColor: 'var(--kb-border)',
              color: 'var(--kb-text)'
            }}
          >
            {currentPrompt.text}
          </div>
          <p className="text-xs kb-muted mt-2">💡 İpucu: {currentPrompt.tip}</p>
        </div>

        <div className="space-y-3">
          <canvas
            ref={canvasRef}
            width={720}
            height={90}
            className="w-full h-20 rounded-2xl border"
            style={{
              backgroundColor: 'var(--kb-bg)',
              borderColor: 'var(--kb-border)'
            }}
          />

          <div className="flex items-center gap-2 text-xs kb-muted">
            <span>Mikrofon Seviyesi:</span>
            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--kb-surface-2)' }}>
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${micLevel}%`,
                  background: 'linear-gradient(90deg, var(--kb-accent), var(--kb-accent-2))'
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--kb-text)' }}>
              <span className="kb-surface-2 rounded-lg px-3 py-1.5 font-mono">
                Kayıt Süresi: {formatClock(elapsedSec)}
              </span>
              <span className="kb-surface-2 rounded-lg px-3 py-1.5 font-mono">
                Canlı Frekans: {liveHz > 0 ? `${liveHz} Hz` : '-- Hz'}
              </span>
            </div>

            {!isRecording ? (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-6 py-3 text-sm font-bold text-white hover:bg-rose-500 shadow-lg shadow-rose-900/30 transition"
              >
                <Mic className="h-4 w-4" />
                Mikrofonla Kayda Başla
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400 animate-pulse"
              >
                <Square className="h-4 w-4" />
                Kaydı Durdur & Kaydet
              </button>
            )}
          </div>
        </div>

        {lastPreviewUrl && (
          <div className="kb-surface-2 p-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold" style={{ color: 'var(--kb-accent)' }}>🎧 Son Kaydınızı Hemen Dinleyin:</span>
            <audio controls src={lastPreviewUrl} className="h-9 max-w-full flex-1" />
          </div>
        )}
      </div>

      {/* Recorded Samples List */}
      <div className="kb-surface border p-5">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2" style={{ color: 'var(--kb-text)' }}>
          <Volume2 className="h-4 w-4" style={{ color: 'var(--kb-accent)' }} />
          Kaydedilen Ses Örnekleri ({samples.length})
        </h3>
        {samples.length === 0 ? (
          <p className="text-xs kb-muted">
            Henüz kayıt yok. Yukarıdaki "Mikrofonla Kayda Başla" butonuna basıp metni okuyun veya dosya yükleyin.
          </p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {samples.map((s) => (
              <div
                key={s.id}
                className="kb-surface-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
              >
                <div>
                  <div className="font-semibold" style={{ color: 'var(--kb-text)' }}>{s.promptLabel}</div>
                  <div className="kb-muted">
                    {s.category} • {s.durationSec} sn • {s.estimatedPitchHz} Hz
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlaySample(s)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold ${
                      playingId === s.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                    }`}
                  >
                    {playingId === s.id ? (
                      <>
                        <Square className="h-3.5 w-3.5" /> Durdur
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" /> Dinle
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSample(s.id)}
                    className="rounded-lg bg-slate-800 p-1.5 text-rose-400 hover:bg-rose-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
