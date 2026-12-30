package com.aibyteconsult.aquaterra;

import android.app.Application;
import com.google.android.gms.games.PlayGamesSdk;

/** Starts Google Play Games before the first screen, as Google asks. Does nothing until the project ID is set. */
public class AquaTerraApp extends Application {
    static boolean playGames = false;

    @Override
    public void onCreate() {
        super.onCreate();
        String id = getString(R.string.game_services_project_id).trim();
        if (!id.matches("[1-9][0-9]+")) return;
        try {
            PlayGamesSdk.initialize(this);
            playGames = true;
        } catch (RuntimeException e) {
            // no Google Play services on this phone: the game works without it
        }
    }
}
