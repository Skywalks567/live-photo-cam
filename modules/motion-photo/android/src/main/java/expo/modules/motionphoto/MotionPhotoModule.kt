package expo.modules.motionphoto

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.media.MediaMetadataRetriever
import android.net.Uri
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import kotlin.math.abs
import kotlin.math.roundToInt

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
        val videoRatio = readVideoAspectRatio(videoFile)
        if (videoRatio != null && videoRatio > 0.0) {
          centerCropJpegIfNeeded(photoFile, videoRatio)
        } else {
          photoFile.readBytes()
        }
      } else {
        photoFile.readBytes()
      }

      val videoBytes = videoFile.length()
      return@AsyncFunction writeMotionPhotoFile(
        jpegBytes = rawJpegBytes,
        videoFile = videoFile,
        outputFile = outputFile,
        presentationTimestampUs = opts.presentationTimestampUs,
        videoBytes = videoBytes
      )
    }

    AsyncFunction("createMotionPhotoFromVideoAsync") {
        videoUri: String,
        outputUri: String,
        options: CreateMotionPhotoOptions? ->
      val opts = options ?: CreateMotionPhotoOptions()
      val videoFile = resolveExistingFile(videoUri, "videoUri")
      val outputFile = resolveOutputFile(outputUri)

      val extracted = extractFrameFromVideo(videoFile, opts.presentationTimestampUs)
      val videoBytes = videoFile.length()

      return@AsyncFunction writeMotionPhotoFile(
        jpegBytes = extracted.jpegBytes,
        videoFile = videoFile,
        outputFile = outputFile,
        presentationTimestampUs = extracted.actualTimestampUs,
        videoBytes = videoBytes
      )
    }
  }

  private data class ExtractedFrame(
    val jpegBytes: ByteArray,
    val actualTimestampUs: Long
  )

  private fun writeMotionPhotoFile(
    jpegBytes: ByteArray,
    videoFile: File,
    outputFile: File,
    presentationTimestampUs: Long,
    videoBytes: Long
  ): Map<String, Any> {
    val xmpXml = buildMotionPhotoXmp(
      videoByteLength = videoBytes,
      presentationTimestampUs = presentationTimestampUs
    )
    val jpegWithXmp = injectXmpIntoJpeg(jpegBytes, xmpXml)

    outputFile.parentFile?.mkdirs()
    BufferedOutputStream(FileOutputStream(outputFile), 64 * 1024).use { out ->
      out.write(jpegWithXmp)
      BufferedInputStream(FileInputStream(videoFile), 64 * 1024).use { videoIn ->
        val buffer = ByteArray(64 * 1024)
        while (true) {
          val read = videoIn.read(buffer)
          if (read <= 0) break
          out.write(buffer, 0, read)
        }
      }
      out.flush()
    }

    return mapOf(
      "uri" to Uri.fromFile(outputFile).toString(),
      "totalBytes" to outputFile.length(),
      "videoBytes" to videoBytes
    )
  }

  private fun extractFrameFromVideo(
    videoFile: File,
    requestedTimestampUs: Long
  ): ExtractedFrame {
    val retriever = MediaMetadataRetriever()
    return try {
      retriever.setDataSource(videoFile.absolutePath)
      val durationMs = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
        ?.toLongOrNull() ?: 1000L
      val durationUs = (durationMs * 1000L).coerceAtLeast(0L)
      val targetUs = if (durationUs > 0L) {
        requestedTimestampUs.coerceIn(0L, durationUs)
      } else {
        0L
      }

      val bitmap = retriever.getFrameAtTime(targetUs, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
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

  private fun resolveExistingFile(uriString: String, label: String): File {
    val path = if (uriString.startsWith("file://")) {
      Uri.parse(uriString).path
    } else {
      uriString
    } ?: throw IllegalArgumentException("Invalid $label: $uriString")

    val file = File(path)
    if (!file.exists() || !file.isFile) {
      throw IllegalArgumentException("File not found for $label: $path")
    }
    return file
  }

  private fun resolveOutputFile(uriString: String): File {
    val path = if (uriString.startsWith("file://")) {
      Uri.parse(uriString).path
    } else {
      uriString
    } ?: throw IllegalArgumentException("Invalid outputUri: $uriString")

    return File(path)
  }

  private fun readVideoAspectRatio(videoFile: File): Double? {
    val retriever = MediaMetadataRetriever()
    return try {
      retriever.setDataSource(videoFile.absolutePath)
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

  private fun centerCropJpegIfNeeded(photoFile: File, targetRatio: Double): ByteArray {
    val bitmap = BitmapFactory.decodeFile(photoFile.absolutePath)
      ?: return photoFile.readBytes()

    val orientedBitmap = applyExifOrientation(bitmap, photoFile.absolutePath)
    if (orientedBitmap !== bitmap) {
      bitmap.recycle()
    }

    val width = orientedBitmap.width
    val height = orientedBitmap.height
    val currentRatio = width.toDouble() / height.toDouble()

    // Skip re-encoding if aspect ratios already match within 1%.
    if (abs(currentRatio - targetRatio) <= 0.01) {
      orientedBitmap.recycle()
      return photoFile.readBytes()
    }

    val cropWidth: Int
    val cropHeight: Int
    if (currentRatio > targetRatio) {
      cropHeight = height
      cropWidth = (height * targetRatio).roundToInt().coerceIn(1, width)
    } else {
      cropWidth = width
      cropHeight = (width / targetRatio).roundToInt().coerceIn(1, height)
    }

    val offsetX = ((width - cropWidth) / 2).coerceAtLeast(0)
    val offsetY = ((height - cropHeight) / 2).coerceAtLeast(0)
    val cropped = Bitmap.createBitmap(orientedBitmap, offsetX, offsetY, cropWidth, cropHeight)
    if (cropped !== orientedBitmap) {
      orientedBitmap.recycle()
    }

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

  private fun buildMotionPhotoXmp(
    videoByteLength: Long,
    presentationTimestampUs: Long
  ): String {
    return """
      <x:xmpmeta xmlns:x="adobe:ns:meta/">
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
          <rdf:Description rdf:about=""
            xmlns:GCamera="http://ns.google.com/photos/1.0/camera/"
            xmlns:Container="http://ns.google.com/photos/1.0/container/"
            xmlns:Item="http://ns.google.com/photos/1.0/container/item/"
            GCamera:MotionPhoto="1"
            GCamera:MotionPhotoVersion="1"
            GCamera:MotionPhotoPresentationTimestampUs="$presentationTimestampUs">
            <Container:Directory>
              <rdf:Seq>
                <rdf:li rdf:parseType="Resource">
                  <Container:Item
                    Item:Mime="image/jpeg"
                    Item:Semantic="Primary"
                    Item:Length="0"
                    Item:Padding="0"/>
                </rdf:li>
                <rdf:li rdf:parseType="Resource">
                  <Container:Item
                    Item:Mime="video/mp4"
                    Item:Semantic="MotionPhoto"
                    Item:Length="$videoByteLength"
                    Item:Padding="0"/>
                </rdf:li>
              </rdf:Seq>
            </Container:Directory>
          </rdf:Description>
        </rdf:RDF>
      </x:xmpmeta>
    """.trimIndent()
  }

  private fun injectXmpIntoJpeg(jpegBytes: ByteArray, xmpXml: String): ByteArray {
    if (jpegBytes.size < 4 || jpegBytes[0] != 0xFF.toByte() || jpegBytes[1] != 0xD8.toByte()) {
      throw IllegalArgumentException("Input photo is not a valid JPEG file")
    }

    val xmpHeader = "http://ns.adobe.com/xap/1.0/\u0000".toByteArray(Charsets.US_ASCII)
    val xmpBody = xmpXml.toByteArray(Charsets.UTF_8)
    val xmpSegmentLength = 2 + xmpHeader.size + xmpBody.size
    require(xmpSegmentLength <= 0xFFFF) { "XMP payload exceeds 64KB JPEG APP1 limit" }

    val out = ByteArrayOutputStream(jpegBytes.size + xmpSegmentLength + 4)
    // Write JPEG SOI marker (0xFF 0xD8)
    out.write(0xFF)
    out.write(0xD8)

    var pos = 2
    var xmpInserted = false

    while (pos + 1 < jpegBytes.size) {
      if (jpegBytes[pos] != 0xFF.toByte()) {
        break
      }

      // Skip padding 0xFF bytes
      while (pos < jpegBytes.size && jpegBytes[pos] == 0xFF.toByte()) {
        pos++
      }
      if (pos >= jpegBytes.size) break

      val marker = jpegBytes[pos].toInt() and 0xFF
      pos++

      // Start of Scan (0xDA) or EOI (0xD9): insert XMP if not yet inserted, then copy remaining bytes
      if (marker == 0xDA || marker == 0xD9) {
        if (!xmpInserted) {
          writeXmpApp1Segment(out, xmpSegmentLength, xmpHeader, xmpBody)
          xmpInserted = true
        }
        out.write(0xFF)
        out.write(marker)
        out.write(jpegBytes, pos, jpegBytes.size - pos)
        return out.toByteArray()
      }

      // Standalone markers without length
      if (marker in 0xD0..0xD7 || marker == 0x01 || marker == 0x00) {
        out.write(0xFF)
        out.write(marker)
        continue
      }

      if (pos + 1 >= jpegBytes.size) break
      val segLen = ((jpegBytes[pos].toInt() and 0xFF) shl 8) or (jpegBytes[pos + 1].toInt() and 0xFF)
      if (segLen < 2 || pos + segLen > jpegBytes.size) {
        break
      }

      val isExistingXmp = marker == 0xE1 && segLen >= 2 + xmpHeader.size &&
        jpegBytes.copyOfRange(pos + 2, pos + 2 + xmpHeader.size).contentEquals(xmpHeader)

      if (!isExistingXmp) {
        out.write(0xFF)
        out.write(marker)
        out.write(jpegBytes, pos, segLen)
      }

      // Insert XMP right after APP0 (0xE0) or EXIF APP1 (0xE1)
      if (!xmpInserted && (marker == 0xE0 || (marker == 0xE1 && !isExistingXmp))) {
        writeXmpApp1Segment(out, xmpSegmentLength, xmpHeader, xmpBody)
        xmpInserted = true
      }

      pos += segLen
    }

    if (!xmpInserted) {
      writeXmpApp1Segment(out, xmpSegmentLength, xmpHeader, xmpBody)
    }
    if (pos < jpegBytes.size) {
      out.write(jpegBytes, pos, jpegBytes.size - pos)
    }
    return out.toByteArray()
  }

  private fun writeXmpApp1Segment(
    out: ByteArrayOutputStream,
    segmentLength: Int,
    header: ByteArray,
    body: ByteArray
  ) {
    out.write(0xFF)
    out.write(0xE1)
    out.write((segmentLength shr 8) and 0xFF)
    out.write(segmentLength and 0xFF)
    out.write(header)
    out.write(body)
  }
}

