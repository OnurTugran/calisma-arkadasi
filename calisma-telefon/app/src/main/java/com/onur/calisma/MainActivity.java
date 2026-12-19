package com.onur.calisma;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.graphics.Bitmap;
import android.os.Handler;
import android.os.Looper;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Bundle;
import android.text.InputType;
import android.view.Gravity;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.EditText;
import android.widget.HorizontalScrollView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The panel: today's tasks (tick, add, delete), the numbers, and the outfit. Same as the desktop's panel. */
public class MainActivity extends Activity {
    private static final int BG = Color.rgb(30, 31, 36), INK = Color.rgb(237, 237, 240), SOFT = Color.rgb(169, 169, 178), ACCENT = Color.rgb(245, 184, 46);
    private LinearLayout root;
    private JSONObject s;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(BG);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        int p = dp(20);
        root.setPadding(p, dp(36), p, p);
        scroll.addView(root);
        setContentView(scroll);
        getWindow().setStatusBarColor(BG);
    }

    @Override protected void onResume() { super.onResume(); render(); }
    @Override protected void onPause() { super.onPause(); tick.removeCallbacksAndMessages(null); }

    private final Handler tick = new Handler(Looper.getMainLooper());

    /** steps the loop's frames on the view; one loop runs at a time */
    private void play(ImageView v, Bitmap[] fr, int ms) {
        tick.removeCallbacksAndMessages(null);
        Runnable step = new Runnable() {
            int f;
            @Override public void run() { v.setImageBitmap(fr[f]); f = (f + 1) % fr.length; tick.postDelayed(this, ms); }
        };
        step.run();
    }

    private void changed() { Store.save(this, s); PetWidget.refreshAll(this); render(); }

    private void render() {
        s = Store.load(this);
        long now = System.currentTimeMillis();
        String today = Logic.today(now);
        root.removeAllViews();

        int total = Logic.totalChecks(s), stage = Logic.stageOf(total), left = Logic.toNext(total);
        String face = Logic.faceOf(s, Store.flashNow(this, now), now);
        ImageView pet = new ImageView(this);
        play(pet, Store.frames(this, face, stage, Logic.outfitOf(s), 8), Store.periodMs(face));
        pet.setContentDescription("Claude");
        root.addView(pet, new LinearLayout.LayoutParams(dp(180), dp(180)));
        ((LinearLayout.LayoutParams) pet.getLayoutParams()).gravity = Gravity.CENTER_HORIZONTAL;
        root.addView(text(Logic.bubble(face), 16, ACCENT, true, Gravity.CENTER));

        AppWidgetManager wm = AppWidgetManager.getInstance(this);
        if (wm.getAppWidgetIds(new ComponentName(this, PetWidget.class)).length == 0 && wm.isRequestPinAppWidgetSupported()) {
            Button pin = flat("Ana ekrana widget ekle", ACCENT);
            pin.setOnClickListener(v -> wm.requestPinAppWidget(new ComponentName(this, PetWidget.class), null, null));
            root.addView(pin, top(dp(12)));
        }

        root.addView(text(Logic.STAGE_NAMES[stage] + " · " + Logic.streak(s, today) + " gün seri", 20, INK, true, Gravity.START), top(dp(16)));
        root.addView(text("XP " + s.optInt("xp") + " · toplam " + total + " görev · " + (left > 0 ? "evrime " + left + " görev" : "son evre"), 14, SOFT, false, Gravity.START));

        root.addView(text("Bugün", 15, SOFT, true, Gravity.START), top(dp(20)));
        JSONArray tasks = s.optJSONArray("tasks") == null ? new JSONArray() : s.optJSONArray("tasks");
        for (int i = 0; i < tasks.length(); i++) {
            JSONObject t = tasks.optJSONObject(i);
            String id = t.optString("id");
            LinearLayout row = new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            CheckBox box = new CheckBox(this);
            box.setText(t.optString("title"));
            box.setTextColor(INK); box.setTextSize(16);
            box.setButtonTintList(ColorStateList.valueOf(ACCENT));
            box.setChecked(Logic.isChecked(s, id, today));
            box.setOnCheckedChangeListener((v, on) -> { long n = System.currentTimeMillis(); Store.flash(this, Logic.toggleTask(s, id, Logic.today(n)), n); changed(); });
            row.addView(box, new LinearLayout.LayoutParams(0, dp(48), 1));
            Button del = flat("×", SOFT);
            del.setContentDescription(t.optString("title") + " görevini sil");
            final int at = i;
            del.setOnClickListener(v -> { s.optJSONArray("tasks").remove(at); changed(); });
            row.addView(del, new LinearLayout.LayoutParams(dp(48), dp(48)));
            root.addView(row);
        }

        LinearLayout add = new LinearLayout(this);
        add.setGravity(Gravity.CENTER_VERTICAL);
        EditText input = new EditText(this);
        input.setHint("Yeni görev"); input.setHintTextColor(SOFT); input.setTextColor(INK);
        input.setSingleLine(); input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        input.setImeOptions(EditorInfo.IME_ACTION_DONE);
        Button ok = flat("Ekle", ACCENT);
        Runnable addIt = () -> {
            String title = input.getText().toString().trim();
            if (title.isEmpty()) return;
            try { tasks.put(new JSONObject().put("id", "t" + Long.toString(System.currentTimeMillis(), 36)).put("title", title)); s.put("tasks", tasks); }
            catch (JSONException e) { return; }
            changed();
        };
        ok.setOnClickListener(v -> addIt.run());
        input.setOnEditorActionListener((v, act, e) -> { addIt.run(); return true; });
        add.addView(input, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        add.addView(ok, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(48)));
        root.addView(add, top(dp(8)));

        root.addView(text("Kıyafet", 15, SOFT, true, Gravity.START), top(dp(20)));
        HorizontalScrollView hs = new HorizontalScrollView(this);
        LinearLayout outfits = new LinearLayout(this);
        hs.addView(outfits);
        String chosen = Logic.outfitOf(s);
        outfits.addView(outfitButton("Yok", null, "none".equals(chosen), true));
        for (int i = 0; i < Logic.OUTFITS.length; i++)
            outfits.addView(outfitButton(Logic.OUTFIT_NAMES[i], Logic.OUTFITS[i], Logic.OUTFITS[i].equals(chosen), Logic.unlocked(s, i)));
        root.addView(hs);
        root.addView(text("Kilitli olanlar: " + lockedRules(), 12, SOFT, false, Gravity.START), top(dp(6)));
    }

    private String lockedRules() {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < Logic.OUTFITS.length; i++) if (!Logic.unlocked(s, i)) b.append(b.length() > 0 ? " · " : "").append(Logic.OUTFIT_NAMES[i]).append(": ").append(Logic.OUTFIT_RULES[i]);
        return b.length() > 0 ? b.toString() : "yok";
    }

    private View outfitButton(String name, String id, boolean on, boolean open) {
        Button b = flat(name, on ? BG : open ? INK : Color.rgb(90, 90, 98));
        b.setBackgroundTintList(ColorStateList.valueOf(on ? ACCENT : Color.rgb(48, 49, 56)));
        b.setEnabled(open);
        b.setOnClickListener(v -> { try { s.put("outfit", id == null ? JSONObject.NULL : id); } catch (JSONException ignored) { } changed(); });
        return b;
    }

    private Button flat(String label, int color) {
        Button b = new Button(this);
        b.setText(label); b.setTextColor(color); b.setAllCaps(false); b.setTextSize(15);
        b.setBackgroundTintList(ColorStateList.valueOf(Color.rgb(48, 49, 56)));
        return b;
    }

    private TextView text(String t, int sp, int color, boolean bold, int gravity) {
        TextView v = new TextView(this);
        v.setText(t); v.setTextSize(sp); v.setTextColor(color); v.setGravity(gravity);
        if (bold) v.setTypeface(v.getTypeface(), android.graphics.Typeface.BOLD);
        return v;
    }

    private LinearLayout.LayoutParams top(int m) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = m;
        return lp;
    }

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
}
