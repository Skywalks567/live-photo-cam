package expo.modules.motionphoto

import android.app.Activity
import android.content.Context
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import expo.modules.kotlin.Promise

internal object MediaTrashHelper {
  const val TRASH_REQUEST_CODE = 9042

  fun requestTrash(
    context: Context,
    activity: Activity?,
    assetUris: List<String>,
    promise: Promise,
    onPendingPromise: (Promise) -> Unit
  ) {
    val parsedUris = assetUris.mapNotNull { raw ->
      try {
        Uri.parse(raw)
      } catch (_: Exception) {
        null
      }
    }

    if (parsedUris.isEmpty()) {
      promise.resolve(false)
      return
    }

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      if (activity == null) {
        promise.reject("ERR_NO_ACTIVITY", "Current activity is unavailable for trash request", null)
        return
      }
      val pendingIntent = MediaStore.createTrashRequest(context.contentResolver, parsedUris, true)
      onPendingPromise(promise)
      activity.startIntentSenderForResult(
        pendingIntent.intentSender,
        TRASH_REQUEST_CODE,
        null,
        0,
        0,
        0
      )
    } else {
      var deleted = 0
      for (uri in parsedUris) {
        deleted += context.contentResolver.delete(uri, null, null)
      }
      promise.resolve(deleted > 0)
    }
  }
}

