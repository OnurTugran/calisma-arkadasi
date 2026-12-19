package com.onur.calisma;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/** The home screen widget: Claude's face, stage, streak and today's tasks, each ticked with a tap. */
public class PetWidget extends AppWidgetProvider {
    private static final int[] FRAME_IDS = {R.id.f0, R.id.f1, R.id.f2, R.id.f3, R.id.f4, R.id.f5, R.id.f6, R.id.f7};
    static final String TOGGLE = "com.onur.calisma.TOGGLE", REFRESH = "com.onur.calisma.REFRESH";

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refreshAll(c); }

    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        if (TOGGLE.equals(a)) {
            String id = i.getStringExtra("id");
            if (id != null) {
                long now = System.currentTimeMillis();
                JSONObject s = Store.load(c);
                Store.flash(c, Logic.toggleTask(s, id, Logic.today(now)), now);
                Store.save(c, s);
            }
            refreshAll(c);
        } else if (REFRESH.equals(a)) refreshAll(c);
        else super.onReceive(c, i);
    }

    static void refreshAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, PetWidget.class));
        if (ids.length == 0) return;
        RemoteViews v = build(c);
        for (int id : ids) m.updateAppWidget(id, v);
        scheduleNext(c);
    }

    static RemoteViews build(Context c) {
        long now = System.currentTimeMillis();
        String today = Logic.today(now);
        JSONObject s = Store.load(c);
        String lost = Logic.checkStreakLost(s, today);
        if (lost != null) Store.flash(c, lost, now);
        Store.save(c, s);

        int total = Logic.totalChecks(s), stage = Logic.stageOf(total), left = Logic.toNext(total), streak = Logic.streak(s, today);
        JSONArray tasks = s.optJSONArray("tasks") == null ? new JSONArray() : s.optJSONArray("tasks");
        String face = Logic.faceOf(s, Store.flashNow(c, now), now);

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        Bitmap[] fr = Store.frames(c, face, stage, Logic.outfitOf(s), 6); // 264 px: about the 96 dp slot, keeps the update small
        for (int f = 0; f < fr.length; f++) v.setImageViewBitmap(FRAME_IDS[f], fr[f]);
        v.setInt(R.id.pet, "setFlipInterval", Store.periodMs(face));
        v.setContentDescription(R.id.pet, "Claude: " + Logic.bubble(face));
        v.setTextViewText(R.id.title, Logic.STAGE_NAMES[stage] + " · " + streak + " gün seri");
        v.setTextViewText(R.id.bubble, Logic.bubble(face));
        v.setTextViewText(R.id.progress, Logic.doneToday(s, today) + "/" + tasks.length() + " görev · " + (left > 0 ? "evrime " + left : "son evre"));
        int from = Logic.STAGE_AT[stage], span = left > 0 ? Logic.STAGE_AT[stage + 1] - from : 1;
        v.setProgressBar(R.id.bar, span, left > 0 ? total - from : 1, false);

        RemoteViews.RemoteCollectionItems.Builder items = new RemoteViews.RemoteCollectionItems.Builder().setHasStableIds(true).setViewTypeCount(1);
        for (int k = 0; k < tasks.length(); k++) {
            JSONObject t = tasks.optJSONObject(k);
            String id = t.optString("id"), title = t.optString("title");
            boolean on = Logic.isChecked(s, id, today);
            RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.widget_item);
            row.setTextViewText(R.id.name, title);
            row.setImageViewResource(R.id.box, on ? R.drawable.box_on : R.drawable.box_off);
            row.setContentDescription(R.id.row, title + (on ? ", bitti" : ", bitmedi"));
            row.setOnClickFillInIntent(R.id.row, new Intent().putExtra("id", id));
            items.addItem(id.hashCode(), row);
        }
        v.setRemoteAdapter(R.id.list, items.build());
        v.setEmptyView(R.id.list, R.id.empty);
        v.setPendingIntentTemplate(R.id.list, PendingIntent.getBroadcast(c, 0,
                new Intent(c, PetWidget.class).setAction(TOGGLE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.add, open);
        v.setOnClickPendingIntent(R.id.pet, open);
        v.setOnClickPendingIntent(R.id.empty, open);
        return v;
    }

    /** wake again when the reaction ends, or at the next hour that changes the face (6, 20, 23, midnight) */
    private static void scheduleNext(Context c) {
        long now = System.currentTimeMillis(), at = Long.MAX_VALUE, until = Store.flashUntil(c);
        if (until > now) at = until + 1000;
        Calendar k = Calendar.getInstance();
        for (int h : new int[]{6, 20, 23, 24}) {
            k.setTimeInMillis(now); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 1); k.set(Calendar.MILLISECOND, 0);
            k.set(Calendar.HOUR_OF_DAY, 0); k.add(Calendar.HOUR_OF_DAY, h);
            if (k.getTimeInMillis() > now) { at = Math.min(at, k.getTimeInMillis()); break; }
        }
        if (at == Long.MAX_VALUE) { k.setTimeInMillis(now); k.add(Calendar.DAY_OF_MONTH, 1); k.set(Calendar.HOUR_OF_DAY, 6); at = k.getTimeInMillis(); }
        AlarmManager am = c.getSystemService(AlarmManager.class);
        am.set(AlarmManager.RTC, at, PendingIntent.getBroadcast(c, 1, new Intent(c, PetWidget.class).setAction(REFRESH), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
    }
}
