import { useEffect, useRef, useState } from 'react';
import { Camera, Camera as CameraIcon, RefreshCw, Timer, Download, Trash2, Images, Aperture, FlipHorizontal, AlertCircle } from 'lucide-react';

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [facing, setFacing] = useState('user');
  const [seconds, setSeconds] = useState(3);
  const [countdown, setCountdown] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function startCamera(nextFacing = facing) {
    setError('');
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: nextFacing }, width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch (e) {
      setCameraOn(false);
      setError('Kamera tidak dapat dibuka. Izinkan akses kamera dan pastikan aplikasi dibuka melalui HTTPS atau localhost.');
    }
  }

  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  useEffect(() => () => {
    stopCamera();
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  async function switchCamera() {
    const next = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    if (cameraOn) await startCamera(next);
  }

  function takePhoto() {
    if (!videoRef.current || !videoRef.current.videoWidth || busy) return;
    setBusy(true);
    let count = seconds;
    setCountdown(count);
    timerRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(timerRef.current);
        setCountdown(null);
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (facing === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg', 0.94);
        setPhotos(prev => [{ id: crypto.randomUUID(), data, time: new Date() }, ...prev]);
        setBusy(false);
      }
    }, 1000);
  }

  function downloadPhoto(photo, index) {
    const a = document.createElement('a');
    a.href = photo.data;
    a.download = `photobooth-${index + 1}.jpg`;
    a.click();
  }

  function deletePhoto(id) {
    setPhotos(prev => prev.filter(p => p.id !== id));
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark"><Aperture size={22} /></div>
        <div><div className="brand">PHOTOBOOTH <span>STUDIO</span></div><div className="tagline">CAPTURE YOUR MOMENT</div></div>
        <div className="free-pill">FREE STUDIO</div>
      </header>

      <section className="intro">
        <p className="eyebrow">YOUR PERSONAL PHOTOBOOTH</p>
        <h1>Make a moment.<br /><span>Keep it forever.</span></h1>
        <p className="subtext">Ambil foto langsung dari kamera, simpan, dan unduh hasilnya.</p>
      </section>

      <section className="workspace">
        <div className="camera-panel">
          <div className="panel-heading"><div><span className="live-dot" /> LIVE PREVIEW</div><span className="panel-note">{cameraOn ? 'CAMERA READY' : 'CAMERA OFF'}</span></div>
          <div className="viewfinder">
            <video ref={videoRef} className={facing === 'user' ? 'mirror' : ''} playsInline muted />
            {!cameraOn && <div className="camera-placeholder"><div className="placeholder-icon"><CameraIcon size={34} /></div><strong>Kamera belum aktif</strong><span>Aktifkan kamera untuk mulai photobooth</span></div>}
            {countdown !== null && <div className="countdown">{countdown}</div>}
            <div className="frame-corner tl" /><div className="frame-corner tr" /><div className="frame-corner bl" /><div className="frame-corner br" />
          </div>
          {error && <div className="error"><AlertCircle size={16}/>{error}</div>}
          <div className="controls">
            <button className="secondary-btn" onClick={() => cameraOn ? stopCamera() : startCamera()}><Camera size={17}/>{cameraOn ? 'Matikan kamera' : 'Aktifkan kamera'}</button>
            <button className="icon-btn" onClick={switchCamera} title="Ganti kamera" disabled={!cameraOn}><FlipHorizontal size={18}/></button>
            <button className="icon-btn" onClick={() => startCamera()} title="Refresh kamera"><RefreshCw size={18}/></button>
          </div>
          <div className="shoot-row">
            <label className="timer-select"><Timer size={17}/><span>Countdown</span><select value={seconds} onChange={e => setSeconds(Number(e.target.value))}><option value="3">3 detik</option><option value="5">5 detik</option><option value="10">10 detik</option></select></label>
            <button className="shutter" onClick={takePhoto} disabled={!cameraOn || busy}><span className="shutter-inner" />{busy ? 'BERSIAP...' : 'AMBIL FOTO'}</button>
          </div>
        </div>

        <aside className="gallery-panel">
          <div className="gallery-heading"><div><Images size={19}/><strong>Galeri Foto</strong></div><span>{photos.length} FOTO</span></div>
          {photos.length === 0 ? <div className="empty-gallery"><div className="empty-icon"><Images size={27}/></div><strong>Belum ada foto</strong><span>Hasil fotomu akan muncul di sini.</span></div> :
            <div className="photo-grid">{photos.map((photo, i) => <div className="photo-card" key={photo.id}><img src={photo.data} alt={`Hasil foto ${i + 1}`}/><div className="photo-actions"><button onClick={() => downloadPhoto(photo, i)} aria-label="Download foto"><Download size={16}/></button><button onClick={() => deletePhoto(photo.id)} aria-label="Hapus foto"><Trash2 size={16}/></button></div></div>)}</div>}
          {photos.length > 0 && <button className="download-all" onClick={() => photos.forEach((p, i) => downloadPhoto(p, i))}><Download size={17}/> DOWNLOAD SEMUA FOTO</button>}
        </aside>
      </section>
      <footer>PHOTOBOOTH STUDIO <span>•</span> GRATIS & BERBASIS BROWSER</footer>
      <canvas ref={canvasRef} hidden />
    </main>
  );
}