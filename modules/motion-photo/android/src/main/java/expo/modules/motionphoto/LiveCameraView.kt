package expo.modules.motionphoto

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.ViewGroup
import androidx.camera.core.FocusMeteringAction
import androidx.camera.view.PreviewView
import androidx.lifecycle.LifecycleOwner
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.Promise
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.io.File
import java.lang.ref.WeakReference
import java.util.concurrent.TimeUnit

@SuppressLint("ViewConstructor")
class LiveCameraView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  companion object {
    var activeInstance: WeakReference<LiveCameraView>? = null
  }

  private val onCameraReady by EventDispatcher()
  private val previewView = PreviewView(context).apply {
    layoutParams = ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
    )
    scaleType = PreviewView.ScaleType.FILL_CENTER
  }
  private var session: BoundCameraSession? = null
  private var facing: String = "back"
  private var torch: Boolean = false
  private var zoom: Float = 0f
  private var targetFps: Int = 30

  init {
    addView(previewView)
    previewView.setOnTouchListener { _, event ->
      if (event.action == MotionEvent.ACTION_UP) triggerFocus(event.x, event.y)
      true
    }
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    activeInstance = WeakReference(this)
    bindCamera()
  }

  override fun onDetachedFromWindow() {
    if (activeInstance?.get() === this) {
      activeInstance = null
    }
    super.onDetachedFromWindow()
  }

  fun setFacing(value: String) {
    if (facing != value) {
      facing = value
      bindCamera()
    }
  }

  fun setTorch(enabled: Boolean) {
    torch = enabled
    session?.camera?.cameraControl?.enableTorch(enabled && facing == "back")
  }

  fun setZoom(linearZoom: Double) {
    zoom = linearZoom.toFloat().coerceIn(0f, 1f)
    session?.camera?.cameraControl?.setLinearZoom(zoom)
  }

  fun setTargetFps(fps: Int) {
    if (targetFps != fps) {
      targetFps = fps
      bindCamera()
    }
  }

  fun captureLivePhoto(durationMs: Long, outputPhotoFile: File, outputVideoFile: File, promise: Promise) {
    val active = session
    if (active == null) {
      promise.reject("ERR_NOT_READY", "Camera session is not ready", null)
      return
    }
    LiveCaptureCoordinator.captureSimultaneous(
      context, active, durationMs, outputPhotoFile, outputVideoFile, promise
    )
  }

  private fun triggerFocus(x: Float, y: Float) {
    val active = session ?: return
    val point = previewView.meteringPointFactory.createPoint(x, y)
    val action = FocusMeteringAction.Builder(point, FocusMeteringAction.FLAG_AF or FocusMeteringAction.FLAG_AE)
      .setAutoCancelDuration(3, TimeUnit.SECONDS)
      .build()
    active.camera.cameraControl.startFocusAndMetering(action)
  }

  private fun bindCamera() {
    val owner = appContext.currentActivity as? LifecycleOwner ?: return
    CameraSessionBinder.bind(
      context = context,
      lifecycleOwner = owner,
      previewView = previewView,
      facing = facing,
      targetFps = targetFps,
      onBound = { bound ->
        session = bound
        bound.camera.cameraControl.enableTorch(torch && facing == "back")
        bound.camera.cameraControl.setLinearZoom(zoom)
        onCameraReady(emptyMap<String, Any>())
      },
      onError = { _ -> }
    )
  }
}
