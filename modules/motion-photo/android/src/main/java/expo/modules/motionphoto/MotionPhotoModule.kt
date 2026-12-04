package expo.modules.motionphoto

import android.app.Activity
import android.net.Uri
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.File

class CreateMotionPhotoOptions : Record {
  @Field val presentationTimestampUs: Long = 500_000L
  @Field val matchVideoAspectRatio: Boolean = false
}

class MotionPhotoModule : Module() {
  private var pendingTrashPromise: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("MotionPhoto")

    OnActivityResult { _, payload ->
      if (payload.requestCode == MediaTrashHelper.TRASH_REQUEST_CODE) {
        pendingTrashPromise?.resolve(payload.resultCode == Activity.RESULT_OK)
        pendingTrashPromise = null
      }
    }

    AsyncFunction("trashMediaAssetsAsync") { assetUris: List<String>, promise: Promise ->
      val ctx = appContext.reactContext
        ?: return@AsyncFunction promise.reject("ERR_NO_CONTEXT", "React context unavailable", null)
      MediaTrashHelper.requestTrash(ctx, appContext.currentActivity, assetUris, promise) { pendingTrashPromise = it }
    }

    AsyncFunction("createMotionPhotoAsync") {
        photoUri: String, videoUri: String, outputUri: String, options: CreateMotionPhotoOptions? ->
      val opts = options ?: CreateMotionPhotoOptions()
      val photoFile = resolveExistingFile(photoUri, "photoUri")
      val videoFile = resolveExistingFile(videoUri, "videoUri")
      val ratio = if (opts.matchVideoAspectRatio) VideoFrameExtractor.readVideoAspectRatio(videoFile) else null
      val rawBytes = ImageCropper.centerCropAndEnhance(photoFile, ratio)
      return@AsyncFunction JpegXmpInjector.writeMotionPhotoFile(
        rawBytes, videoFile, resolveFile(outputUri, "outputUri"), opts.presentationTimestampUs
      )
    }

    AsyncFunction("createMotionPhotoFromVideoAsync") {
        videoUri: String, outputUri: String, options: CreateMotionPhotoOptions? ->
      val opts = options ?: CreateMotionPhotoOptions()
      val videoFile = resolveExistingFile(videoUri, "videoUri")
      val extracted = VideoFrameExtractor.extractFrameFromVideo(videoFile, opts.presentationTimestampUs)
      return@AsyncFunction JpegXmpInjector.writeMotionPhotoFile(
        extracted.jpegBytes, videoFile, resolveFile(outputUri, "outputUri"), extracted.actualTimestampUs
      )
    }
  }

  private fun resolveExistingFile(uriString: String, label: String): File {
    val file = resolveFile(uriString, label)
    if (!file.exists() || !file.isFile) throw IllegalArgumentException("File not found for $label: ${file.path}")
    return file
  }

  private fun resolveFile(uriString: String, label: String): File {
    val path = (if (uriString.startsWith("file://")) Uri.parse(uriString).path else uriString)
      ?: throw IllegalArgumentException("Invalid $label: $uriString")
    return File(path)
  }
}
