package com.saju.apexsurge

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import android.widget.Toast
import org.json.JSONArray
import org.json.JSONObject

/**
 * Regain-style Strict Study Blocker AccessibilityService for Apex Surge.
 *
 * Blocks:
 *  - WhatsApp (and any user-configured distracting packages)
 *  - Chrome / browser distraction URLs (social feeds, shorts, entertainment)
 *  - YouTube Shorts (reel_recycler / shorts_player views) while allowing normal study videos
 */
class StrictStudyAccessibilityService : AccessibilityService() {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var lastBlockTimestamp = 0L

    companion object {
        private const val PREFS_NAME = "apex_strict_study_prefs"
        private const val KEY_ENABLED = "enabled"
        private const val KEY_BLOCK_WHATSAPP = "blockWhatsApp"
        private const val KEY_BLOCK_CHROME = "blockChromeDistractions"
        private const val KEY_BLOCK_YT_SHORTS = "blockYouTubeShorts"
        private const val KEY_REDIRECT_TO_APP = "redirectToApp"
        private const val KEY_BLOCKED_PACKAGES = "blockedPackages"
        private const val KEY_BLOCKED_KEYWORDS = "blockedKeywords"
        private const val KEY_WHITELISTED_KEYWORDS = "whitelistedKeywords"
        private const val KEY_FOCUS_TASK_TITLE = "focusTaskTitle"
        private const val KEY_BLOCKED_COUNT = "blockedCount"
        private const val BLOCK_COOLDOWN_MS = 850L

        private val WHATSAPP_PACKAGES = setOf(
            "com.whatsapp",
            "com.whatsapp.w4b"
        )

        private val YOUTUBE_PACKAGES = setOf(
            "com.google.android.youtube",
            "app.revanced.android.youtube"
        )

        private val BROWSER_PACKAGES = setOf(
            "com.android.chrome",
            "com.chrome.beta",
            "com.chrome.dev",
            "com.chrome.canary",
            "com.brave.browser",
            "org.mozilla.firefox",
            "com.microsoft.emmx"
        )

        private val YOUTUBE_SHORTS_VIEW_IDS = listOf(
            "com.google.android.youtube:id/reel_recycler",
            "com.google.android.youtube:id/reel_watch_fragment_root",
            "com.google.android.youtube:id/reel_player_page_container",
            "com.google.android.youtube:id/shorts_player",
            "com.google.android.youtube:id/shorts_player_container",
            "com.google.android.youtube:id/reel_progress_bar"
        )

        private val DEFAULT_BLOCKED_KEYWORDS = setOf(
            "youtube.com/shorts",
            "m.youtube.com/shorts",
            "instagram.com",
            "facebook.com",
            "m.facebook.com",
            "twitter.com",
            "x.com",
            "reddit.com",
            "netflix.com",
            "hotstar.com",
            "jiocinema.com",
            "cricbuzz.com",
            "tiktok.com",
            "snapchat.com",
            "/reels/"
        )

        private val DEFAULT_WHITELISTED_KEYWORDS = setOf(
            "youtube.com/watch",
            "m.youtube.com/watch",
            "youtu.be/",
            "ssc.gov.in",
            "ssc.nic.in",
            "ncert.nic.in",
            "testbook.com",
            "oliveboard.in",
            "wikipedia.org",
            "khanacademy.org",
            "apexsurge"
        )

        @Volatile
        var isServiceRunning: Boolean = false
            private set

        @Volatile
        var onDistractionBlockedListener: ((reason: String, packageName: String, timestamp: Long) -> Unit)? = null

        fun isAccessibilityServiceEnabled(context: Context): Boolean {
            return try {
                val expectedComponent = ComponentName(context, StrictStudyAccessibilityService::class.java)
                val enabledServices = Settings.Secure.getString(
                    context.contentResolver,
                    Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
                ) ?: return false

                val splitter = TextUtils.SimpleStringSplitter(':')
                splitter.setString(enabledServices)
                while (splitter.hasNext()) {
                    val componentName = ComponentName.unflattenFromString(splitter.next())
                    if (componentName != null && componentName == expectedComponent) {
                        return true
                    }
                }
                false
            } catch (_: Exception) {
                false
            }
        }

        fun saveConfig(context: Context, enabled: Boolean, config: JSONObject?) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val editor = prefs.edit()
            editor.putBoolean(KEY_ENABLED, enabled)

            if (config != null) {
                if (config.has(KEY_BLOCK_WHATSAPP)) {
                    editor.putBoolean(KEY_BLOCK_WHATSAPP, config.optBoolean(KEY_BLOCK_WHATSAPP, true))
                }
                if (config.has(KEY_BLOCK_CHROME)) {
                    editor.putBoolean(KEY_BLOCK_CHROME, config.optBoolean(KEY_BLOCK_CHROME, true))
                }
                if (config.has(KEY_BLOCK_YT_SHORTS)) {
                    editor.putBoolean(KEY_BLOCK_YT_SHORTS, config.optBoolean(KEY_BLOCK_YT_SHORTS, true))
                }
                if (config.has(KEY_REDIRECT_TO_APP)) {
                    editor.putBoolean(KEY_REDIRECT_TO_APP, config.optBoolean(KEY_REDIRECT_TO_APP, true))
                }
                if (config.has(KEY_FOCUS_TASK_TITLE)) {
                    editor.putString(KEY_FOCUS_TASK_TITLE, config.optString(KEY_FOCUS_TASK_TITLE, ""))
                }
                if (config.has(KEY_BLOCKED_PACKAGES)) {
                    val arr = config.optJSONArray(KEY_BLOCKED_PACKAGES)
                    editor.putStringSet(KEY_BLOCKED_PACKAGES, jsonArrayToSet(arr))
                }
                if (config.has(KEY_BLOCKED_KEYWORDS)) {
                    val arr = config.optJSONArray(KEY_BLOCKED_KEYWORDS)
                    editor.putStringSet(KEY_BLOCKED_KEYWORDS, jsonArrayToSet(arr))
                }
                if (config.has(KEY_WHITELISTED_KEYWORDS)) {
                    val arr = config.optJSONArray(KEY_WHITELISTED_KEYWORDS)
                    editor.putStringSet(KEY_WHITELISTED_KEYWORDS, jsonArrayToSet(arr))
                }
            }
            editor.apply()
        }

        fun setEnabled(context: Context, enabled: Boolean) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit().putBoolean(KEY_ENABLED, enabled).apply()
        }

        fun isEnabled(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return prefs.getBoolean(KEY_ENABLED, false)
        }

        fun getBlockedCount(context: Context): Int {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return prefs.getInt(KEY_BLOCKED_COUNT, 0)
        }

        fun getConfigJson(context: Context): JSONObject {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val obj = JSONObject()
            obj.put(KEY_ENABLED, prefs.getBoolean(KEY_ENABLED, false))
            obj.put(KEY_BLOCK_WHATSAPP, prefs.getBoolean(KEY_BLOCK_WHATSAPP, true))
            obj.put(KEY_BLOCK_CHROME, prefs.getBoolean(KEY_BLOCK_CHROME, true))
            obj.put(KEY_BLOCK_YT_SHORTS, prefs.getBoolean(KEY_BLOCK_YT_SHORTS, true))
            obj.put(KEY_REDIRECT_TO_APP, prefs.getBoolean(KEY_REDIRECT_TO_APP, true))
            obj.put(KEY_FOCUS_TASK_TITLE, prefs.getString(KEY_FOCUS_TASK_TITLE, "") ?: "")
            obj.put(KEY_BLOCKED_COUNT, prefs.getInt(KEY_BLOCKED_COUNT, 0))
            return obj
        }

        private fun incrementBlockedCount(context: Context) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val current = prefs.getInt(KEY_BLOCKED_COUNT, 0)
            prefs.edit().putInt(KEY_BLOCKED_COUNT, current + 1).apply()
        }

        private fun jsonArrayToSet(array: JSONArray?): Set<String> {
            if (array == null) return emptySet()
            val out = mutableSetOf<String>()
            for (i in 0 until array.length()) {
                val value = array.optString(i, "").trim().lowercase()
                if (value.isNotEmpty()) out.add(value)
            }
            return out
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        isServiceRunning = true
        try {
            serviceInfo = serviceInfo?.apply {
                eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED or
                    AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED or
                    AccessibilityEvent.TYPE_VIEW_SCROLLED
                feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
                flags = flags or
                    AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS or
                    AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS or
                    AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS
                notificationTimeout = 120
            }
        } catch (_: Exception) {
            // Keep XML config defaults if runtime serviceInfo update fails
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null) return
        if (!isEnabled(this)) return

        val pkg = event.packageName?.toString()?.lowercase() ?: return
        if (pkg == applicationContext.packageName.lowercase()) return
        if (pkg == "com.android.systemui" || pkg.contains("inputmethod") || pkg.contains("keyboard")) return

        val now = System.currentTimeMillis()
        if (now - lastBlockTimestamp < BLOCK_COOLDOWN_MS) return

        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val blockWhatsApp = prefs.getBoolean(KEY_BLOCK_WHATSAPP, true)
        val blockChrome = prefs.getBoolean(KEY_BLOCK_CHROME, true)
        val blockYtShorts = prefs.getBoolean(KEY_BLOCK_YT_SHORTS, true)
        val redirectToApp = prefs.getBoolean(KEY_REDIRECT_TO_APP, true)
        val extraBlockedPackages = prefs.getStringSet(KEY_BLOCKED_PACKAGES, emptySet()) ?: emptySet()

        // 1. Block WhatsApp and any explicitly blocked distraction apps
        if ((blockWhatsApp && pkg in WHATSAPP_PACKAGES) || pkg in extraBlockedPackages) {
            triggerBlock(
                reason = if (pkg in WHATSAPP_PACKAGES) "whatsapp_blocked" else "app_blocked",
                packageName = pkg,
                message = "Apex Surge Strict Mode: Distraction app blocked! Stay focused.",
                bringAppToFront = redirectToApp
            )
            return
        }

        // 2. Block YouTube Shorts while still allowing normal whitelisted study videos
        if (blockYtShorts && pkg in YOUTUBE_PACKAGES) {
            val root = rootInActiveWindow ?: return
            if (isYouTubeShortsActive(root)) {
                triggerBlock(
                    reason = "youtube_shorts_blocked",
                    packageName = pkg,
                    message = "Apex Surge Strict Mode: YouTube Shorts blocked! Study videos remain allowed.",
                    bringAppToFront = false
                )
            }
            return
        }

        // 3. Block Chrome / browser distractions while keeping study domains allowed
        if (blockChrome && pkg in BROWSER_PACKAGES) {
            val root = rootInActiveWindow ?: return
            val urlText = extractBrowserUrl(root, pkg) ?: return
            val lowerUrl = urlText.lowercase()

            val customWhitelist = prefs.getStringSet(KEY_WHITELISTED_KEYWORDS, emptySet()) ?: emptySet()
            val allWhitelisted = DEFAULT_WHITELISTED_KEYWORDS + customWhitelist
            val isExplicitlyShorts = lowerUrl.contains("/shorts") || lowerUrl.contains("/reels")

            if (!isExplicitlyShorts && allWhitelisted.any { lowerUrl.contains(it) }) {
                return
            }

            val customBlocked = prefs.getStringSet(KEY_BLOCKED_KEYWORDS, emptySet()) ?: emptySet()
            val allBlocked = DEFAULT_BLOCKED_KEYWORDS + customBlocked
            if (allBlocked.any { lowerUrl.contains(it) }) {
                triggerBlock(
                    reason = "chrome_distraction_blocked",
                    packageName = pkg,
                    message = "Apex Surge Strict Mode: Distracting site blocked! Return to study.",
                    bringAppToFront = redirectToApp
                )
            }
        }
    }

    override fun onInterrupt() {
        // Required override
    }

    override fun onDestroy() {
        isServiceRunning = false
        super.onDestroy()
    }

    private fun isYouTubeShortsActive(root: AccessibilityNodeInfo): Boolean {
        // Fast path: check canonical YouTube Shorts view resource IDs
        for (viewId in YOUTUBE_SHORTS_VIEW_IDS) {
            try {
                val matches = root.findAccessibilityNodeInfosByViewId(viewId)
                if (!matches.isNullOrEmpty()) {
                    for (node in matches) {
                        if (node.isVisibleToUser) return true
                    }
                }
            } catch (_: Exception) {
                // Ignore and continue checking
            }
        }

        // Fallback shallow DFS for obfuscated / variant Shorts container IDs
        return containsShortsNode(root, 0)
    }

    private fun containsShortsNode(node: AccessibilityNodeInfo?, depth: Int): Boolean {
        if (node == null || depth > 14) return false
        val id = node.viewIdResourceName?.lowercase()
        if (id != null && node.isVisibleToUser) {
            if (id.contains("reel_recycler") ||
                id.contains("shorts_player") ||
                id.contains("reel_watch_fragment") ||
                id.contains("reel_player_page")
            ) {
                return true
            }
        }
        val childCount = node.childCount
        for (i in 0 until childCount) {
            val child = node.getChild(i) ?: continue
            if (containsShortsNode(child, depth + 1)) {
                return true
            }
        }
        return false
    }

    private fun extractBrowserUrl(root: AccessibilityNodeInfo, pkg: String): String? {
        val candidateIds = listOf(
            "$pkg:id/url_bar",
            "com.android.chrome:id/url_bar",
            "$pkg:id/mozac_browser_toolbar_url_view",
            "$pkg:id/location_bar_edit_text",
            "$pkg:id/search_box_text"
        )
        for (id in candidateIds) {
            try {
                val nodes = root.findAccessibilityNodeInfosByViewId(id)
                if (!nodes.isNullOrEmpty()) {
                    val text = nodes[0].text?.toString()?.trim()
                    if (!text.isNullOrEmpty()) return text
                }
            } catch (_: Exception) {
                // Continue checking fallback IDs
            }
        }
        return null
    }

    private fun triggerBlock(
        reason: String,
        packageName: String,
        message: String,
        bringAppToFront: Boolean
    ) {
        val now = System.currentTimeMillis()
        lastBlockTimestamp = now
        incrementBlockedCount(this)

        // Immediately exit the distracting screen / Shorts reel
        performGlobalAction(GLOBAL_ACTION_BACK)

        if (bringAppToFront) {
            mainHandler.postDelayed({
                try {
                    val launchIntent = packageManager.getLaunchIntentForPackage(applicationContext.packageName)
                    if (launchIntent != null) {
                        launchIntent.addFlags(
                            Intent.FLAG_ACTIVITY_NEW_TASK or
                                Intent.FLAG_ACTIVITY_SINGLE_TOP or
                                Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
                        )
                        launchIntent.putExtra("strict_study_block_reason", reason)
                        startActivity(launchIntent)
                    } else {
                        performGlobalAction(GLOBAL_ACTION_HOME)
                    }
                } catch (_: Exception) {
                    performGlobalAction(GLOBAL_ACTION_HOME)
                }
            }, 120L)
        }

        mainHandler.post {
            try {
                Toast.makeText(applicationContext, message, Toast.LENGTH_SHORT).show()
            } catch (_: Exception) {
            }
        }

        try {
            onDistractionBlockedListener?.invoke(reason, packageName, now)
        } catch (_: Exception) {
        }
    }
}
