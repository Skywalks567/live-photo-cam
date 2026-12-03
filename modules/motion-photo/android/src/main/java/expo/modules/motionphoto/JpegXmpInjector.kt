package expo.modules.motionphoto

import android.net.Uri
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

internal object JpegXmpInjector {
  private val xmpHeader = "http://ns.adobe.com/xap/1.0/\u0000".toByteArray(Charsets.US_ASCII)

  fun writeMotionPhotoFile(
    jpegBytes: ByteArray,
    videoFile: File,
    outputFile: File,
    presentationTimestampUs: Long
  ): Map<String, Any> {
    val videoBytes = videoFile.length()
    val xmpXml = buildMotionPhotoXmp(videoBytes, presentationTimestampUs)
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

  private fun buildMotionPhotoXmp(videoByteLength: Long, presentationTimestampUs: Long): String {
    return """
      <x:xmpmeta xmlns:x="adobe:ns:meta/">
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
          <rdf:Description rdf:about=""
            xmlns:GCamera="http://ns.google.com/photos/1.0/camera/"
            xmlns:Container="http://ns.google.com/photos/1.0/container/"
            xmlns:Item="http://ns.google.com/photos/1.0/container/item/"
            GCamera:MotionPhoto="1" GCamera:MotionPhotoVersion="1"
            GCamera:MotionPhotoPresentationTimestampUs="$presentationTimestampUs">
            <Container:Directory><rdf:Seq>
              <rdf:li rdf:parseType="Resource"><Container:Item Item:Mime="image/jpeg" Item:Semantic="Primary" Item:Length="0" Item:Padding="0"/></rdf:li>
              <rdf:li rdf:parseType="Resource"><Container:Item Item:Mime="video/mp4" Item:Semantic="MotionPhoto" Item:Length="$videoByteLength" Item:Padding="0"/></rdf:li>
            </rdf:Seq></Container:Directory>
          </rdf:Description>
        </rdf:RDF>
      </x:xmpmeta>
    """.trimIndent()
  }

  private fun injectXmpIntoJpeg(jpegBytes: ByteArray, xmpXml: String): ByteArray {
    if (jpegBytes.size < 4 || jpegBytes[0] != 0xFF.toByte() || jpegBytes[1] != 0xD8.toByte()) {
      throw IllegalArgumentException("Input photo is not a valid JPEG file")
    }

    val xmpBody = xmpXml.toByteArray(Charsets.UTF_8)
    val segmentLength = 2 + xmpHeader.size + xmpBody.size
    require(segmentLength <= 0xFFFF) { "XMP payload exceeds 64KB JPEG APP1 limit" }

    val out = ByteArrayOutputStream(jpegBytes.size + segmentLength + 4)
    out.write(0xFF)
    out.write(0xD8)

    var pos = 2
    var inserted = false

    while (pos + 1 < jpegBytes.size && jpegBytes[pos] == 0xFF.toByte()) {
      while (pos < jpegBytes.size && jpegBytes[pos] == 0xFF.toByte()) pos++
      if (pos >= jpegBytes.size) break

      val marker = jpegBytes[pos++].toInt() and 0xFF
      if (marker == 0xDA || marker == 0xD9) {
        if (!inserted) writeApp1(out, segmentLength, xmpBody)
        out.write(0xFF); out.write(marker)
        out.write(jpegBytes, pos, jpegBytes.size - pos)
        return out.toByteArray()
      }
      if (marker in 0xD0..0xD7 || marker == 0x01 || marker == 0x00) {
        out.write(0xFF); out.write(marker)
        continue
      }
      if (pos + 1 >= jpegBytes.size) break
      val segLen = ((jpegBytes[pos].toInt() and 0xFF) shl 8) or (jpegBytes[pos + 1].toInt() and 0xFF)
      if (segLen < 2 || pos + segLen > jpegBytes.size) break
      val isOldXmp = marker == 0xE1 && segLen >= 2 + xmpHeader.size &&
        jpegBytes.copyOfRange(pos + 2, pos + 2 + xmpHeader.size).contentEquals(xmpHeader)
      if (!isOldXmp) { out.write(0xFF); out.write(marker); out.write(jpegBytes, pos, segLen) }
      if (!inserted && (marker == 0xE0 || (marker == 0xE1 && !isOldXmp))) {
        writeApp1(out, segmentLength, xmpBody); inserted = true
      }
      pos += segLen
    }

    if (!inserted) writeApp1(out, segmentLength, xmpBody)
    if (pos < jpegBytes.size) out.write(jpegBytes, pos, jpegBytes.size - pos)
    return out.toByteArray()
  }

  private fun writeApp1(out: ByteArrayOutputStream, len: Int, body: ByteArray) {
    out.write(0xFF); out.write(0xE1)
    out.write((len shr 8) and 0xFF); out.write(len and 0xFF)
    out.write(xmpHeader); out.write(body)
  }
}
