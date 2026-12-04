package expo.modules.motionphoto

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.Paint
import kotlin.math.abs

internal object ImageEnhancer {
  fun applyColorGrading(
    source: Bitmap,
    contrast: Float,
    saturation: Float,
    warmth: Float
  ): Bitmap {
    val noContrast = abs(contrast - 1f) < 0.01f
    val noSaturation = abs(saturation - 1f) < 0.01f
    val noWarmth = abs(warmth) < 0.01f
    if (noContrast && noSaturation && noWarmth) return source

    val matrix = ColorMatrix()

    if (!noSaturation) {
      val satMatrix = ColorMatrix()
      satMatrix.setSaturation(saturation.coerceIn(0f, 2f))
      matrix.postConcat(satMatrix)
    }

    if (!noContrast) {
      val c = contrast.coerceIn(0.5f, 1.8f)
      val t = (1f - c) * 128f
      matrix.postConcat(
        ColorMatrix(
          floatArrayOf(
            c, 0f, 0f, 0f, t,
            0f, c, 0f, 0f, t,
            0f, 0f, c, 0f, t,
            0f, 0f, 0f, 1f, 0f
          )
        )
      )
    }

    if (!noWarmth) {
      val w = warmth.coerceIn(-0.4f, 0.4f) * 35f
      matrix.postConcat(
        ColorMatrix(
          floatArrayOf(
            1f, 0f, 0f, 0f, w,
            0f, 1f, 0f, 0f, w * 0.35f,
            0f, 0f, 1f, 0f, -w,
            0f, 0f, 0f, 1f, 0f
          )
        )
      )
    }

    val output = Bitmap.createBitmap(
      source.width,
      source.height,
      source.config ?: Bitmap.Config.ARGB_8888
    )
    val canvas = Canvas(output)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
      colorFilter = ColorMatrixColorFilter(matrix)
    }
    canvas.drawBitmap(source, 0f, 0f, paint)
    return output
  }
}

