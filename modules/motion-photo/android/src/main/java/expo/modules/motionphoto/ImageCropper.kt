package expo.modules.motionphoto

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import java.io.ByteArrayOutputStream
import java.io.File
import kotlin.math.abs
import kotlin.math.roundToInt

internal object ImageCropper {
  fun centerCropAndEnhance(
    photoFile: File,
    targetRatio: Double?,
    contrast: Float = 1f,
    saturation: Float = 1f,
    warmth: Float = 0f
  ): ByteArray {
    val rawBitmap = BitmapFactory.decodeFile(photoFile.absolutePath) ?: return photoFile.readBytes()
    var current = applyExifOrientation(rawBitmap, photoFile.absolutePath)
    if (current !== rawBitmap) rawBitmap.recycle()

    val ratio = targetRatio?.takeIf { it > 0.0 }
    if (ratio != null) {
      val currentRatio = current.width.toDouble() / current.height.toDouble()
      if (abs(currentRatio - ratio) > 0.01) {
        val cropW = if (currentRatio > ratio) (current.height * ratio).roundToInt().coerceIn(1, current.width) else current.width
        val cropH = if (currentRatio > ratio) current.height else (current.width / ratio).roundToInt().coerceIn(1, current.height)
        val offX = ((current.width - cropW) / 2).coerceAtLeast(0)
        val offY = ((current.height - cropH) / 2).coerceAtLeast(0)
        val cropped = Bitmap.createBitmap(current, offX, offY, cropW, cropH)
        if (cropped !== current) current.recycle()
        current = cropped
      }
    }

    val enhanced = ImageEnhancer.applyColorGrading(current, contrast, saturation, warmth)
    if (enhanced !== current) current.recycle()

    val tempOut = File.createTempFile("crop_exif_", ".jpg")
    return try {
      tempOut.outputStream().use { fos ->
        enhanced.compress(Bitmap.CompressFormat.JPEG, 98, fos)
      }
      enhanced.recycle()
      copyExifTags(photoFile.absolutePath, tempOut.absolutePath)
      tempOut.readBytes()
    } finally {
      tempOut.delete()
    }
  }

  fun centerCropJpegIfNeeded(photoFile: File, targetRatio: Double): ByteArray =
    centerCropAndEnhance(photoFile, targetRatio)

  private fun copyExifTags(srcPath: String, dstPath: String) {
    try {
      val src = ExifInterface(srcPath)
      val dst = ExifInterface(dstPath)
      val tags = arrayOf(
        ExifInterface.TAG_DATETIME, ExifInterface.TAG_MAKE, ExifInterface.TAG_MODEL,
        ExifInterface.TAG_FOCAL_LENGTH, ExifInterface.TAG_EXPOSURE_TIME,
        ExifInterface.TAG_F_NUMBER, ExifInterface.TAG_ISO_SPEED_RATINGS
      )
      for (tag in tags) {
        src.getAttribute(tag)?.let { dst.setAttribute(tag, it) }
      }
      dst.setAttribute(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL.toString())
      dst.saveAttributes()
    } catch (_: Exception) {
      // Non-fatal if EXIF cannot be copied
    }
  }

  private fun applyExifOrientation(bitmap: Bitmap, path: String): Bitmap {
    val orientation = try {
      ExifInterface(path).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)
    } catch (_: Exception) { ExifInterface.ORIENTATION_NORMAL }
    val matrix = Matrix()
    when (orientation) {
      ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
      ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
      ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.postScale(-1f, 1f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.postScale(1f, -1f)
      ExifInterface.ORIENTATION_TRANSPOSE -> { matrix.postRotate(90f); matrix.postScale(-1f, 1f) }
      ExifInterface.ORIENTATION_TRANSVERSE -> { matrix.postRotate(270f); matrix.postScale(-1f, 1f) }
      else -> return bitmap
    }
    return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
  }
}
