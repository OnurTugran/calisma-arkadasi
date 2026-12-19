//! Linux: what main.rs asks Windows for, from the X server's window-manager hints (EWMH, so any X11 desktop:
//! KDE, Xfce, i3, GNOME on Xorg…) and from PulseAudio / PipeWire for Spotify's sound.
//! On a Wayland desktop main() runs the app under XWayland, where only the X11 windows can be seen.
//! Pure Rust for X (x11rb, no libX11); the music uses the playerctl, pactl and parec programs if they are there.
use std::sync::Mutex;
use x11rb::connection::Connection;
use x11rb::protocol::xproto::*;
use x11rb::rust_connection::RustConnection;

x11rb::atom_manager! {
    Atoms: AtomsCookie {
        _NET_ACTIVE_WINDOW, _NET_WM_NAME, UTF8_STRING, _NET_WM_PID, _NET_CLIENT_LIST_STACKING, _NET_CLIENT_LIST,
        _NET_WM_STATE, _NET_WM_STATE_HIDDEN, _NET_FRAME_EXTENTS, _GTK_FRAME_EXTENTS,
        _NET_WM_WINDOW_TYPE, _NET_WM_WINDOW_TYPE_NORMAL, _NET_WM_WINDOW_TYPE_DIALOG,
        _NET_WM_DESKTOP, _NET_CURRENT_DESKTOP, WM_STATE,
    }
}

struct X { c: RustConnection, root: Window, a: Atoms }
static CONN: Mutex<Option<X>> = Mutex::new(None);
type R<T> = Result<T, Box<dyn std::error::Error>>;

/// with the X connection, opened on first use and opened again after an error (the server restarted, say)
fn with<T>(f: impl FnOnce(&X) -> R<T>) -> Option<T> {
    let mut g = CONN.lock().ok()?;
    if g.is_none() {
        let (c, n) = x11rb::connect(None).map_err(|e| eprintln!("x11: {e}")).ok()?;
        let root = c.setup().roots[n].root;
        let a = Atoms::new(&c).ok()?.reply().ok()?;
        *g = Some(X { c, root, a });
    }
    let r = f(g.as_ref()?);
    if r.is_err() { *g = None; }
    r.ok()
}

impl X {
    fn prop(&self, w: Window, atom: Atom) -> R<GetPropertyReply> {
        Ok(self.c.get_property(false, w, atom, AtomEnum::ANY, 0, 4096)?.reply()?)
    }
    fn u32s(&self, w: Window, atom: Atom) -> Vec<u32> {
        self.prop(w, atom).ok().and_then(|p| p.value32().map(|v| v.collect())).unwrap_or_default()
    }
    fn title(&self, w: Window) -> String {
        for atom in [self.a._NET_WM_NAME, u32::from(AtomEnum::WM_NAME)] {
            if let Ok(p) = self.prop(w, atom) { if !p.value.is_empty() { return String::from_utf8_lossy(&p.value).into_owned(); } }
        }
        String::new()
    }
    fn pid(&self, w: Window) -> u32 { self.u32s(w, self.a._NET_WM_PID).first().copied().unwrap_or(0) }
    fn hidden(&self, w: Window) -> bool { self.u32s(w, self.a._NET_WM_STATE).contains(&self.a._NET_WM_STATE_HIDDEN) || self.u32s(w, self.a.WM_STATE).first() == Some(&3) } // 3: IconicState
    /// the windows the window manager manages, top of the stack first: its stacking list, else its plain list
    /// (oldest first, so the order is a guess), else (a manager with neither) the X server's own stack of top-level
    /// windows, each the client itself or a frame holding it (the one child with WM_STATE)
    fn clients(&self) -> Vec<Window> {
        let mut v = self.u32s(self.root, self.a._NET_CLIENT_LIST_STACKING);
        if v.is_empty() { v = self.u32s(self.root, self.a._NET_CLIENT_LIST); }
        if v.is_empty() {
            let managed = |w: Window| self.prop(w, self.a.WM_STATE).is_ok_and(|p| !p.value.is_empty());
            let kids = |w: Window| self.c.query_tree(w).ok().and_then(|c| c.reply().ok()).map(|t| t.children).unwrap_or_default();
            v = kids(self.root).into_iter().filter_map(|w| if managed(w) { Some(w) } else { kids(w).into_iter().find(|c| managed(*c)) }).collect();
        }
        v.reverse();
        v
    }
    /// a window a person would call open: a normal window or dialog with a title, on this virtual desktop, not ours;
    /// minimised (hidden) ones only if hidden_ok
    fn listed(&self, w: Window, hidden_ok: bool) -> bool {
        let ty = self.u32s(w, self.a._NET_WM_WINDOW_TYPE);
        if !ty.is_empty() && !ty.iter().any(|t| *t == self.a._NET_WM_WINDOW_TYPE_NORMAL || *t == self.a._NET_WM_WINDOW_TYPE_DIALOG) { return false; }
        if self.pid(w) == std::process::id() || self.title(w).is_empty() { return false; }
        if !hidden_ok && self.hidden(w) { return false; }
        let (here, on) = (self.u32s(self.root, self.a._NET_CURRENT_DESKTOP), self.u32s(w, self.a._NET_WM_DESKTOP));
        match (here.first(), on.first()) { (Some(h), Some(d)) => *d == *h || *d == 0xFFFF_FFFF, _ => true }
    }
    /// its frame on the screen [left, top, right, bottom]: with the window manager's border and title bar,
    /// without a GTK window's own drawn shadow; None when minimised or not shown
    fn frame(&self, w: Window) -> Option<[i32; 4]> {
        if self.hidden(w) || self.c.get_window_attributes(w).ok()?.reply().ok()?.map_state != MapState::VIEWABLE { return None; } // minimised, or on no screen
        let g = self.c.get_geometry(w).ok()?.reply().ok()?;
        let t = self.c.translate_coordinates(w, self.root, 0, 0).ok()?.reply().ok()?;
        let (x, y) = (t.dst_x as i32, t.dst_y as i32);
        let e = |a| { let v = self.u32s(w, a); if v.len() == 4 { [v[0] as i32, v[1] as i32, v[2] as i32, v[3] as i32] } else { [0; 4] } }; // left, right, top, bottom
        let (wm, gtk) = (e(self.a._NET_FRAME_EXTENTS), e(self.a._GTK_FRAME_EXTENTS));
        let r = [x - wm[0] + gtk[0], y - wm[2] + gtk[2], x + g.width as i32 + wm[1] - gtk[1], y + g.height as i32 + wm[3] - gtk[3]];
        (r[2] > r[0] && r[3] > r[1]).then_some(r)
    }
}

/// the program file of a process, "" if it cannot be read
pub fn exe_of(pid: u32) -> String {
    std::fs::read_link(format!("/proc/{pid}/exe")).map(|p| p.display().to_string()).unwrap_or_default()
}

/// the window in front: (its program, its title)
pub fn active() -> (String, String) {
    with(|x| {
        let w = x.u32s(x.root, x.a._NET_ACTIVE_WINDOW).first().copied().unwrap_or(0);
        Ok(if w == 0 { (String::new(), String::new()) } else { (exe_of(x.pid(w)), x.title(w)) })
    })
    .unwrap_or_default()
}

/// ms since the last key press or mouse move: the X screensaver extension, or on a Wayland desktop (where XWayland
/// does not see the input) GNOME's idle monitor; 0 if neither can tell
pub fn idle_ms() -> u32 {
    use std::sync::atomic::{AtomicBool, Ordering};
    use x11rb::protocol::screensaver::ConnectionExt as _;
    static NO_MUTTER: AtomicBool = AtomicBool::new(false); // not GNOME: ask once, not every 5 s
    if std::env::var_os("WAYLAND_DISPLAY").is_some() && !NO_MUTTER.load(Ordering::Relaxed) {
        let out = std::process::Command::new("gdbus").args(["call", "--session", "--dest", "org.gnome.Mutter.IdleMonitor", "--object-path", "/org/gnome/Mutter/IdleMonitor/Core", "--method", "org.gnome.Mutter.IdleMonitor.GetIdletime"]).output();
        match out.ok().filter(|o| o.status.success()).and_then(|o| gdbus_number(&String::from_utf8_lossy(&o.stdout))) {
            Some(ms) => return ms.min(u32::MAX as u64) as u32,
            None => NO_MUTTER.store(true, Ordering::Relaxed),
        }
    }
    // a server without the extension is not a broken connection: 0, and the connection stays
    with(|x| Ok(x.c.screensaver_query_info(x.root).ok().and_then(|c| c.reply().ok()).map_or(0, |r| r.ms_since_user_input))).unwrap_or(0)
}
/// the number in a gdbus reply such as "(uint64 1234,)"
fn gdbus_number(s: &str) -> Option<u64> { s.split(|c: char| !c.is_ascii_digit()).filter(|w| !w.is_empty()).last()?.parse().ok() }

/// the frames of the visible windows, top first
pub fn surfaces() -> Vec<[i32; 4]> {
    with(|x| Ok(x.clients().into_iter().filter(|w| x.listed(*w, false)).filter_map(|w| x.frame(w)).collect())).unwrap_or_default()
}

/// the screen's picture in [x, y, w, h], BGRx rows (a 24/32-bit screen); None on another depth
pub fn grab(x: i32, y: i32, w: i32, h: i32) -> Option<Vec<u8>> {
    if w <= 0 || h <= 0 { return None; }
    with(|c| {
        // XWayland (a Wayland desktop) refuses the root's picture (BadMatch): no ledges there, and the connection stays
        let Ok(img) = c.c.get_image(ImageFormat::Z_PIXMAP, c.root, x as i16, y as i16, w as u16, h as u16, !0)?.reply() else { return Ok(None) };
        Ok((img.depth >= 24 && img.data.len() >= (w * h * 4) as usize).then_some(img.data))
    })
    .flatten()
}

/// the open windows, minimised too (rect all 0), top first: (exe, title, rect); the same title once
pub fn windows() -> Vec<(String, String, [i32; 4])> {
    with(|x| {
        let mut out: Vec<(String, String, [i32; 4])> = Vec::new();
        for w in x.clients() {
            if !x.listed(w, true) { continue; }
            let title = x.title(w);
            if out.iter().any(|o| o.1 == title) { continue; }
            out.push((exe_of(x.pid(w)), title, x.frame(w).unwrap_or_default()));
        }
        Ok(out)
    })
    .unwrap_or_default()
}

/// bring the window with exactly this title to the front (out of the taskbar if minimised): its frame, None if not found
pub fn focus(title: &str) -> Option<[i32; 4]> {
    let w = with(|x| {
        let Some(w) = x.clients().into_iter().find(|w| x.listed(*w, true) && x.title(*w) == title) else { return Ok(None) };
        // as a pager would ask: source 2, so the window manager does not refuse it as an app stealing focus
        let ev = ClientMessageEvent::new(32, w, x.a._NET_ACTIVE_WINDOW, [2, x11rb::CURRENT_TIME, 0, 0, 0]);
        x.c.send_event(false, x.root, EventMask::SUBSTRUCTURE_REDIRECT | EventMask::SUBSTRUCTURE_NOTIFY, ev)?;
        x.c.flush()?;
        Ok(Some(w))
    })??;
    for _ in 0..20 { // un-minimising takes the window manager a moment; the connection is free for the others meanwhile
        if let Some(r) = with(|x| Ok(x.frame(w))).flatten() { return Some(r); }
        std::thread::sleep(std::time::Duration::from_millis(25));
    }
    None
}

/// is the left mouse button down (while the window manager drags him)?
pub fn button1() -> bool {
    with(|x| Ok(x.c.query_pointer(x.root)?.reply()?.mask.contains(KeyButMask::BUTTON1))).unwrap_or(false)
}

// ---------- music: Spotify's song from MPRIS (playerctl), its sound from its own stream (pactl + parec) ----------

/// (playing, title, artist) from `playerctl -p spotify metadata`
pub fn spotify_song() -> (bool, String, String) {
    let out = std::process::Command::new("playerctl").args(["-p", "spotify", "metadata", "--format", "{{status}}\t{{xesam:title}}\t{{xesam:artist}}"]).output();
    let s = out.ok().filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).trim_end().to_string()).unwrap_or_default();
    let mut p = s.splitn(3, '\t');
    (p.next() == Some("Playing"), p.next().unwrap_or("").into(), p.next().unwrap_or("").into())
}

/// the index of Spotify's playback stream in `pactl list sink-inputs` (PulseAudio, or PipeWire's pulse server)
pub fn spotify_stream() -> Option<u32> {
    let out = std::process::Command::new("pactl").env("LC_ALL", "C").args(["list", "sink-inputs"]).output().ok()?;
    stream_in(&String::from_utf8_lossy(&out.stdout))
}
fn stream_in(text: &str) -> Option<u32> {
    let mut idx = None;
    for l in text.lines() {
        if let Some(n) = l.strip_prefix("Sink Input #") { idx = n.trim().parse().ok(); }
        let l = l.trim().to_lowercase();
        if (l.starts_with("application.process.binary") || l.starts_with("application.name")) && l.contains("\"spotify") { return idx; }
    }
    None
}

#[cfg(test)]
mod tests {
    #[test]
    fn finds_spotify_stream() {
        let t = "Sink Input #12\n\tDriver: PipeWire\n\tProperties:\n\t\tapplication.name = \"Firefox\"\nSink Input #57\n\tProperties:\n\t\tapplication.name = \"spotify\"\n\t\tapplication.process.binary = \"spotify\"\n";
        assert_eq!(super::stream_in(t), Some(57));
        assert_eq!(super::stream_in("Sink Input #3\n\t\tapplication.name = \"mpv\"\n"), None);
    }
    #[test]
    fn reads_gdbus_number() {
        assert_eq!(super::gdbus_number("(uint64 1234,)\n"), Some(1234));
        assert_eq!(super::gdbus_number("()"), None);
    }
}
