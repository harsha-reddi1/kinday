package app.kinday.ui.parent

import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kinday.data.remote.KinDayApiClient
import app.kinday.data.remote.RemoteCalendarEvent
import app.kinday.data.sync.RoutineSyncWorker
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ParentHubScreen(
    isTablet: Boolean,
    onSwitchToKidsZone: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val prefs = remember { context.getSharedPreferences(RoutineSyncWorker.PREFS_NAME, Context.MODE_PRIVATE) }
    val bearerToken = prefs.getString(RoutineSyncWorker.KEY_BEARER_TOKEN, null)

    var events by remember { mutableStateOf<List<RemoteCalendarEvent>>(emptyList()) }
    var statusMessage by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }

    LaunchedEffect(bearerToken) {
        if (!bearerToken.isNullOrBlank()) {
            scope.launch {
                isLoading = true
                try {
                    events = KinDayApiClient.fetchCalendarEvents(bearerToken)
                    statusMessage = null
                } catch (e: Exception) {
                    statusMessage = e.message ?: "Unable to load events."
                } finally {
                    isLoading = false
                }
            }
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("kinDay Parent Hub", fontWeight = FontWeight.Bold) },
                actions = {
                    Button(
                        onClick = onSwitchToKidsZone,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFDE68A)),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Switch to Kids Zone", color = Color(0xFF78350F), fontWeight = FontWeight.Bold)
                    }
                }
            )
        }
    ) { innerPadding ->
        if (isTablet) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(16.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Card(
                    modifier = Modifier.weight(1f).fillMaxHeight(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize().padding(20.dp),
                        verticalArrangement = Arrangement.Center,
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = Icons.Default.UploadFile,
                            contentDescription = "Circular Upload",
                            tint = Color(0xFFEA580C),
                            modifier = Modifier.size(64.dp)
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "School Circular AI Extraction",
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp
                        )
                        Text(
                            text = "Suggested by AI. Parent review required before saving.",
                            fontSize = 12.sp,
                            color = Color(0xFF78716C)
                        )
                    }
                }

                Card(
                    modifier = Modifier.weight(1f).fillMaxHeight(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    EventListContent(events = events, isLoading = isLoading, statusMessage = statusMessage)
                }
            }
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(16.dp)
            ) {
                EventListContent(events = events, isLoading = isLoading, statusMessage = statusMessage)
            }
        }
    }
}

@Composable
fun EventListContent(
    events: List<RemoteCalendarEvent>,
    isLoading: Boolean,
    statusMessage: String?
) {
    Column(modifier = Modifier.padding(16.dp)) {
        Text(
            text = "Family Calendar Events",
            fontSize = 18.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Synced directly from your kinDay backend.",
            fontSize = 12.sp,
            color = Color(0xFF78716C),
            modifier = Modifier.padding(bottom = 12.dp)
        )

        if (isLoading) {
            CircularProgressIndicator(modifier = Modifier.padding(16.dp))
        } else if (!statusMessage.isNullOrBlank()) {
            Text(statusMessage, fontSize = 13.sp, color = Color(0xFF78716C))
        } else if (events.isEmpty()) {
            Text("No upcoming events yet.", fontSize = 13.sp, color = Color(0xFF78716C))
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                items(events, key = { it.id }) { event ->
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFAFAF9))
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(16.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.CalendarMonth,
                                contentDescription = null,
                                tint = Color(0xFFEA580C)
                            )
                            Column {
                                Text(event.title, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Text("${event.startTime.take(10)} • ${event.kind}", fontSize = 12.sp, color = Color(0xFF78716C))
                            }
                        }
                    }
                }
            }
        }
    }
}
