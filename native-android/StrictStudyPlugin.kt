package com.saju.apexsurge

import android.content.Intent
import android.provider.Settings
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Capacitor 8 Native Plugin bridging React's Strict Study Mode toggle
 * to Android's StrictStudyAccessibilityService.
 */
@CapacitorPlugin(name = "StrictStudyBlocker")
class StrictStudyPlugin : Plugin() {

    override fun load() {
        super.load()
        StrictStudyAccessibilityService.onDistractionBlockedListener = { reason, packageName, timestamp ->
            val payload = JSObject()
            payload.put("reason", reason)
            payload.put("packageName", packageName)
            payload.put("timestamp", timestamp)
            notifyListeners("distractionBlocked", payload)
        }
    }

    override fun handleOnDestroy() {
        StrictStudyAccessibilityService.onDistractionBlockedListener = null
        super.handleOnDestroy()
    }

    @PluginMethod
    fun enableBlocker(call: PluginCall) {
        val ctx = context
        val configData = call.data
        StrictStudyAccessibilityService.saveConfig(ctx, true, configData)

        val granted = StrictStudyAccessibilityService.isAccessibilityServiceEnabled(ctx)
        val result = JSObject()
        result.put("enabled", true)
        result.put("accessibilityGranted", granted)
        result.put("serviceRunning", StrictStudyAccessibilityService.isServiceRunning)
        result.put("blockedCount", StrictStudyAccessibilityService.getBlockedCount(ctx))
        call.resolve(result)
    }

    @PluginMethod
    fun disableBlocker(call: PluginCall) {
        val ctx = context
        StrictStudyAccessibilityService.setEnabled(ctx, false)

        val granted = StrictStudyAccessibilityService.isAccessibilityServiceEnabled(ctx)
        val result = JSObject()
        result.put("enabled", false)
        result.put("accessibilityGranted", granted)
        result.put("serviceRunning", StrictStudyAccessibilityService.isServiceRunning)
        call.resolve(result)
    }

    @PluginMethod
    fun openAccessibilitySettings(call: PluginCall) {
        try {
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            val result = JSObject()
            result.put("opened", true)
            call.resolve(result)
        } catch (ex: Exception) {
            call.reject("Unable to open Android Accessibility Settings: ${ex.message}")
        }
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        val ctx = context
        val granted = StrictStudyAccessibilityService.isAccessibilityServiceEnabled(ctx)
        val result = JSObject()
        result.put("enabled", StrictStudyAccessibilityService.isEnabled(ctx))
        result.put("accessibilityGranted", granted)
        result.put("serviceRunning", StrictStudyAccessibilityService.isServiceRunning)
        result.put("blockedCount", StrictStudyAccessibilityService.getBlockedCount(ctx))
        result.put("config", JSObject(StrictStudyAccessibilityService.getConfigJson(ctx).toString()))
        call.resolve(result)
    }
}
