package expo.modules.motionphoto

import android.content.Context
import android.hardware.camera2.CaptureRequest
import android.util.Range
import androidx.annotation.OptIn
import androidx.camera.camera2.interop.Camera2Interop
import androidx.camera.camera2.interop.ExperimentalCamera2Interop
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.VideoCapture
import androidx.camera.view.PreviewView
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner

internal data class BoundCameraSession(
  val camera: Camera,
  val imageCapture: ImageCapture,
  val videoCapture: VideoCapture<Recorder>
)

internal object CameraSessionBinder {
  @OptIn(ExperimentalCamera2Interop::class)
  fun bind(
    context: Context,
    lifecycleOwner: LifecycleOwner,
    previewView: PreviewView,
    facing: String,
    targetFps: Int,
    onBound: (BoundCameraSession) -> Unit,
    onError: (Throwable) -> Unit
  ) {
    val providerFuture = ProcessCameraProvider.getInstance(context)
    providerFuture.addListener({
      try {
        val provider = providerFuture.get()
        provider.unbindAll()

        val selector = if (facing == "front") {
          CameraSelector.DEFAULT_FRONT_CAMERA
        } else {
          CameraSelector.DEFAULT_BACK_CAMERA
        }

        val fpsRange = if (targetFps >= 60) Range(30, 60) else Range(15, 30)

        val previewBuilder = Preview.Builder()
        Camera2Interop.Extender(previewBuilder)
          .setCaptureRequestOption(CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE, fpsRange)
        val preview = previewBuilder.build().also {
          it.surfaceProvider = previewView.surfaceProvider
        }

        val imageBuilder = ImageCapture.Builder()
          .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
        Camera2Interop.Extender(imageBuilder)
          .setCaptureRequestOption(CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE, fpsRange)
        val imageCapture = imageBuilder.build()

        val qualitySelector = QualitySelector.from(
          Quality.FHD,
          FallbackStrategy.higherQualityOrLowerThan(Quality.FHD)
        )
        val recorder = Recorder.Builder().setQualitySelector(qualitySelector).build()
        val videoCapture = VideoCapture.withOutput(recorder)

        val camera = provider.bindToLifecycle(
          lifecycleOwner,
          selector,
          preview,
          imageCapture,
          videoCapture
        )
        onBound(BoundCameraSession(camera, imageCapture, videoCapture))
      } catch (t: Throwable) {
        onError(t)
      }
    }, ContextCompat.getMainExecutor(context))
  }
}

