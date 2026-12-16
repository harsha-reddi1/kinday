package app.kinday

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.material3.windowsizeclass.ExperimentalMaterial3WindowSizeClassApi
import androidx.compose.material3.windowsizeclass.WindowWidthSizeClass
import androidx.compose.material3.windowsizeclass.calculateWindowSizeClass
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import app.kinday.data.remote.KinDayApiClient
import app.kinday.data.sync.RoutineSyncWorker
import app.kinday.ui.kids.KidsMyDayScreen
import app.kinday.ui.parent.ParentHubScreen
import kotlinx.coroutines.launch

enum class AppMode {
    PARENT_HUB,
    KIDS_ZONE
}

class MainActivity : ComponentActivity() {
    @OptIn(ExperimentalMaterial3WindowSizeClassApi::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val windowSizeClass = calculateWindowSizeClass(this)
            val isTablet = windowSizeClass.widthSizeClass != WindowWidthSizeClass.Compact

            MaterialTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    KinDayAppRoot(isTablet = isTablet)
                }
            }
        }
    }
}

@Composable
fun KinDayAppRoot(isTablet: Boolean) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val prefs = remember { context.getSharedPreferences(RoutineSyncWorker.PREFS_NAME, Context.MODE_PRIVATE) }

    var currentMode by remember { mutableStateOf(AppMode.KIDS_ZONE) }
    var showPinDialog by remember { mutableStateOf(false) }
    var pinInput by remember { mutableStateOf("") }
    var pinError by remember { mutableStateOf<String?>(null) }

    when (currentMode) {
        AppMode.KIDS_ZONE -> {
            KidsMyDayScreen(
                isTablet = isTablet,
                onExitRequested = {
                    val bearer = prefs.getString(RoutineSyncWorker.KEY_BEARER_TOKEN, null)
                    if (bearer.isNullOrBlank()) {
                        // Dedicated kid-only device: no parent credentials stored on device
                        pinError = null
                        showPinDialog = true
                    } else {
                        pinError = null
                        showPinDialog = true
                    }
                }
            )
        }
        AppMode.PARENT_HUB -> {
            ParentHubScreen(
                isTablet = isTablet,
                onSwitchToKidsZone = {
                    currentMode = AppMode.KIDS_ZONE
                }
            )
        }
    }

    if (showPinDialog) {
        AlertDialog(
            onDismissRequest = {
                showPinDialog = false
                pinInput = ""
                pinError = null
            },
            title = { Text("Parent Access") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Enter your 4-digit Parent PIN to switch to Parent Hub.")
                    OutlinedTextField(
                        value = pinInput,
                        onValueChange = { if (it.length <= 4) pinInput = it.filter(Char::isDigit) },
                        visualTransformation = PasswordVisualTransformation(),
                        singleLine = true
                    )
                    pinError?.let {
                        Text(it, color = MaterialTheme.colorScheme.error)
                    }
                }
            },
            confirmButton = {
                Button(onClick = {
                    val bearer = prefs.getString(RoutineSyncWorker.KEY_BEARER_TOKEN, null)
                    if (bearer.isNullOrBlank()) {
                        pinError = "This device is paired for Kids Zone only."
                        return@Button
                    }
                    scope.launch {
                        try {
                            val valid = KinDayApiClient.verifyParentPin(bearer, pinInput)
                            if (valid) {
                                showPinDialog = false
                                pinInput = ""
                                currentMode = AppMode.PARENT_HUB
                            } else {
                                pinError = "Incorrect PIN."
                            }
                        } catch (e: Exception) {
                            pinError = e.message ?: "Could not verify PIN."
                        }
                    }
                }) {
                    Text("Unlock")
                }
            },
            dismissButton = {
                TextButton(onClick = {
                    showPinDialog = false
                    pinInput = ""
                    pinError = null
                }) {
                    Text("Cancel")
                }
            }
        )
    }
}
