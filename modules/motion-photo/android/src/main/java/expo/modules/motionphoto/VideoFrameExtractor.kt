package expo.modules.motionphoto

import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream

internal data class ExtractedFrame(
  val jpegBytes: ByteArray,
  val actualTimestampUs: Long
)

internal object VideoFrameExtractor {
  fun readVideoAspectRatio(videoFile: File): Double? {
    val retriever = MediaMetadataRetriever()
    return try {
      FileInputStream(videoFile).use { retriever.setDataSource(it.fd) }
      val width = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull()
      val height = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull()
      val rotation = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
      if (width == null || height == null || width <= 0 || height <= 0) {
        null
      } else if (rotation == 90 || rotation == 270) {
        height.toDouble() / width.toDouble()
      } else {
        width.toDouble() / height.toDouble()
      }
    } catch (_: Exception) {
      null
    } finally {
      retriever.release()
    }
  }

  fun extractFrameFromVideo(videoFile: File, requestedTimestampUs: Long): ExtractedFrame {
    val retriever = MediaMetadataRetriever()
    return try {
      FileInputStream(videoFile).use { retriever.setDataSource(it.fd) }
      val durationMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
        ?.toLongOrNull() ?: 1000L
      val durationUs = (durationMs * 1000L).coerceAtLeast(0L)
      val targetUs = if (durationUs > 0L) requestedTimestampUs.coerceIn(0L, durationUs) else 0L

      val bitmap = retriever.getFrameAtTime(targetUs, MediaMetadataRetriever.OPTION_CLOSEST)
        ?: retriever.getFrameAtTime(targetUs, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
        ?: retriever.getFrameAtTime(0L, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
        ?: throw IllegalStateException("Failed to extract frame from video: ${videoFile.absolutePath}")

      val jpegBytes = ByteArrayOutputStream().use { baos ->
        bitmap.compress(Bitmap.CompressFormat.JPEG, 95, baos)
        bitmap.recycle()
        baos.toByteArray()
      }
      ExtractedFrame(jpegBytes = jpegBytes, actualTimestampUs = targetUs)
    } finally {
      retriever.release()
    }
  }
}

