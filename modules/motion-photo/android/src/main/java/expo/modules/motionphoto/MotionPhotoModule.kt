package expo.modules.motionphoto

import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.File

class CreateMotionPhotoOptions : Record {
  @Field
  val presentationTimestampUs: Long = 500_000L

  @Field
  val matchVideoAspectRatio: Boolean = false
}

class MotionPhotoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("MotionPhoto")

    AsyncFunction("createMotionPhotoAsync") {
        photoUri: String,
        videoUri: String,
        outputUri: String,
        options: CreateMotionPhotoOptions? ->
      val opts = options ?: CreateMotionPhotoOptions()
      val photoFile = resolveExistingFile(photoUri, "photoUri")
      val videoFile = resolveExistingFile(videoUri, "videoUri")
      val outputFile = resolveOutputFile(outputUri)

      val rawJpegBytes = if (opts.matchVideoAspectRatio) {
        val ratio = VideoFrameExtractor.readVideoAspectRatio(videoFile)
        if (ratio != null && ratio > 0.0) {
          ImageCropper.centerCropJpegIfNeeded(photoFile, ratio)
        } else {
          photoFile.readBytes()
        }
      } else {
        photoFile.readBytes()
      }

      return@AsyncFunction JpegXmpInjector.writeMotionPhotoFile(
        jpegBytes = rawJpegBytes,
        videoFile = videoFile,
        outputFile = outputFile,
        presentationTimestampUs = opts.presentationTimestampUs
      )
    }

    AsyncFunction("createMotionPhotoFromVideoAsync") {
        videoUri: String,
        outputUri: String,
        options: CreateMotionPhotoOptions? ->
      val opts = options ?: CreateMotionPhotoOptions()
      val videoFile = resolveExistingFile(videoUri, "videoUri")
      val outputFile = resolveOutputFile(outputUri)
      val extracted = VideoFrameExtractor.extractFrameFromVideo(videoFile, opts.presentationTimestampUs)

      return@AsyncFunction JpegXmpInjector.writeMotionPhotoFile(
        jpegBytes = extracted.jpegBytes,
        videoFile = videoFile,
        outputFile = outputFile,
        presentationTimestampUs = extracted.actualTimestampUs
      )
    }
  }

  private fun resolveExistingFile(uriString: String, label: String): File {
    val path = if (uriString.startsWith("file://")) Uri.parse(uriString).path else uriString
      ?: throw IllegalArgumentException("Invalid $label: $uriString")
    val file = File(path)
    if (!file.exists() || !file.isFile) {
      throw IllegalArgumentException("File not found for $label: $path")
    }
    return file
  }

  private fun resolveOutputFile(uriString: String): File {
    val path = if (uriString.startsWith("file://")) Uri.parse(uriString).path else uriString
      ?: throw IllegalArgumentException("Invalid outputUri: $uriString")
    return File(path)
  }
}
