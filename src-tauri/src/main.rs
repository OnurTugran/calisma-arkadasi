// The shell: a transparent always-on-top window, plus one command that tells the page what is in front
// and how long the keyboard and mouse have been idle. Everything else lives in the page (src/).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[cfg(target_os = "linux")]
mod linux;
mod ledges;

#[derive(serde::Serialize, Default)]
#[serde(rename_all = "camelCase")]
struct Sample {
    exe: String,
    title: String,
    idle_ms: u32,
    rect: [i32; 4], // open_windows / open_tabs: the window's frame [left, top, right, bottom], for "the one on the left"
}

#[cfg(windows)]
#[tauri::command]
fn sample() -> Sample {
    use windows_sys::Win32::System::SystemInformation::GetTickCount;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetLastInputInfo, LASTINPUTINFO};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowTextW, GetWindowThreadProcessId};
    unsafe {
        let hwnd = GetForegroundWindow();
        let mut buf = [0u16; 1024];
        let n = GetWindowTextW(hwnd, buf.as_mut_ptr(), buf.len() as i32).max(0) as usize;
        let title = String::from_utf16_lossy(&buf[..n]);
        let mut pid = 0u32;
        GetWindowThreadProcessId(hwnd, &mut pid);
        let exe = exe_of(pid);
        let mut li = LASTINPUTINFO { cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
        let idle_ms = if GetLastInputInfo(&mut li) != 0 { GetTickCount().wrapping_sub(li.dwTime) } else { 0 };
        Sample { exe, title, idle_ms, ..Default::default() }
    }
}

#[cfg(target_os = "linux")]
#[tauri::command]
fn sample() -> Sample {
    let (exe, title) = linux::active();
    Sample { exe, title, idle_ms: linux::idle_ms(), ..Default::default() }
}

#[cfg(not(any(windows, target_os = "linux")))]
#[tauri::command]
fn sample() -> Sample {
    Sample::default()
}

/// the full path of a process's program, "" if it cannot be read
#[cfg(windows)]
fn exe_of(pid: u32) -> String {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_QUERY_LIMITED_INFORMATION};
    let mut buf = [0u16; 1024];
    unsafe {
        let h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if h.is_null() { return String::new(); }
        let mut len = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(h, 0, buf.as_mut_ptr(), &mut len) != 0;
        CloseHandle(h);
        if ok { String::from_utf16_lossy(&buf[..len as usize]) } else { String::new() }
    }
}

// ---------- music: what Spotify plays, and how loud it is right now ----------

/// Spotify's sound split into bass (under ~150 Hz: kicks, 808s), mids and highs (over ~3 kHz: hi-hats, cymbals):
/// one-pole filters, the bass one twice for a steeper edge; feed it samples at RATE, take the loudness (RMS) of each since the last take
const RATE: u32 = 48000;
#[derive(Default)]
struct Bands { lo: f32, lo2: f32, hi: f32, sum: [f64; 3], n: usize }
impl Bands {
    fn feed(&mut self, x: f32) {
        let a_lo = 1.0 - (-std::f32::consts::TAU * 150.0 / RATE as f32).exp();
        let a_hi = 1.0 - (-std::f32::consts::TAU * 3000.0 / RATE as f32).exp();
        self.lo += (x - self.lo) * a_lo;
        self.lo2 += (self.lo - self.lo2) * a_lo;
        self.hi += (x - self.hi) * a_hi;
        let (b, h) = (self.lo2, x - self.hi);
        let m = x - b - h;
        self.sum[0] += (b * b) as f64; self.sum[1] += (m * m) as f64; self.sum[2] += (h * h) as f64;
        self.n += 1;
    }
    /// [bass, mids, highs]; zeros when nothing came
    fn take(&mut self) -> [f32; 3] {
        let (s, n) = (std::mem::take(&mut self.sum), std::mem::take(&mut self.n));
        if n == 0 { [0.0; 3] } else { s.map(|v| (v / n as f64).sqrt() as f32) }
    }
}

#[derive(serde::Serialize, Clone, Default)]
struct Song {
    title: String,
    artist: String,
    playing: bool,
}

/// Spotify's media session, from the list Windows keeps for the media keys (no Spotify login needed)
#[cfg(windows)]
fn spotify_song() -> windows::core::Result<Song> {
    use windows::Media::Control::{GlobalSystemMediaTransportControlsSessionManager as Manager, GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status};
    let sessions = Manager::RequestAsync()?.join()?.GetSessions()?;
    for i in 0..sessions.Size()? {
        let s = sessions.GetAt(i)?;
        if !s.SourceAppUserModelId()?.to_string().to_lowercase().contains("spotify") { continue; }
        let playing = s.GetPlaybackInfo()?.PlaybackStatus()? == Status::Playing;
        let p = s.TryGetMediaPropertiesAsync()?.join()?;
        return Ok(Song { title: p.Title()?.to_string(), artist: p.Artist()?.to_string(), playing });
    }
    Ok(Song::default())
}

/// the peak meters of Spotify's audio sessions on every active output (speakers, headphones; it plays from one of its processes)
#[cfg(windows)]
fn spotify_meters() -> windows::core::Result<Vec<(u32, windows::Win32::Media::Audio::Endpoints::IAudioMeterInformation)>> {
    use windows::core::Interface;
    use windows::Win32::Media::Audio::*;
    use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_ALL};
    unsafe {
        let en: IMMDeviceEnumerator = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
        let devices = en.EnumAudioEndpoints(eRender, DEVICE_STATE_ACTIVE)?;
        let mut out = Vec::new();
        for d in 0..devices.GetCount()? {
            let Ok(mgr) = devices.Item(d)?.Activate::<IAudioSessionManager2>(CLSCTX_ALL, None) else { continue };
            let list = mgr.GetSessionEnumerator()?;
            for i in 0..list.GetCount()? {
                let c = list.GetSession(i)?;
                let pid = c.cast::<IAudioSessionControl2>()?.GetProcessId().unwrap_or(0);
                if exe_of(pid).to_lowercase().ends_with("spotify.exe") { out.push((pid, c.cast()?)); }
            }
        }
        Ok(out)
    }
}

/// Spotify's own sound, through Windows' per-process loopback (Windows 10 2004 and later), split into
/// bass (under ~150 Hz: kicks, 808s), mids and highs (over ~3 kHz: hi-hats, cymbals).
/// Cheap: a few additions a sample at 48 kHz, only while Spotify plays.
#[cfg(windows)]
mod tap {
    use std::sync::{mpsc, Mutex};
    use windows::core::{implement, Interface, Ref, HRESULT};
    use windows::Win32::Media::Audio::*;
    use windows::Win32::System::Com::{StructuredStorage::PROPVARIANT, BLOB};
    use windows::Win32::System::Variant::VT_BLOB;

    #[implement(IActivateAudioInterfaceCompletionHandler)] // #[implement] objects are agile already, as the loopback needs
    struct Done(Mutex<mpsc::Sender<()>>);
    impl IActivateAudioInterfaceCompletionHandler_Impl for Done_Impl {
        fn ActivateCompleted(&self, _: Ref<IActivateAudioInterfaceAsyncOperation>) -> windows::core::Result<()> {
            let _ = self.0.lock().map(|t| t.send(()));
            Ok(())
        }
    }

    use super::{Bands, RATE};
    pub struct Tap { client: IAudioClient, cap: IAudioCaptureClient, b: Bands }

    pub fn open(pid: u32) -> windows::core::Result<Tap> {
        unsafe {
            let mut params = AUDIOCLIENT_ACTIVATION_PARAMS {
                ActivationType: AUDIOCLIENT_ACTIVATION_TYPE_PROCESS_LOOPBACK,
                Anonymous: AUDIOCLIENT_ACTIVATION_PARAMS_0 { ProcessLoopbackParams: AUDIOCLIENT_PROCESS_LOOPBACK_PARAMS { TargetProcessId: pid, ProcessLoopbackMode: PROCESS_LOOPBACK_MODE_INCLUDE_TARGET_PROCESS_TREE } },
            };
            // never dropped: its drop would free the blob, which points at `params` on this stack
            let mut pv = std::mem::ManuallyDrop::new(PROPVARIANT::default());
            let v = &mut *pv.Anonymous.Anonymous;
            v.vt = VT_BLOB;
            v.Anonymous.blob = BLOB { cbSize: size_of::<AUDIOCLIENT_ACTIVATION_PARAMS>() as u32, pBlobData: &mut params as *mut _ as *mut u8 };
            let (tx, rx) = mpsc::channel();
            let done: IActivateAudioInterfaceCompletionHandler = Done(Mutex::new(tx)).into();
            let op = ActivateAudioInterfaceAsync(VIRTUAL_AUDIO_DEVICE_PROCESS_LOOPBACK, &IAudioClient::IID, Some(&*pv), &done)?;
            let fail = || windows::core::Error::from_hresult(HRESULT(0x80004005u32 as i32));
            rx.recv_timeout(std::time::Duration::from_secs(3)).map_err(|_| fail())?;
            let (mut hr, mut unk) = (HRESULT(0), None);
            op.GetActivateResult(&mut hr, &mut unk)?;
            hr.ok()?;
            let client: IAudioClient = unk.ok_or_else(fail)?.cast()?;
            // the loopback cannot tell its own format: ask for 16-bit stereo, Windows converts
            let fmt = WAVEFORMATEX { wFormatTag: WAVE_FORMAT_PCM as u16, nChannels: 2, nSamplesPerSec: RATE, nAvgBytesPerSec: RATE * 4, nBlockAlign: 4, wBitsPerSample: 16, cbSize: 0 };
            let flags = AUDCLNT_STREAMFLAGS_LOOPBACK | AUDCLNT_STREAMFLAGS_AUTOCONVERTPCM | AUDCLNT_STREAMFLAGS_SRC_DEFAULT_QUALITY;
            client.Initialize(AUDCLNT_SHAREMODE_SHARED, flags, 10_000_000, 0, &fmt, None)?; // a 1 s buffer: read every 33 ms
            let cap: IAudioCaptureClient = client.GetService()?;
            client.Start()?;
            Ok(Tap { client, cap, b: Bands::default() })
        }
    }

    impl Tap {
        /// the loudness (RMS) of the bass, mids and highs since the last call; zeros when Spotify was silent
        pub fn read(&mut self) -> windows::core::Result<[f32; 3]> {
            unsafe {
                while self.cap.GetNextPacketSize()? > 0 {
                    let (mut data, mut frames, mut flags) = (std::ptr::null_mut(), 0u32, 0u32);
                    self.cap.GetBuffer(&mut data, &mut frames, &mut flags, None, None)?;
                    let silent = flags & AUDCLNT_BUFFERFLAGS_SILENT.0 as u32 != 0 || data.is_null();
                    let s: &[i16] = if silent { &[] } else { std::slice::from_raw_parts(data as *const i16, frames as usize * 2) };
                    for f in 0..frames as usize {
                        self.b.feed(if silent { 0.0 } else { (s[2 * f] as f32 + s[2 * f + 1] as f32) / 65536.0 });
                    }
                    self.cap.ReleaseBuffer(frames)?;
                }
            }
            Ok(self.b.take())
        }
    }
    impl Drop for Tap {
        fn drop(&mut self) { unsafe { let _ = self.client.Stop(); } }
    }
}

/// a thread that sends the page "song" every 2 s and "music-level" 30 times a second while it plays
#[cfg(windows)]
fn watch_music(app: tauri::AppHandle) {
    use tauri::Emitter;
    std::thread::spawn(move || {
        unsafe { let _ = windows::Win32::System::Com::CoInitializeEx(None, windows::Win32::System::Com::COINIT_MULTITHREADED); }
        let (mut meters, mut tap, mut n) = (Vec::new(), None::<tap::Tap>, 0u32);
        loop {
            if n % 60 == 0 {
                let song = spotify_song().unwrap_or_default();
                let _ = app.emit("song", &song); // every time, so a page that (re)loads late still hears it
                if song.playing {
                    if tap.is_none() {
                        meters = spotify_meters().unwrap_or_default();
                        tap = meters.first().and_then(|(pid, _)| tap::open(*pid).map_err(|e| eprintln!("loopback: {e}")).ok());
                    }
                } else { tap = None; meters.clear(); }
            }
            // [bass, mids, highs]; without the loopback only the peak, as bass and mids
            let bands = match tap.as_mut().map(|t| t.read()) {
                Some(Ok(b)) => Some(b),
                Some(Err(_)) => { tap = None; None }
                None if !meters.is_empty() => {
                    let peak = meters.iter().filter_map(|(_, m)| unsafe { m.GetPeakValue() }.ok()).fold(0f32, f32::max);
                    Some([peak, peak, 0.0])
                }
                None => None,
            };
            if let Some(b) = bands { let _ = app.emit("music-level", b); }
            n = n.wrapping_add(1);
            std::thread::sleep(std::time::Duration::from_millis(33));
        }
    });
}

/// Linux: the song every 2 s (playerctl); while it plays, Spotify's own stream recorded with parec, its bands sent 30 times a second
#[cfg(target_os = "linux")]
fn watch_music(app: tauri::AppHandle) {
    use std::io::Read;
    use tauri::Emitter;
    std::thread::spawn(move || {
        let mut rec: Option<std::process::Child> = None;
        loop {
            let (playing, title, artist) = linux::spotify_song();
            let _ = app.emit("song", &Song { title, artist, playing });
            if !playing { if let Some(mut c) = rec.take() { let _ = c.kill(); let _ = c.wait(); } }
            if rec.as_mut().is_some_and(|c| c.try_wait().ok().flatten().is_some()) { rec = None; } // it stopped (the stream changed)
            if playing && rec.is_none() {
                if let Some(idx) = linux::spotify_stream() {
                    use std::os::unix::process::CommandExt;
                    let mut cmd = std::process::Command::new("parec");
                    cmd.args([format!("--monitor-stream={idx}"), "--format=s16le".into(), format!("--rate={RATE}"), "--channels=2".into(), "--latency-msec=30".into(), "--raw".into()])
                        .stdout(std::process::Stdio::piped()).stderr(std::process::Stdio::null());
                    // it dies with this app, even when this app is killed (a paused stream writes nothing, so no broken pipe would end it)
                    unsafe { cmd.pre_exec(|| { libc::prctl(libc::PR_SET_PDEATHSIG, libc::SIGTERM); Ok(()) }); }
                    let child = cmd.spawn();
                    if let Ok(mut c) = child.map_err(|e| eprintln!("parec: {e}")) {
                        let (mut out, app) = (c.stdout.take().expect("piped"), app.clone());
                        std::thread::spawn(move || { // 1600 frames: 33 ms at 48 kHz
                            let (mut buf, mut b) = ([0u8; 1600 * 4], Bands::default());
                            while out.read_exact(&mut buf).is_ok() {
                                for f in buf.chunks_exact(4) { b.feed((i16::from_le_bytes([f[0], f[1]]) as f32 + i16::from_le_bytes([f[2], f[3]]) as f32) / 65536.0); }
                                let _ = app.emit("music-level", b.take());
                            }
                        });
                        rec = Some(c);
                    }
                }
            }
            std::thread::sleep(std::time::Duration::from_secs(2));
        }
    });
}

#[cfg(not(any(windows, target_os = "linux")))]
fn watch_music(_app: tauri::AppHandle) {}

/// a window a person would call open: visible, titled, not a tool window or the desktop, not ours, not cloaked
/// (other virtual desktops, suspended apps); minimised ones only if iconic_ok
#[cfg(windows)]
unsafe fn listed(h: windows::Win32::Foundation::HWND, iconic_ok: bool) -> bool {
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows::Win32::UI::WindowsAndMessaging::*;
    unsafe {
        if !IsWindowVisible(h).as_bool() || (!iconic_ok && IsIconic(h).as_bool()) || GetWindowTextLengthW(h) == 0 { return false; }
        if GetWindowLongW(h, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW.0 != 0 { return false; }
        let mut class = [0u16; 16];
        let n = GetClassNameW(h, &mut class) as usize;
        if matches!(String::from_utf16_lossy(&class[..n]).as_str(), "Progman" | "WorkerW") { return false; }
        let mut pid = 0u32;
        GetWindowThreadProcessId(h, Some(&mut pid));
        if pid == std::process::id() { return false; }
        let mut cloaked = 0u32;
        let _ = DwmGetWindowAttribute(h, DWMWA_CLOAKED, &mut cloaked as *mut _ as _, 4);
        cloaked == 0
    }
}

/// The lines inside the windows he can stand on (ledges.rs), on the screen part wa [x, y, w, h], for the windows
/// rects (as surfaces gave them): [x0, x1, y, z], z the index in rects
#[tauri::command]
async fn ledges(app: tauri::AppHandle, wa: [i32; 4], rects: Vec<[i32; 4]>) -> Vec<[i32; 4]> {
    use tauri::Manager;
    let me = app.get_webview_window("main").and_then(|w| Some((w.outer_position().ok()?, w.outer_size().ok()?)))
        .map_or([0; 4], |(p, s)| [p.x, p.y, p.x + s.width as i32, p.y + s.height as i32]);
    ledges::grab(wa[0], wa[1], wa[2], wa[3]).map(|shot| ledges::find(&shot, &rects, me)).unwrap_or_default()
}

/// The frames of the visible windows, top of the z-order first: [left, top, right, bottom] in physical pixels.
/// Clawd stands on their top and bottom edges (where no window above covers them).
#[tauri::command]
fn surfaces() -> Vec<[i32; 4]> {
    #[cfg(windows)]
    unsafe {
        use windows::core::BOOL;
        use windows::Win32::Foundation::{HWND, LPARAM, RECT};
        use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_EXTENDED_FRAME_BOUNDS};
        use windows::Win32::UI::WindowsAndMessaging::EnumWindows;
        unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
            let out = unsafe { &mut *(l.0 as *mut Vec<[i32; 4]>) };
            let mut r = RECT::default();
            if unsafe { listed(h, false) && DwmGetWindowAttribute(h, DWMWA_EXTENDED_FRAME_BOUNDS, &mut r as *mut _ as _, size_of::<RECT>() as u32).is_ok() } {
                out.push([r.left, r.top, r.right, r.bottom]);
            }
            true.into()
        }
        let mut out: Vec<[i32; 4]> = Vec::new();
        let _ = EnumWindows(Some(each), LPARAM(&mut out as *mut _ as isize));
        out
    }
    #[cfg(target_os = "linux")]
    return linux::surfaces();
    #[cfg(not(any(windows, target_os = "linux")))]
    Vec::new()
}

/// The open windows, minimised ones too, as { exe, title } (a browser shows its front tab's title): the page lets the
/// person mark one as study. Same title twice is listed once.
#[tauri::command]
fn open_windows() -> Vec<Sample> {
    #[cfg(windows)]
    unsafe {
        use windows::core::BOOL;
        use windows::Win32::Foundation::{HWND, LPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowTextW, GetWindowThreadProcessId};
        unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
            let out = unsafe { &mut *(l.0 as *mut Vec<Sample>) };
            if unsafe { listed(h, true) } {
                let mut buf = [0u16; 512];
                let n = unsafe { GetWindowTextW(h, &mut buf) }.max(0) as usize;
                let title = String::from_utf16_lossy(&buf[..n]);
                let mut pid = 0u32;
                unsafe { GetWindowThreadProcessId(h, Some(&mut pid)) };
                if !out.iter().any(|w| w.title == title) { out.push(Sample { exe: exe_of(pid), title, idle_ms: 0, rect: frame(h).unwrap_or_default() }); }
            }
            true.into()
        }
        let mut out: Vec<Sample> = Vec::new();
        let _ = EnumWindows(Some(each), LPARAM(&mut out as *mut _ as isize));
        out
    }
    #[cfg(target_os = "linux")]
    return linux::windows().into_iter().map(|(exe, title, rect)| Sample { exe, title, idle_ms: 0, rect }).collect();
    #[cfg(not(any(windows, target_os = "linux")))]
    Vec::new()
}

/// Bring the open window with exactly this title (as open_windows gave it) to the front, restored if minimised.
/// Its frame [left, top, right, bottom], so Clawd can walk to it; None if it is gone or Windows refused.
/// Called right after the person typed into the panel, while this app is in front: Windows only lets the front app do this.
#[tauri::command]
fn focus_window(title: String) -> Option<[i32; 4]> {
    #[cfg(windows)]
    unsafe {
        use windows::core::BOOL;
        use windows::Win32::Foundation::{HWND, LPARAM};
        use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowTextW};
        struct Find { title: Vec<u16>, hwnd: Option<HWND> }
        unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
            let f = unsafe { &mut *(l.0 as *mut Find) };
            let mut buf = [0u16; 512]; // as open_windows reads it, so a long title still matches
            let n = unsafe { GetWindowTextW(h, &mut buf) }.max(0) as usize;
            if buf[..n] == f.title[..] && unsafe { listed(h, true) } { f.hwnd = Some(h); return false.into(); }
            true.into()
        }
        let mut f = Find { title: title.encode_utf16().collect(), hwnd: None };
        let _ = EnumWindows(Some(each), LPARAM(&mut f as *mut _ as isize)); // Err when stopped early: that is the found case
        bring(f.hwnd?)
    }
    #[cfg(target_os = "linux")]
    return linux::focus(&title);
    #[cfg(not(any(windows, target_os = "linux")))]
    None
}

/// a window to the front, restored if minimised; its frame [left, top, right, bottom], None if Windows refused
#[cfg(windows)]
fn bring(h: windows::Win32::Foundation::HWND) -> Option<[i32; 4]> {
    use windows::Win32::UI::WindowsAndMessaging::{IsIconic, SetForegroundWindow, ShowWindow, SW_RESTORE};
    unsafe {
        if IsIconic(h).as_bool() { let _ = ShowWindow(h, SW_RESTORE); }
        if !SetForegroundWindow(h).as_bool() { return None; }
    }
    frame(h)
}

/// a window's frame on screen [left, top, right, bottom], without the invisible resize border; a minimised one has none
/// (Windows parks it at -32000)
#[cfg(windows)]
fn frame(h: windows::Win32::Foundation::HWND) -> Option<[i32; 4]> {
    use windows::Win32::Foundation::RECT;
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_EXTENDED_FRAME_BOUNDS};
    use windows::Win32::UI::WindowsAndMessaging::IsIconic;
    if unsafe { IsIconic(h) }.as_bool() { return None; }
    let mut r = RECT::default();
    unsafe { DwmGetWindowAttribute(h, DWMWA_EXTENDED_FRAME_BOUNDS, &mut r as *mut _ as _, size_of::<RECT>() as u32).ok()? };
    Some([r.left, r.top, r.right, r.bottom])
}

// ---------- browser tabs: a browser's window title only names its front tab, UI Automation lists them all ----------

#[cfg(windows)]
const BROWSERS: [&str; 7] = ["chrome.exe", "msedge.exe", "opera.exe", "brave.exe", "vivaldi.exe", "firefox.exe", "arc.exe"];

/// The tabs of every open browser window as { exe, title: the tab's name }. With `pick`, the first tab named so is
/// selected and its window returned instead. ~100 ms for a dozen tabs; called only when the person sends him somewhere.
#[cfg(windows)]
fn browser_tabs(pick: Option<&str>) -> windows::core::Result<(Vec<Sample>, Option<windows::Win32::Foundation::HWND>)> {
    use windows::core::BOOL;
    use windows::Win32::Foundation::{HWND, LPARAM};
    use windows::Win32::System::Com::{CoCreateInstance, CoInitializeEx, CLSCTX_INPROC_SERVER, COINIT_MULTITHREADED};
    use windows::Win32::UI::Accessibility::*;
    use windows::Win32::UI::WindowsAndMessaging::{EnumWindows, GetWindowThreadProcessId};
    unsafe extern "system" fn each(h: HWND, l: LPARAM) -> BOOL {
        let out = unsafe { &mut *(l.0 as *mut Vec<(HWND, String)>) };
        if unsafe { listed(h, true) } {
            let mut pid = 0u32;
            unsafe { GetWindowThreadProcessId(h, Some(&mut pid)) };
            let exe = exe_of(pid);
            let name = exe.rsplit(['\\', '/']).next().unwrap_or("").to_lowercase();
            if BROWSERS.contains(&name.as_str()) { out.push((h, exe)); }
        }
        true.into()
    }
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED); // an async command's worker thread
        let mut wins: Vec<(HWND, String)> = Vec::new();
        let _ = EnumWindows(Some(each), LPARAM(&mut wins as *mut _ as isize));
        let ua: IUIAutomation = CoCreateInstance(&CUIAutomation, None, CLSCTX_INPROC_SERVER)?;
        let mut tab = windows::Win32::System::Variant::VARIANT::default(); // a plain VT_I4: nothing to free
        let v = &mut *tab.Anonymous.Anonymous;
        v.vt = windows::Win32::System::Variant::VT_I4;
        v.Anonymous.lVal = UIA_TabItemControlTypeId.0;
        let cond = ua.CreatePropertyCondition(UIA_ControlTypePropertyId, &tab)?;
        let mut out = Vec::new();
        for (h, exe) in wins {
            let Ok(all) = ua.ElementFromHandle(h).and_then(|e| e.FindAll(TreeScope_Descendants, &cond)) else { continue };
            for i in 0..all.Length()? {
                let t = all.GetElement(i)?;
                let name = t.CurrentName()?.to_string();
                if pick == Some(name.as_str()) {
                    t.GetCurrentPatternAs::<IUIAutomationSelectionItemPattern>(UIA_SelectionItemPatternId)?.Select()?;
                    return Ok((out, Some(h)));
                }
                if !name.is_empty() { out.push(Sample { exe: exe.clone(), title: name, idle_ms: 0, rect: frame(h).unwrap_or_default() }); }
            }
        }
        Ok((out, None))
    }
}

#[tauri::command]
async fn open_tabs() -> Vec<Sample> {
    #[cfg(windows)]
    return browser_tabs(None).map(|r| r.0).unwrap_or_default();
    #[cfg(not(windows))]
    Vec::new()
}

/// select the browser tab with this name and bring its window to the front: its frame, as focus_window
#[tauri::command]
async fn focus_tab(title: String) -> Option<[i32; 4]> {
    #[cfg(windows)]
    return bring(browser_tabs(Some(&title)).ok()?.1?);
    #[cfg(not(windows))]
    { let _ = title; None } // no tab list there (open_tabs): never asked
}

/// is the left mouse button down? While Clawd is dragged the window manager has the mouse, so the page asks this to know when he is let go.
#[tauri::command]
fn mouse_down() -> bool {
    #[cfg(windows)]
    unsafe { return windows::Win32::UI::Input::KeyboardAndMouse::GetAsyncKeyState(0x01) < 0; } // VK_LBUTTON
    #[cfg(target_os = "linux")]
    return linux::button1();
    #[cfg(not(any(windows, target_os = "linux")))]
    false
}

/// the progress of an older copy, once: kurulum/kur.ps1 leaves it as ilerleme.json in the app's data folder,
/// the page merges it in, and it is renamed so it is never read twice
#[tauri::command]
fn take_import(app: tauri::AppHandle) -> Option<String> {
    use tauri::Manager;
    let p = app.path().app_local_data_dir().ok()?.join("ilerleme.json");
    let s = std::fs::read_to_string(&p).ok()?;
    let _ = std::fs::rename(&p, p.with_extension("json.alindi"));
    Some(s)
}

/// the progress, saved as ilerleme.json in Downloads to take to another computer (Linux: kurulum/linux-kur.sh <file>); its path
#[tauri::command]
fn export_progress(app: tauri::AppHandle, json: String) -> Result<String, String> {
    use tauri::Manager;
    let p = app.path().download_dir().map_err(|e| e.to_string())?.join("ilerleme.json");
    std::fs::write(&p, json).map_err(|e| e.to_string())?;
    Ok(p.display().to_string())
}

/// Linux: the same at each launch of the built app, as a desktop autostart entry (~/.config/autostart),
/// which every desktop's startup settings can turn off
#[cfg(all(target_os = "linux", not(debug_assertions)))]
fn start_with_windows() {
    let (Ok(exe), Some(home)) = (std::env::current_exe(), std::env::var_os("HOME")) else { return };
    let dir = std::env::var_os("XDG_CONFIG_HOME").map(std::path::PathBuf::from).unwrap_or_else(|| std::path::Path::new(&home).join(".config")).join("autostart");
    let file = dir.join("calisma-arkadasi.desktop");
    let old = std::fs::read_to_string(&file).unwrap_or_default();
    if old.contains("Hidden=true") || old.contains("X-GNOME-Autostart-enabled=false") { return; } // turned off in the desktop's settings: leave it so
    let entry = format!("[Desktop Entry]\nType=Application\nName=Çalışma arkadaşı\nExec=\"{}\"\nX-GNOME-Autostart-enabled=true\n", exe.display());
    let _ = std::fs::create_dir_all(&dir).and_then(|_| std::fs::write(file, entry));
}

/// show or hide the ASCII creatures' window (ascii.html) without taking the keyboard from whatever the person is in
#[tauri::command]
fn ascii_overlay(app: tauri::AppHandle, show: bool) {
    use tauri::Manager;
    let Some(o) = app.get_webview_window("ascii") else { return };
    #[cfg(windows)]
    if let Ok(h) = o.hwnd() {
        use windows::Win32::UI::WindowsAndMessaging::{ShowWindow, SW_HIDE, SW_SHOWNOACTIVATE};
        unsafe { let _ = ShowWindow(windows::Win32::Foundation::HWND(h.0 as _), if show { SW_SHOWNOACTIVATE } else { SW_HIDE }); }
    }
    #[cfg(not(windows))]
    let _ = if show { o.show() } else { o.hide() };
}

/// his house (house.html): its place on screen [x, y, w, h], shown right behind him without taking the keyboard; None hides it
#[tauri::command]
fn house_overlay(app: tauri::AppHandle, rect: Option<[i32; 4]>) {
    use tauri::Manager;
    let (Some(o), Some(m)) = (app.get_webview_window("house"), app.get_webview_window("main")) else { return };
    let rect = rect.filter(|_| m.is_visible().unwrap_or(true)); // he is hidden: so is his house
    #[cfg(windows)]
    if let (Ok(o), Ok(m)) = (o.hwnd(), m.hwnd()) {
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::WindowsAndMessaging::{SetWindowPos, ShowWindow, SWP_NOACTIVATE, SWP_SHOWWINDOW, SW_HIDE};
        unsafe {
            match rect {
                Some([x, y, w, h]) => { let _ = SetWindowPos(HWND(o.0 as _), Some(HWND(m.0 as _)), x, y, w, h, SWP_NOACTIVATE | SWP_SHOWWINDOW); }
                None => { let _ = ShowWindow(HWND(o.0 as _), SW_HIDE); }
            }
        }
    }
    #[cfg(not(windows))]
    match rect {
        Some([x, y, w, h]) => {
            let _ = o.set_size(tauri::PhysicalSize::new(w as u32, h as u32));
            let _ = o.set_position(tauri::PhysicalPosition::new(x, y));
            let _ = o.show();
        }
        None => { let _ = o.hide(); }
    }
}

/// Windows' accent colour (its own choice from the wallpaper, or the person's) and theme: [r, g, b, 1 when dark]; for his house
#[tauri::command]
fn accent() -> Option<[u8; 4]> {
    #[cfg(windows)]
    {
        use windows::core::{w, PCWSTR};
        use windows::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD};
        let read = |key: PCWSTR, name: PCWSTR| {
            let (mut v, mut n) = (0u32, 4u32);
            unsafe { RegGetValueW(HKEY_CURRENT_USER, key, name, RRF_RT_REG_DWORD, None, Some(&mut v as *mut _ as _), Some(&mut n)) }.is_ok().then_some(v)
        };
        let [r, g, b, _] = read(w!(r"Software\Microsoft\Windows\DWM"), w!("AccentColor"))?.to_le_bytes(); // 0xAABBGGRR
        let light = read(w!(r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"), w!("AppsUseLightTheme")).unwrap_or(1);
        Some([r, g, b, (light == 0) as u8])
    }
    #[cfg(not(windows))]
    None
}

/// the page's errors, printed where `tauri dev` shows them
#[tauri::command]
fn log(msg: String) {
    eprintln!("page: {msg}");
}

/// the icon by the clock: hide or show him, start a focus session (the page does it: "tray" event), quit
fn tray(app: &tauri::App) -> tauri::Result<()> {
    use tauri::menu::{Menu, MenuItem};
    use tauri::{Emitter, Manager};
    let item = |id: &str, text: &str| MenuItem::with_id(app, id, text, true, None::<&str>);
    let menu = Menu::with_items(app, &[&item("toggle", "Gizle / göster")?, &item("s25", "25 dk odak")?, &item("s60", "1 sa odak")?, &item("quit", "Kapat")?])?;
    let mut t = tauri::tray::TrayIconBuilder::with_id("main").tooltip("Çalışma arkadaşı").menu(&menu).on_menu_event(|app, e| match e.id.as_ref() {
        "toggle" => if let Some(w) = app.get_webview_window("main") {
            if w.is_visible().unwrap_or(true) { let _ = w.hide(); house_overlay(app.clone(), None); }
            else { let _ = w.show(); let _ = app.emit_to("main", "tray", "shown"); } // the page puts his house back
        },
        "quit" => app.exit(0),
        id => { let _ = app.emit_to("main", "tray", id); }
    });
    if let Some(i) = app.default_window_icon() { t = t.icon(i.clone()); }
    t.build(app)?;
    Ok(())
}


#[tauri::command]
fn startup(enabled: Option<bool>) -> Result<bool,String> {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let mut cmd = std::process::Command::new(std::path::PathBuf::from(std::env::var_os("SystemRoot").ok_or("Windows")?).join("System32").join("reg.exe"));
        cmd.creation_flags(0x08000000);
        cmd.arg(match enabled {None=>"query",Some(true)=>"add",Some(false)=>"delete"})
            .args([r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run","/v","CalismaArkadasi"]);
        if enabled==Some(true) {
            let path=std::env::current_exe().map_err(|e| e.to_string())?;
            cmd.args(["/t","REG_SZ","/d",&format!("\"{}\"",path.display())]);
        }
        if enabled.is_some(){cmd.arg("/f");}
        let ok=cmd.output().map_err(|e|e.to_string())?.status.success();
        if enabled.is_some() && !ok {return Err("Başlangıç ayarı değiştirilemedi".into());}
        Ok(ok && enabled!=Some(false))
    }
    #[cfg(not(windows))]
    { let _=enabled; Err("Windows".into()) }
}

fn main() {
    #[cfg(target_os = "linux")]
    {
        // a Wayland desktop lets no app place its own window or see the others: run under XWayland instead (when there is one).
        // WebKitGTK's DMA-BUF renderer leaves transparent windows blank on some drivers (NVIDIA)
        if std::env::var_os("WAYLAND_DISPLAY").is_some() && std::env::var_os("DISPLAY").is_some() && std::env::var_os("GDK_BACKEND").is_none() { std::env::set_var("GDK_BACKEND", "x11"); }
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() { std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1"); }
    }
    tauri::Builder::default()
        // updates from GitHub Releases, checked against the public key in tauri.conf.json (kurulum/yayinla.ps1 signs them)
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
            use tauri::Manager;
            // stand in the bottom-right corner of the screen, just above the taskbar
            let w = app.get_webview_window("main").expect("main window");
            if let Some(m) = w.current_monitor()? {
                let (wa, size) = (m.work_area(), w.outer_size()?);
                let x = wa.position.x + wa.size.width as i32 - size.width as i32 - 12;
                let y = wa.position.y + wa.size.height as i32 - size.height as i32;
                w.set_position(tauri::PhysicalPosition::new(x, y))?;
                // the ASCII creatures' stage: the whole work area, see-through and click-through, hidden until a raid
                let o = tauri::WebviewWindowBuilder::new(app, "ascii", tauri::WebviewUrl::App("ascii.html".into()))
                    .transparent(true).decorations(false).always_on_top(true).skip_taskbar(true).shadow(false)
                    .resizable(false).focused(false).visible(false).title("ASCII")
                    .build()?;
                o.set_ignore_cursor_events(true)?;
                o.set_position(wa.position)?;
                o.set_size(wa.size)?;
                // his house: click-through too, hidden until the plane drops it (house_overlay)
                let o = tauri::WebviewWindowBuilder::new(app, "house", tauri::WebviewUrl::App("house.html".into()))
                    .transparent(true).decorations(false).always_on_top(true).skip_taskbar(true).shadow(false)
                    .resizable(false).focused(false).visible(false).title("Ev").inner_size(420.0, 300.0)
                    .build()?;
                o.set_ignore_cursor_events(true)?;
            }
            tray(app)?;
            watch_music(app.handle().clone());
            #[cfg(all(target_os = "linux", not(debug_assertions)))]
            start_with_windows();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![startup, sample, log, surfaces, ledges, open_windows, focus_window, open_tabs, focus_tab, ascii_overlay, house_overlay, accent, mouse_down, take_import, export_progress])
        .run(tauri::generate_context!())
        .expect("uygulama başlatılamadı");
}
