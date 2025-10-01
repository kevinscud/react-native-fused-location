package expo.modules.fusedlocation

import android.annotation.SuppressLint
import android.os.Looper
import android.util.Log
import com.google.android.gms.location.*
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.coroutines.resume
import kotlin.coroutines.suspendCoroutine

class ReactNativeFusedLocationModule : Module() {
  companion object {
    private const val TAG = "FusedLocationModule"
  }

  private lateinit var fusedClient: FusedLocationProviderClient
  private lateinit var locationRequest: LocationRequest
  private var locationCallback: LocationCallback? = null

  override fun definition() = ModuleDefinition {
    Name("ReactNativeFusedLocation")

    // event name exposed to JS
    Events("onLocationUpdate")

    OnCreate {
      // appContext.reactContext may be null briefly; this is called when module is created.
      fusedClient = LocationServices.getFusedLocationProviderClient(appContext.reactContext!!)
      Log.d(TAG, "FusedLocationModule created and fusedClient initialized")
    }

    // getCurrentLocation returns an object shaped like Expo LocationObject
    AsyncFunction("getCurrentLocation") {
      Log.d(TAG, "getCurrentLocation called")
      val loc = suspendCoroutine<Location?> { cont ->
        fusedClient.lastLocation
          .addOnSuccessListener { location -> cont.resume(location) }
          .addOnFailureListener { e ->
            Log.w(TAG, "lastLocation failed: ${e.message}")
            cont.resume(null)
          }
      }

      loc?.let {
        mapOf(
          "coords" to mapOf(
            "latitude" to it.latitude,
            "longitude" to it.longitude,
            "altitude" to it.altitude,
            "accuracy" to it.accuracy.toDouble(),
            "altitudeAccuracy" to null, // Android doesn't have direct API for this
            "heading" to if (it.hasBearing()) it.bearing.toDouble() else null,
            "speed" to if (it.hasSpeed()) it.speed.toDouble() else null
          ),
          "timestamp" to it.time.toDouble()
        )
      }
    }

    Function("startLocationUpdates") {
      Log.d(TAG, "startLocationUpdates called from JS")
      startLocationUpdates()
    }

    Function("stopLocationUpdates") {
      Log.d(TAG, "stopLocationUpdates called from JS")
      stopLocationUpdates()
    }
  }

  @SuppressLint("MissingPermission")
  private fun startLocationUpdates() {
    Log.d(TAG, "startLocationUpdates() → configuring locationRequest and callback")
    // configure request (customize later or make configurable)
    locationRequest = LocationRequest.create().apply {
      interval = 5000L
      fastestInterval = 2000L
      priority = Priority.PRIORITY_HIGH_ACCURACY
    }

    locationCallback = object : LocationCallback() {
      override fun onLocationResult(result: LocationResult) {
        Log.d(TAG, "onLocationResult: got ${result.locations.size} locations")
        for (loc in result.locations) {
          val payload = mapOf(
            "coords" to mapOf(
              "latitude" to loc.latitude,
              "longitude" to loc.longitude,
              "altitude" to loc.altitude,
              "accuracy" to loc.accuracy.toDouble(),
              "altitudeAccuracy" to null,
              "heading" to if (loc.hasBearing()) loc.bearing.toDouble() else null,
              "speed" to if (loc.hasSpeed()) loc.speed.toDouble() else null
            ),
            "timestamp" to loc.time.toDouble()
          )
          // send event to JS (event name matches Events("onLocationUpdate"))
          try {
            appContext.sendEvent("onLocationUpdate", payload)
            Log.d(TAG, "emitted onLocationUpdate to JS: $payload")
          } catch (e: Exception) {
            Log.w(TAG, "Failed to emit event: ${e.message}")
          }
        }
      }

      override fun onLocationAvailability(availability: LocationAvailability) {
        Log.d(TAG, "onLocationAvailability: isAvailable=${availability.isLocationAvailable}")
        // optionally send availability event if you want
      }
    }

    fusedClient.requestLocationUpdates(locationRequest, locationCallback!!, Looper.getMainLooper())
  }

  private fun stopLocationUpdates() {
    Log.d(TAG, "stopLocationUpdates()")
    locationCallback?.let {
      fusedClient.removeLocationUpdates(it)
    }
    locationCallback = null
  }
}
