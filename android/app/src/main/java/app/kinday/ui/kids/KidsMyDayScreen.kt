package app.kinday.ui.kids

import android.content.Context
import android.os.Build
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.outlined.Circle
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kinday.data.local.KinDayDatabase
import app.kinday.data.local.RoutineCompletionEntity
import app.kinday.data.local.RoutineEntity
import app.kinday.data.remote.ApiHttpException
import app.kinday.data.remote.KinDayApiClient
import app.kinday.data.sync.RoutineSyncWorker
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.util.UUID

data class RoutineUiModel(
    val id: String,
    val title: String,
    val timeOfDay: String,
    val starReward: Int,
    val needsApproval: Boolean,
    val status: String // "to_do", "waiting_approval", "done"
)

@Composable
fun KidsMyDayScreen(
    isTablet: Boolean,
    onExitRequested: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val prefs = remember { context.getSharedPreferences(RoutineSyncWorker.PREFS_NAME, Context.MODE_PRIVATE) }
    val db = remember { KinDayDatabase.getDatabase(context) }

    var deviceToken by remember { mutableStateOf(prefs.getString(RoutineSyncWorker.KEY_DEVICE_TOKEN, null)) }
    var childId by remember { mutableStateOf(prefs.getString(RoutineSyncWorker.KEY_CHILD_ID, null)) }
    var childNickname by remember { mutableStateOf(prefs.getString("child_nickname", "My Day") ?: "My Day") }
    var childAvatar by remember { mutableStateOf(prefs.getString("child_avatar", "🦁") ?: "🦁") }
    var todayDate by remember { mutableStateOf(LocalDate.now().toString()) }
    var starBalance by remember { mutableIntStateOf(0) }
    var rewardGoalText by remember { mutableStateOf<String?>(null) }
    var routines by remember { mutableStateOf<List<RoutineUiModel>>(emptyList()) }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    // Pairing form state
    var pairingInput by remember { mutableStateOf("") }

    fun refreshFromServer() {
        val tok = deviceToken
        val cid = childId
        if (tok.isNullOrBlank() || cid.isNullOrBlank()) return
        scope.launch {
            isLoading = true
            errorMessage = null
            try {
                val res = KinDayApiClient.fetchKidsToday(cid, tok)
                todayDate = res.todayDate
                starBalance = res.starBalance
                childNickname = res.childNickname
                childAvatar = res.childAvatar
                rewardGoalText = if (res.rewardGoalTitle != null && res.rewardGoalCost != null) {
                    "Goal: ${res.rewardGoalTitle} (${res.starBalance} / ${res.rewardGoalCost} ★)"
                } else null
                routines = res.routines.map {
                    RoutineUiModel(
                        id = it.id,
                        title = it.title,
                        timeOfDay = it.timeOfDay,
                        starReward = it.starValue,
                        needsApproval = it.needsApproval,
                        status = it.status
                    )
                }
                // Cache locally in Room for offline resilience
                db.routineDao().insertRoutines(
                    res.routines.map {
                        RoutineEntity(
                            id = it.id,
                            childId = cid,
                            title = it.title,
                            iconPreset = it.iconPreset,
                            timeOfDay = it.timeOfDay,
                            starValue = it.starValue,
                            needsApproval = it.needsApproval,
                            daysOfWeek = "1,2,3,4,5,6,7"
                        )
                    }
                )
            } catch (e: ApiHttpException) {
                if (e.statusCode == 401) {
                    prefs.edit().remove(RoutineSyncWorker.KEY_DEVICE_TOKEN).remove(RoutineSyncWorker.KEY_CHILD_ID).apply()
                    deviceToken = null
                    childId = null
                    errorMessage = "This device was unpaired. Ask a parent for a new code."
                } else {
                    errorMessage = e.message
                }
            } catch (e: Exception) {
                errorMessage = "Offline mode: completions will sync automatically when connected."
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(deviceToken, childId) {
        if (!deviceToken.isNullOrBlank() && !childId.isNullOrBlank()) {
            refreshFromServer()
        }
    }

    if (deviceToken.isNullOrBlank() || childId.isNullOrBlank()) {
        // Pairing Code Entry Screen (Kids-safe: no accounts, no links, no text input beyond pairing code)
        Surface(modifier = Modifier.fillMaxSize(), color = Color(0xFFFFFBEB)) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(32.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("Pair kinDay Kids", fontSize = 28.sp, fontWeight = FontWeight.Black, color = Color(0xFF1C1917))
                Spacer(Modifier.height(8.dp))
                Text(
                    "Enter the 8-character code from your parent's app.",
                    fontSize = 14.sp,
                    color = Color(0xFF78716C),
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(24.dp))
                OutlinedTextField(
                    value = pairingInput,
                    onValueChange = { if (it.length <= 8) pairingInput = it.uppercase() },
                    label = { Text("8-Character Code") },
                    singleLine = true,
                    modifier = Modifier.widthIn(max = 320.dp).fillMaxWidth()
                )
                errorMessage?.let {
                    Spacer(Modifier.height(10.dp))
                    Text(it, color = Color(0xFFE11D48), fontSize = 13.sp)
                }
                Spacer(Modifier.height(20.dp))
                Button(
                    onClick = {
                        scope.launch {
                            isLoading = true
                            errorMessage = null
                            try {
                                val model = "${Build.MANUFACTURER} ${Build.MODEL}"
                                val session = KinDayApiClient.redeemPairingCode(pairingInput, model)
                                prefs.edit()
                                    .putString(RoutineSyncWorker.KEY_DEVICE_TOKEN, session.deviceToken)
                                    .putString(RoutineSyncWorker.KEY_CHILD_ID, session.childId)
                                    .putString("child_nickname", session.nickname)
                                    .putString("child_avatar", session.avatarPreset)
                                    .apply()
                                deviceToken = session.deviceToken
                                childId = session.childId
                                childNickname = session.nickname
                                childAvatar = session.avatarPreset
                            } catch (e: Exception) {
                                errorMessage = e.message ?: "Invalid or expired code."
                            } finally {
                                isLoading = false
                            }
                        }
                    },
                    enabled = pairingInput.length == 8 && !isLoading,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEA580C)),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.height(52.dp).widthIn(max = 320.dp).fillMaxWidth()
                ) {
                    Text(if (isLoading) "Pairing..." else "Connect My Day", fontWeight = FontWeight.Bold)
                }
            }
        }
        return
    }

    val columns = if (isTablet) GridCells.Fixed(3) else GridCells.Fixed(1)

    Scaffold(
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp, vertical = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xFFFDE68A)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = childAvatar, fontSize = 28.sp)
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = "$childNickname's Day",
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Black,
                            color = Color(0xFF1C1917)
                        )
                        Text(
                            text = todayDate,
                            fontSize = 13.sp,
                            color = Color(0xFF78716C)
                        )
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Card(
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFEF3C7))
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Star,
                                contentDescription = "Stars",
                                tint = Color(0xFFF59E0B),
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "$starBalance",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Black,
                                color = Color(0xFF78350F)
                            )
                        }
                    }

                    IconButton(
                        onClick = onExitRequested,
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFFF5F5F4))
                    ) {
                        Icon(
                            imageVector = Icons.Default.Lock,
                            contentDescription = "Parent Gate Lock",
                            tint = Color(0xFF57534E)
                        )
                    }
                }
            }
        },
        bottomBar = {
            rewardGoalText?.let { goal ->
                Surface(
                    color = Color.White,
                    tonalElevation = 2.dp,
                    modifier = Modifier.fillMaxWidth().padding(16.dp),
                    shape = RoundedCornerShape(20.dp)
                ) {
                    Text(
                        text = goal,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF44403C),
                        modifier = Modifier.padding(horizontal = 20.dp, vertical = 14.dp)
                    )
                }
            }
        },
        containerColor = Color(0xFFFFFBEB)
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 20.dp)
        ) {
            errorMessage?.let {
                Text(it, color = Color(0xFFB45309), fontSize = 12.sp, modifier = Modifier.padding(bottom = 8.dp))
            }

            LazyVerticalGrid(
                columns = columns,
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.spacedBy(16.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(routines, key = { it.id }) { routine ->
                    RoutineCard(
                        routine = routine,
                        onClick = {
                            if (routine.status != "to_do") return@RoutineCard
                            val cid = childId ?: return@RoutineCard
                            val idempotencyKey = UUID.randomUUID().toString()
                            val nextStatus = if (routine.needsApproval) "waiting_approval" else "done"

                            // Optimistic UI update
                            routines = routines.map {
                                if (it.id == routine.id) it.copy(status = nextStatus) else it
                            }
                            if (!routine.needsApproval) {
                                starBalance += routine.starReward
                            }

                            // Persist locally in Room and trigger WorkManager idempotent sync
                            scope.launch {
                                db.routineDao().recordCompletion(
                                    RoutineCompletionEntity(
                                        idempotencyKey = idempotencyKey,
                                        routineId = routine.id,
                                        childId = cid,
                                        completionDate = todayDate,
                                        completedAtTimestamp = System.currentTimeMillis(),
                                        isSynced = false
                                    )
                                )
                                RoutineSyncWorker.enqueueSync(context)
                            }
                        }
                    )
                }
            }
        }
    }
}

@Composable
fun RoutineCard(
    routine: RoutineUiModel,
    onClick: () -> Unit
) {
    val isDone = routine.status == "done"
    val isWaiting = routine.status == "waiting_approval"

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 140.dp)
            .clickable(enabled = routine.status == "to_do") { onClick() },
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(
            containerColor = when {
                isDone -> Color(0xFFECFDF5)
                isWaiting -> Color(0xFFFEF3C7)
                else -> Color.White
            }
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(20.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (isWaiting) "WAITING FOR GROWN-UP" else routine.timeOfDay.uppercase(),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isWaiting) Color(0xFFB45309) else Color(0xFFA8A29E)
                )

                Surface(
                    shape = CircleShape,
                    color = Color(0xFFFEF3C7)
                ) {
                    Text(
                        text = "+${routine.starReward} ★",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color(0xFFB45309),
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = routine.title,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isDone) Color(0xFFA8A29E) else Color(0xFF1C1917)
                )

                Icon(
                    imageVector = when {
                        isDone -> Icons.Default.CheckCircle
                        isWaiting -> Icons.Default.Schedule
                        else -> Icons.Outlined.Circle
                    },
                    contentDescription = "Status",
                    tint = when {
                        isDone -> Color(0xFF10B981)
                        isWaiting -> Color(0xFFD97706)
                        else -> Color(0xFFD6D3D1)
                    },
                    modifier = Modifier.size(36.dp)
                )
            }
        }
    }
}
