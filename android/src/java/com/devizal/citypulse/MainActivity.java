package com.devizal.citypulse;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;

/** The City Pulse website as an app: splash, microphone, location, camera, calls, and a screen for no internet. */
public class MainActivity extends Activity {
    private static final String HOST = "citypulse.devizal.com";
    private static final String HOME = "https://" + HOST + "/";
    private static final String OFFLINE = "file:///android_asset/offline.html";
    private static final int ASK_MIC = 1, ASK_LOCATION = 2, PICK_PHOTO = 3;
    private static final int LIME = 0xFFD6F163, CANVAS = 0xFFEEEEEA;
    private static final long SLOWEST_START_MS = 20_000;

    private FrameLayout root;
    private WebView web;
    private ImageView splash;
    private PermissionRequest micRequest;
    private String locationOrigin;
    private GeolocationPermissions.Callback locationAnswer;
    private ValueCallback<Uri[]> photoAnswer;
    private boolean photoFromCamera;
    private boolean forgetHistory;
    private boolean failed;
    private final Runnable tooSlow = this::showOffline;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(LIME);
        web = new WebView(this);
        web.setVisibility(View.INVISIBLE);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        splash = new ImageView(this);
        splash.setImageResource(R.drawable.splash_logo);
        int size = Math.round(288 * getResources().getDisplayMetrics().density);
        root.addView(splash, new FrameLayout.LayoutParams(size, size, Gravity.CENTER));
        setContentView(root);
        keepClearOfSystemBars();
        setUpWeb();
        if (state == null || web.restoreState(state) == null) web.loadUrl(HOME);
        root.postDelayed(tooSlow, SLOWEST_START_MS);
    }

    /** From Android 15 an app is drawn under the status bar, the navigation bar and the keyboard. */
    private void keepClearOfSystemBars() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return;
        getWindow().setDecorFitsSystemWindows(false);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            android.graphics.Insets edge = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            FrameLayout.LayoutParams place = (FrameLayout.LayoutParams) web.getLayoutParams();
            place.setMargins(edge.left, edge.top, edge.right, edge.bottom);
            web.setLayoutParams(place);
            return WindowInsets.CONSUMED;
        });
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void setUpWeb() {
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // the photo comes back as a content:// address
        settings.setTextZoom(Math.min(settings.getTextZoom(), 115));
        settings.setUserAgentString(settings.getUserAgentString() + " CityPulseApp/1.0");
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Phone());
    }

    private static boolean ours(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) && HOST.equals(uri.getHost());
    }

    private boolean allowed(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean mayLocate() {
        return allowed(Manifest.permission.ACCESS_FINE_LOCATION) || allowed(Manifest.permission.ACCESS_COARSE_LOCATION);
    }

    private void open(Intent intent) {
        try { startActivity(intent); } catch (ActivityNotFoundException ignored) { /* no app on this phone for it */ }
    }

    private void showOffline() {
        root.removeCallbacks(tooSlow);
        failed = true;
        web.stopLoading();
        web.loadUrl(OFFLINE + "#" + getPreferences(MODE_PRIVATE).getString("lang", "en"));
    }

    private final class Pages extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (ours(uri)) return false;
            String scheme = uri.getScheme();
            if ("tel".equals(scheme)) open(new Intent(Intent.ACTION_DIAL, uri)); // opens the dialer, never calls by itself
            else if ("https".equals(scheme) || "http".equals(scheme)) open(new Intent(Intent.ACTION_VIEW, uri));
            return true;
        }

        @Override public void onPageCommitVisible(WebView view, String url) {
            if (url.startsWith(OFFLINE)) failed = false;
            if (failed) return; // Chrome's own error page, replaced by ours in a moment
            root.removeCallbacks(tooSlow);
            root.setBackgroundColor(CANVAS);
            splash.setVisibility(View.GONE);
            web.setVisibility(View.VISIBLE);
        }

        @Override public void onPageFinished(WebView view, String url) {
            if (url.startsWith(OFFLINE)) { forgetHistory = true; return; }
            if (!ours(Uri.parse(url))) return;
            if (forgetHistory) { view.clearHistory(); forgetHistory = false; }
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame()) showOffline();
        }

        @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
            if (request.isForMainFrame() && response.getStatusCode() >= 500) showOffline();
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }
    }

    private final class Phone extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest request) {
            boolean mic = false;
            for (String resource : request.getResources()) mic |= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource);
            if (!mic || !ours(request.getOrigin())) { request.deny(); return; }
            if (allowed(Manifest.permission.RECORD_AUDIO)) { grantMic(request); return; }
            micRequest = request;
            requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, ASK_MIC);
        }

        @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
            if (!ours(Uri.parse(origin))) { callback.invoke(origin, false, false); return; }
            if (mayLocate()) { callback.invoke(origin, true, false); return; }
            locationOrigin = origin;
            locationAnswer = callback;
            requestPermissions(new String[] {Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, ASK_LOCATION);
        }

        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> answer, FileChooserParams params) {
            if (photoAnswer != null) photoAnswer.onReceiveValue(null);
            photoAnswer = answer;
            PhotoProvider.file(MainActivity.this).delete();
            Intent camera = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                .putExtra(MediaStore.EXTRA_OUTPUT, PhotoProvider.URI)
                .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            camera.setClipData(android.content.ClipData.newRawUri("", PhotoProvider.URI));
            try {
                photoFromCamera = true;
                startActivityForResult(camera, PICK_PHOTO);
            } catch (ActivityNotFoundException noCamera) {
                try {
                    photoFromCamera = false;
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), PICK_PHOTO);
                } catch (ActivityNotFoundException noPicker) {
                    photoAnswer = null;
                    return false;
                }
            }
            return true;
        }

        /** Without this, a video element would show Android's grey placeholder. */
        @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
    }

    private static void grantMic(PermissionRequest request) {
        request.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (code == ASK_MIC && micRequest != null) {
            if (allowed(Manifest.permission.RECORD_AUDIO)) grantMic(micRequest); else micRequest.deny();
            micRequest = null;
        }
        if (code == ASK_LOCATION && locationAnswer != null) {
            locationAnswer.invoke(locationOrigin, mayLocate(), false);
            locationAnswer = null;
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        if (code != PICK_PHOTO || photoAnswer == null) return;
        Uri photo = null;
        if (result == RESULT_OK) photo = photoFromCamera ? (PhotoProvider.file(this).length() > 0 ? PhotoProvider.URI : null) : (data == null ? null : data.getData());
        photoAnswer.onReceiveValue(photo == null ? null : new Uri[] {photo});
        photoAnswer = null;
    }

    @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() {
        String url = web.getUrl();
        if (web.canGoBack() && url != null && !url.startsWith(OFFLINE)) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override protected void onPause() {
        // The no internet screen opens in the language the person last used.
        if (ours(web.getUrl() == null ? null : Uri.parse(web.getUrl()))) {
            web.evaluateJavascript("localStorage.getItem('cp_lang')", value ->
                getPreferences(MODE_PRIVATE).edit().putString("lang", "\"ur\"".equals(value) ? "ur" : "en").apply());
        }
        CookieManager.getInstance().flush();
        super.onPause();
    }

    @Override protected void onDestroy() {
        root.removeCallbacks(tooSlow);
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
