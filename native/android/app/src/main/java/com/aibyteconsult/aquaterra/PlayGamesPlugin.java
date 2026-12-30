package com.aibyteconsult.aquaterra;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.AchievementsClient;
import com.google.android.gms.games.AuthenticationResult;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.tasks.Task;
import org.json.JSONException;
import org.json.JSONObject;

/** Google Play Games: sign-in state and achievements. Used by src/native/playgames.ts. */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private void answer(PluginCall call, Task<AuthenticationResult> task) {
        task.addOnCompleteListener(t -> {
            JSObject r = new JSObject();
            r.put("ready", true);
            r.put("signedIn", t.isSuccessful() && t.getResult().isAuthenticated());
            call.resolve(r);
        });
    }

    private boolean off(PluginCall call) {
        if (AquaTerraApp.playGames) return false;
        JSObject r = new JSObject();
        r.put("ready", false);
        r.put("signedIn", false);
        call.resolve(r);
        return true;
    }

    @PluginMethod
    public void status(PluginCall call) {
        if (off(call)) return;
        getActivity().runOnUiThread(() -> answer(call, PlayGames.getGamesSignInClient(getActivity()).isAuthenticated()));
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        if (off(call)) return;
        getActivity().runOnUiThread(() -> answer(call, PlayGames.getGamesSignInClient(getActivity()).signIn()));
    }

    /** items: [{id, steps}]; steps 0 unlocks, more sets the progress. Google never takes progress back. */
    @PluginMethod
    public void report(PluginCall call) {
        if (off(call)) return;
        JSArray items = call.getArray("items", new JSArray());
        AchievementsClient client = PlayGames.getAchievementsClient(getActivity());
        try {
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.getJSONObject(i);
                int steps = item.optInt("steps", 0);
                if (steps > 0) client.setSteps(item.getString("id"), steps);
                else client.unlock(item.getString("id"));
            }
            call.resolve();
        } catch (JSONException e) {
            call.reject("items");
        }
    }

    @PluginMethod
    public void showAchievements(PluginCall call) {
        if (off(call)) return;
        PlayGames.getAchievementsClient(getActivity()).getAchievementsIntent().addOnCompleteListener(t -> {
            if (!t.isSuccessful()) {
                call.reject("achievements");
                return;
            }
            // Google asks for a result request here, so that it knows which game opened the list
            getActivity().startActivityForResult(t.getResult(), 9003);
            call.resolve();
        });
    }
}
