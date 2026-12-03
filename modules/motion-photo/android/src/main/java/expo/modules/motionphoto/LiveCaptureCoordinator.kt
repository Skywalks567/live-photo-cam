package expo.modules.motionphoto

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.video.FileOutputOptions
import androidx.camera.video.Recording
import androidx.camera.video.VideoRecordEvent
import androidx.core.content.ContextCompat
import expo.modules.kotlin.Promise
import java.io.File
import java.util.concurrent.Executors

internal object LiveCaptureCoordinator {
  private val ioExecutor = Executors.newSingleThreadExecutor()
  private val mainHandler = Handler(Looper.getMainLooper())

  @SuppressLint("MissingPermission")
  fun captureSimultaneous(
    context: Context,
    session: BoundCameraSession,
    durationMs: Long,
    outputPhotoFile: File,
    outputVideoFile: File,
    promise: Promise
  ) {
    outputPhotoFile.parentFile?.mkdirs()
    outputVideoFile.parentFile?.mkdirs()

    val tempPhotoFile = File(context.cacheDir, "camx_snap_${System.currentTimeMillis()}.jpg")
    var photoDone = false
    var videoDone = false
    var failed = false
    var activeRecording: Recording? = null

    fun tryFinalize() {
      if (failed || !photoDone || !videoDone) return
      ioExecutor.execute {
        try {
          val ratio = VideoFrameExtractor.readVideoAspectRatio(outputVideoFile)
          val jpegBytes = if (ratio != null && ratio > 0.0) {
            ImageCropper.centerCropJpegIfNeeded(tempPhotoFile, ratio)
          } else {
            tempPhotoFile.readBytes()
          }
          val result = JpegXmpInjector.writeMotionPhotoFile(
            jpegBytes = jpegBytes,
            videoFile = outputVideoFile,
            outputFile = outputPhotoFile,
            presentationTimestampUs = 250_000L
          ).toMutableMap()
          result["videoUri"] = Uri.fromFile(outputVideoFile).toString()
          tempPhotoFile.delete()
          promise.resolve(result)
        } catch (t: Throwable) {
          tempPhotoFile.delete()
          promise.reject("ERR_PACKAGE", t.message ?: "Failed to package Motion Photo", t)
        }
      }
    }

    val outputOptions = FileOutputOptions.Builder(outputVideoFile).build()
    val pending = session.videoCapture.output.prepareRecording(context, outputOptions).apply {
      val hasAudio = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
        PackageManager.PERMISSION_GRANTED
      if (hasAudio) withAudioEnabled()
    }

    activeRecording = pending.start(ContextCompat.getMainExecutor(context)) { event ->
      if (event is VideoRecordEvent.Finalize) {
        if (event.hasError() && !failed) {
          failed = true
          tempPhotoFile.delete()
          promise.reject("ERR_VIDEO", "Video recording error (${event.error})", event.cause)
        } else {
          videoDone = true
          tryFinalize()
        }
      }
    }

    mainHandler.postDelayed({
      if (failed) return@postDelayed
      val photoOptions = ImageCapture.OutputFileOptions.Builder(tempPhotoFile).build()
      session.imageCapture.takePicture(
        photoOptions,
        ContextCompat.getMainExecutor(context),
        object : ImageCapture.OnImageSavedCallback {
          override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
            photoDone = true
            tryFinalize()
          }

          override fun onError(exception: ImageCaptureException) {
            if (!failed) {
              failed = true
              activeRecording?.stop()
              promise.reject("ERR_PHOTO", exception.message ?: "Photo capture failed", exception)
            }
          }
        }
      )
    }, 250L)

    mainHandler.postDelayed({
      activeRecording?.stop()
    }, durationMs.coerceIn(800L, 5000L))
  }
}

