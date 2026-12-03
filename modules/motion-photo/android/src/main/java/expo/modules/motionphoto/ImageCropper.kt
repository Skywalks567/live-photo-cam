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
  fun centerCropJpegIfNeeded(photoFile: File, targetRatio: Double): ByteArray {
    val bitmap = BitmapFactory.decodeFile(photoFile.absolutePath)
      ?: return photoFile.readBytes()

    val oriented = applyExifOrientation(bitmap, photoFile.absolutePath)
    if (oriented !== bitmap) bitmap.recycle()

    val width = oriented.width
    val height = oriented.height
    val currentRatio = width.toDouble() / height.toDouble()

    if (abs(currentRatio - targetRatio) <= 0.01) {
      oriented.recycle()
      return photoFile.readBytes()
    }

    val cropWidth = if (currentRatio > targetRatio) {
      (height * targetRatio).roundToInt().coerceIn(1, width)
    } else {
      width
    }
    val cropHeight = if (currentRatio > targetRatio) {
      height
    } else {
      (width / targetRatio).roundToInt().coerceIn(1, height)
    }

    val offsetX = ((width - cropWidth) / 2).coerceAtLeast(0)
    val offsetY = ((height - cropHeight) / 2).coerceAtLeast(0)
    val cropped = Bitmap.createBitmap(oriented, offsetX, offsetY, cropWidth, cropHeight)
    if (cropped !== oriented) oriented.recycle()

    return ByteArrayOutputStream().use { baos ->
      cropped.compress(Bitmap.CompressFormat.JPEG, 95, baos)
      cropped.recycle()
      baos.toByteArray()
    }
  }

  private fun applyExifOrientation(bitmap: Bitmap, path: String): Bitmap {
    val orientation = try {
      ExifInterface(path).getAttributeInt(
        ExifInterface.TAG_ORIENTATION,
        ExifInterface.ORIENTATION_NORMAL
      )
    } catch (_: Exception) {
      ExifInterface.ORIENTATION_NORMAL
    }

    val matrix = Matrix()
    when (orientation) {
      ExifInterface.ORIENTATION_ROTATE_90 -> matrix.postRotate(90f)
      ExifInterface.ORIENTATION_ROTATE_180 -> matrix.postRotate(180f)
      ExifInterface.ORIENTATION_ROTATE_270 -> matrix.postRotate(270f)
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.postScale(-1f, 1f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> matrix.postScale(1f, -1f)
      ExifInterface.ORIENTATION_TRANSPOSE -> {
        matrix.postRotate(90f)
        matrix.postScale(-1f, 1f)
      }
      ExifInterface.ORIENTATION_TRANSVERSE -> {
        matrix.postRotate(270f)
        matrix.postScale(-1f, 1f)
      }
      else -> return bitmap
    }

    return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
  }
}

