package app.kinday.ui.kids

import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kinday.audio.AudioTrainer
import kotlinx.coroutines.delay

enum class AgeMode { ALL, TODDLER_1_2, KIDS_3_6 }

data class AudioCard(
    val id: String,
    val label: String,
    val spokenPhrase: String,
    val emoji: String,
    val pack: String,
    val bgColor: Color
)

private val AUDIO_CARDS = listOf(
    AudioCard("cow", "Cow", "Cow! Moo!", "🐮", "Animals", Color(0xFFFFFBEB)),
    AudioCard("duck", "Duck", "Duck! Quack quack!", "🦆", "Animals", Color(0xFFFEF9C3)),
    AudioCard("lion", "Lion", "Lion! Roar!", "🦁", "Animals", Color(0xFFFFF7ED)),
    AudioCard("cat", "Cat", "Cat! Meow!", "🐱", "Animals", Color(0xFFFFF1F2)),
    AudioCard("dog", "Dog", "Dog! Woof woof!", "🐶", "Animals", Color(0xFFF0F9FF)),
    AudioCard("sheep", "Sheep", "Sheep! Baa!", "🐑", "Animals", Color(0xFFECFDF5)),
    AudioCard("mama", "Mama", "Ma-ma! Mama!", "👩", "Words", Color(0xFFFFF1F2)),
    AudioCard("dada", "Dada", "Da-da! Dada!", "👨", "Words", Color(0xFFF0F9FF)),
    AudioCard("ball", "Ball", "Ball! Bounce!", "⚽", "Words", Color(0xFFECFDF5)),
    AudioCard("apple", "Apple", "Apple! Crunch!", "🍎", "Words", Color(0xFFFEF2F2)),
    AudioCard("red", "Red", "Red!", "❤️", "Colors", Color(0xFFFEE2E2)),
    AudioCard("blue", "Blue", "Blue!", "💙", "Colors", Color(0xFFDBEAFE)),
    AudioCard("yellow", "Yellow", "Yellow!", "💛", "Colors", Color(0xFFFEF9C3)),
    AudioCard("green", "Green", "Green!", "💚", "Colors", Color(0xFFD1FAE5))
)

@Composable
fun KidsPlayScreen(isTablet: Boolean) {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("kinday_kids_prefs", Context.MODE_PRIVATE) }
    val audioTrainer = remember { AudioTrainer(context) }

    DisposableEffect(Unit) {
        onDispose { audioTrainer.release() }
    }

    var ageMode by remember {
        mutableStateOf(AgeMode.valueOf(prefs.getString("age_mode", AgeMode.ALL.name) ?: AgeMode.ALL.name))
    }
    var slowSpeech by remember { mutableStateOf(prefs.getBoolean("slow_speech", true)) }
    var chimesEnabled by remember { mutableStateOf(prefs.getBoolean("chimes", true)) }
    var dailyLimitMinutes by remember { mutableIntStateOf(prefs.getInt("limit_min", 15)) }
    var parentPin by remember { mutableStateOf(prefs.getString("pin", "1234") ?: "1234") }

    var wordsHeard by remember { mutableIntStateOf(0) }
    var gamesWon by remember { mutableIntStateOf(0) }
    var secondsPlayed by remember { mutableIntStateOf(0) }

    var activeSection by remember {
        mutableStateOf(if (ageMode == AgeMode.KIDS_3_6) "games" else "audio")
    }
    var selectedPack by remember { mutableStateOf("Animals") }
    var showSupervisionGate by remember { mutableStateOf(false) }
    var supervisionUnlocked by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        while (true) {
            delay(5000)
            secondsPlayed += 5
        }
    }

    val isTimeUp = dailyLimitMinutes > 0 && secondsPlayed >= dailyLimitMinutes * 60

    Scaffold(
        topBar = {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color.White)
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("🐥", fontSize = 26.sp)
                    Column {
                        Text("kinDay Kids", fontSize = 20.sp, fontWeight = FontWeight.Black, color = Color(0xFF1C1917))
                        Text(
                            text = when (ageMode) {
                                AgeMode.TODDLER_1_2 -> "1–2 Yrs Audio Training"
                                AgeMode.KIDS_3_6 -> "Calm Kids Games"
                                AgeMode.ALL -> "Audio Training & Calm Play"
                            },
                            fontSize = 11.sp,
                            color = Color(0xFF78716C)
                        )
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (ageMode == AgeMode.ALL) {
                        FilterChip(
                            selected = activeSection == "audio",
                            onClick = { activeSection = "audio" },
                            label = { Text("Audio (1–2)", fontWeight = FontWeight.Bold) }
                        )
                        FilterChip(
                            selected = activeSection == "games",
                            onClick = { activeSection = "games" },
                            label = { Text("Games (3–6)", fontWeight = FontWeight.Bold) }
                        )
                    }
                    IconButton(
                        onClick = {
                            supervisionUnlocked = false
                            showSupervisionGate = true
                        },
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFFF5F5F4))
                    ) {
                        Icon(Icons.Default.Lock, contentDescription = "Grown-Up Supervision", tint = Color(0xFF57534E))
                    }
                }
            }
        },
        containerColor = Color(0xFFFFFBEB)
    ) { innerPadding ->
        Box(modifier = Modifier.fillMaxSize().padding(innerPadding).padding(16.dp)) {
            if (isTimeUp) {
                Column(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text("🌙", fontSize = 56.sp)
                    Spacer(Modifier.height(12.dp))
                    Text("Time for a Break!", fontSize = 24.sp, fontWeight = FontWeight.Black)
                    Text("Played $dailyLimitMinutes minutes today.", color = Color(0xFF78716C))
                    Spacer(Modifier.height(16.dp))
                    Button(onClick = {
                        supervisionUnlocked = false
                        showSupervisionGate = true
                    }) {
                        Text("Grown-Up Unlock")
                    }
                }
            } else if (activeSection == "audio") {
                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("Animals", "Words", "Colors").forEach { pack ->
                            FilterChip(
                                selected = selectedPack == pack,
                                onClick = { selectedPack = pack },
                                label = { Text(pack, fontWeight = FontWeight.Bold) }
                            )
                        }
                    }

                    val cards = AUDIO_CARDS.filter { it.pack == selectedPack }
                    LazyVerticalGrid(
                        columns = if (isTablet) GridCells.Fixed(4) else GridCells.Fixed(2),
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        items(cards, key = { it.id }) { card ->
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(168.dp)
                                    .clickable {
                                        audioTrainer.playTapChime(chimesEnabled)
                                        audioTrainer.speak(card.spokenPhrase, slowSpeech)
                                        wordsHeard += 1
                                    },
                                shape = RoundedCornerShape(26.dp),
                                colors = CardDefaults.cardColors(containerColor = card.bgColor),
                                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize().padding(14.dp),
                                    verticalArrangement = Arrangement.Center,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(card.emoji, fontSize = 54.sp)
                                    Spacer(Modifier.height(6.dp))
                                    Text(card.label, fontSize = 20.sp, fontWeight = FontWeight.Black, color = Color(0xFF1C1917))
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(14.dp), tint = Color(0xFF78716C))
                                        Text("Tap", fontSize = 11.sp, color = Color(0xFF78716C), fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                // Calm Counting 1-10 Game for Kids
                var counted by remember { mutableIntStateOf(0) }
                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (counted == 10) "🌟 Counted 1 to 10!" else "Tap each star in order ($counted / 10)",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )
                        FilledTonalButton(onClick = { counted = 0 }) {
                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Reset")
                        }
                    }

                    LazyVerticalGrid(
                        columns = if (isTablet) GridCells.Fixed(5) else GridCells.Fixed(2),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items((1..10).toList()) { num ->
                            val isDone = num <= counted
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(120.dp)
                                    .border(
                                        width = 2.dp,
                                        color = if (isDone) Color(0xFF10B981) else Color(0xFFFDE68A),
                                        shape = RoundedCornerShape(24.dp)
                                    )
                                    .clickable {
                                        if (num == counted + 1) {
                                            counted = num
                                            audioTrainer.playTapChime(chimesEnabled)
                                            audioTrainer.speak(num.toString(), slowSpeech)
                                            if (num == 10) {
                                                audioTrainer.playSuccessChime(chimesEnabled)
                                                audioTrainer.speak("Hooray! Ten stars!", slowSpeech)
                                                gamesWon += 1
                                            }
                                        }
                                    },
                                shape = RoundedCornerShape(24.dp),
                                colors = CardDefaults.cardColors(
                                    containerColor = if (isDone) Color(0xFFECFDF5) else Color.White
                                )
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize(),
                                    verticalArrangement = Arrangement.Center,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(if (isDone) "🌟" else "⭐", fontSize = 30.sp)
                                    Text("$num", fontSize = 26.sp, fontWeight = FontWeight.Black)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // PIN-Locked Grown-Up Supervision Dialog
    if (showSupervisionGate) {
        var pinInput by remember { mutableStateOf("") }
        var pinError by remember { mutableStateOf(false) }

        AlertDialog(
            onDismissRequest = { showSupervisionGate = false },
            title = { Text(if (supervisionUnlocked) "Parent Supervision" else "Grown-Up PIN") },
            text = {
                if (!supervisionUnlocked) {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Enter 4-digit PIN (default: 1234)")
                        OutlinedTextField(
                            value = pinInput,
                            onValueChange = { if (it.length <= 4) pinInput = it.filter(Char::isDigit) },
                            visualTransformation = PasswordVisualTransformation(),
                            singleLine = true
                        )
                        if (pinError) Text("Incorrect PIN", color = MaterialTheme.colorScheme.error)
                    }
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text("Today: $wordsHeard words heard • $gamesWon games won • ${secondsPlayed / 60}m", fontWeight = FontWeight.Bold)
                        Text("Age Mode", fontWeight = FontWeight.SemiBold)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf(AgeMode.TODDLER_1_2 to "1–2 yrs", AgeMode.KIDS_3_6 to "3–6 yrs", AgeMode.ALL to "All").forEach { (mode, label) ->
                                FilterChip(
                                    selected = ageMode == mode,
                                    onClick = {
                                        ageMode = mode
                                        prefs.edit().putString("age_mode", mode.name).apply()
                                        if (mode == AgeMode.TODDLER_1_2) activeSection = "audio"
                                        if (mode == AgeMode.KIDS_3_6) activeSection = "games"
                                    },
                                    label = { Text(label) }
                                )
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Slow toddler voice")
                            Switch(checked = slowSpeech, onCheckedChange = {
                                slowSpeech = it
                                prefs.edit().putBoolean("slow_speech", it).apply()
                            })
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Gentle chimes")
                            Switch(checked = chimesEnabled, onCheckedChange = {
                                chimesEnabled = it
                                prefs.edit().putBoolean("chimes", it).apply()
                            })
                        }
                        TextButton(onClick = { secondsPlayed = 0 }) {
                            Text("Reset Today's Timer (${dailyLimitMinutes}m limit)")
                        }
                    }
                }
            },
            confirmButton = {
                if (!supervisionUnlocked) {
                    Button(onClick = {
                        if (pinInput == parentPin) {
                            supervisionUnlocked = true
                            pinError = false
                        } else {
                            pinError = true
                        }
                    }) { Text("Unlock") }
                } else {
                    Button(onClick = { showSupervisionGate = false }) { Text("Done") }
                }
            },
            dismissButton = {
                if (!supervisionUnlocked) {
                    TextButton(onClick = { showSupervisionGate = false }) { Text("Cancel") }
                }
            }
        )
    }
}
