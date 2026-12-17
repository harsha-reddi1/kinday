package app.kinday.ui.kids

import android.content.Context
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.kinday.audio.AudioTrainer
import kotlinx.coroutines.delay

enum class AgeMode { ALL, TODDLER_1_2, KIDS_3_6 }

data class TeluguAudioCard(
    val id: String,
    val teluguLabel: String,
    val phoneticLabel: String,
    val spokenTelugu: String,
    val spokenPhonetic: String,
    val emoji: String,
    val pack: String,
    val bgColor: Color
)

data class TeluguNumberItem(
    val num: Int,
    val glyph: String,
    val telugu: String,
    val phonetic: String
)

private val TELUGU_CARDS = listOf(
    // జంతువులు (Animals)
    TeluguAudioCard("aavu", "ఆవు", "Aavu • Cow", "ఆవు! అంబా!", "Aa-vu! Am-baa!", "🐮", "జంతువులు", Color(0xFFFFFBEB)),
    TeluguAudioCard("baathu", "బాతు", "Baathu • Duck", "బాతు! క్వాక్ క్వాక్!", "Baa-thu! Quack quack!", "🦆", "జంతువులు", Color(0xFFFEF9C3)),
    TeluguAudioCard("simham", "సింహం", "Simham • Lion", "సింహం! రోర్!", "Sim-ham! Roar!", "🦁", "జంతువులు", Color(0xFFFFF7ED)),
    TeluguAudioCard("pilli", "పిల్లి", "Pilli • Cat", "పిల్లి! మ్యావ్!", "Pil-li! Meow!", "🐱", "జంతువులు", Color(0xFFFFF1F2)),
    TeluguAudioCard("kukka", "కుక్క", "Kukka • Dog", "కుక్క! భౌ భౌ!", "Kuk-ka! Bow bow!", "🐶", "జంతువులు", Color(0xFFF0F9FF)),
    TeluguAudioCard("enugu", "ఏనుగు", "Enugu • Elephant", "ఏనుగు!", "Ae-nu-gu!", "🐘", "జంతువులు", Color(0xFFEEF2FF)),
    TeluguAudioCard("kothi", "కోతి", "Kothi • Monkey", "కోతి! ఊ ఊ ఆ ఆ!", "Ko-thi! Oo oo aa aa!", "🐒", "జంతువులు", Color(0xFFFFFBEB)),
    TeluguAudioCard("kodi", "కోడి", "Kodi • Rooster", "కోడి! కొక్కొరొక్కో!", "Ko-di! Kokkorokko!", "🐓", "జంతువులు", Color(0xFFFEF2F2)),

    // మొదటి మాటలు (Words)
    TeluguAudioCard("amma", "అమ్మ", "Amma • Mama", "అమ్మ!", "Am-ma!", "👩", "మాటలు", Color(0xFFFFF1F2)),
    TeluguAudioCard("naanna", "నాన్న", "Naanna • Dada", "నాన్న!", "Naan-na!", "👨", "మాటలు", Color(0xFFF0F9FF)),
    TeluguAudioCard("paalu", "పాలు", "Paalu • Milk", "పాలు!", "Paa-lu!", "🥛", "మాటలు", Color(0xFFFAFAF9)),
    TeluguAudioCard("banthi", "బంతి", "Banthi • Ball", "బంతి! టప్ టప్!", "Ban-thi! Bounce!", "⚽", "మాటలు", Color(0xFFECFDF5)),
    TeluguAudioCard("chandamaama", "చందమామ", "Chandamaama • Moon", "చందమామ రావే!", "Chan-da-maa-ma raave!", "🌙", "మాటలు", Color(0xFFFEF9C3)),

    // శరీర భాగాలు (Body Parts)
    TeluguAudioCard("kallu", "కళ్ళు", "Kallu • Eyes", "కళ్ళు! బ్లింక్ బ్లింక్!", "Kal-lu! Blink blink!", "👀", "శరీరం", Color(0xFFF0F9FF)),
    TeluguAudioCard("mukku", "ముక్కు", "Mukku • Nose", "ముక్కు! బూప్!", "Muk-ku! Boop!", "👃", "శరీరం", Color(0xFFFFFBEB)),
    TeluguAudioCard("noru", "నోరు", "Noru • Mouth", "నోరు! ఆ!", "No-ru! Aah!", "👄", "శరీరం", Color(0xFFFFF1F2)),
    TeluguAudioCard("chevulu", "చెవులు", "Chevulu • Ears", "చెవులు!", "Che-vu-lu!", "👂", "శరీరం", Color(0xFFFFF7ED)),
    TeluguAudioCard("chethulu", "చేతులు", "Chethulu • Hands", "చేతులు! చప్పట్లు!", "Che-thu-lu! Clap!", "🙌", "శరీరం", Color(0xFFECFDF5)),

    // పండ్లు & తిండి (Food)
    TeluguAudioCard("aratipandu", "అరటిపండు", "Aratipandu • Banana", "అరటిపండు!", "A-ra-ti-pan-du!", "🍌", "తిండి", Color(0xFFFEF9C3)),
    TeluguAudioCard("maamidi", "మామిడి", "Maamidi • Mango", "మామిడి పండు!", "Maa-mi-di pan-du!", "🥭", "తిండి", Color(0xFFFFF7ED)),
    TeluguAudioCard("apple", "ఆపిల్", "Apple", "ఆపిల్! కరకర!", "Ap-ple! Crunch!", "🍎", "తిండి", Color(0xFFFEF2F2)),
    TeluguAudioCard("annam", "అన్నం", "Annam • Rice", "అన్నం! ఆమ్ ఆమ్!", "An-nam! Yum yum!", "🍚", "తిండి", Color(0xFFFAFAF9)),

    // శబ్దాలు & పనులు (Actions)
    TeluguAudioCard("chappatlu", "చప్పట్లు", "Chappatlu • Clap", "చప్పట్లు! భలే!", "Chap-pat-lu! Clap clap!", "👏", "శబ్దాలు", Color(0xFFFFFBEB)),
    TeluguAudioCard("byebye", "బై బై", "Bye Bye • Wave", "బై బై! టాటా!", "Bye bye! Taa taa!", "👋", "శబ్దాలు", Color(0xFFF0F9FF)),
    TeluguAudioCard("nidra", "నిద్ర", "Nidra • Sleep", "జో జో! నిద్ర!", "Jo jo! Ni-dra!", "😴", "శబ్దాలు", Color(0xFFEEF2FF)),
    TeluguAudioCard("railu", "రైలు", "Railu • Train", "రైలు! చుక్ చుక్!", "Rai-lu! Chuk chuk!", "🚂", "శబ్దాలు", Color(0xFFFEF2F2)),
    TeluguAudioCard("vaana", "వాన", "Vaana • Rain", "వాన! టప్ టప్!", "Vaa-na! Tip tip!", "🌧️", "శబ్దాలు", Color(0xFFECFEFF)),

    // అచ్చులు (Vowels)
    TeluguAudioCard("a", "అ — అమ్మ", "A — Amma", "అ! అమ్మ!", "A! Am-ma!", "అ", "అచ్చులు", Color(0xFFFFF1F2)),
    TeluguAudioCard("aa", "ఆ — ఆవు", "Aa — Aavu", "ఆ! ఆవు!", "Aa! Aa-vu!", "ఆ", "అచ్చులు", Color(0xFFFFFBEB)),
    TeluguAudioCard("i", "ఇ — ఇల్లు", "I — Illu", "ఇ! ఇల్లు!", "I! Il-lu!", "ఇ", "అచ్చులు", Color(0xFFF0F9FF)),
    TeluguAudioCard("ee", "ఈ — ఈగ", "Ee — Eega", "ఈ! ఈగ!", "Ee! Ee-ga!", "ఈ", "అచ్చులు", Color(0xFFF7FEE7)),
    TeluguAudioCard("u", "ఉ — ఉడుత", "U — Udutha", "ఉ! ఉడుత!", "U! U-du-tha!", "ఉ", "అచ్చులు", Color(0xFFFFF7ED)),
    TeluguAudioCard("oo", "ఊ — ఊయల", "Oo — Ooyala", "ఊ! ఊయల!", "Oo! Oo-ya-la!", "ఊ", "అచ్చులు", Color(0xFFFAF5FF)),

    // రంగులు (Colors)
    TeluguAudioCard("erupu", "ఎరుపు", "Erupu • Red", "ఎరుపు!", "E-ru-pu!", "❤️", "రంగులు", Color(0xFFFEE2E2)),
    TeluguAudioCard("neelam", "నీలం", "Neelam • Blue", "నీలం!", "Nee-lam!", "💙", "రంగులు", Color(0xFFDBEAFE)),
    TeluguAudioCard("pasupu", "పసుపు", "Pasupu • Yellow", "పసుపు!", "Pa-su-pu!", "💛", "రంగులు", Color(0xFFFEF9C3)),
    TeluguAudioCard("aakupachha", "ఆకుపచ్చ", "Aakupachha • Green", "ఆకుపచ్చ!", "Aa-ku-pach-ha!", "💚", "రంగులు", Color(0xFFD1FAE5))
)

private val TELUGU_NUMBERS = listOf(
    TeluguNumberItem(1, "౧", "ఒకటి", "O-ka-ti"),
    TeluguNumberItem(2, "౨", "రెండు", "Ren-du"),
    TeluguNumberItem(3, "౩", "మూడు", "Moo-du"),
    TeluguNumberItem(4, "౪", "నాలుగు", "Naa-lu-gu"),
    TeluguNumberItem(5, "౫", "అయిదు", "Ai-du"),
    TeluguNumberItem(6, "౬", "ఆరు", "Aa-ru"),
    TeluguNumberItem(7, "౭", "ఏడు", "Ae-du"),
    TeluguNumberItem(8, "౮", "ఎనిమిది", "E-ni-mi-di"),
    TeluguNumberItem(9, "౯", "తొమ్మిది", "Tom-mi-di"),
    TeluguNumberItem(10, "౧౦", "పది", "Pa-di")
)

@Composable
fun KidsPlayScreen(isTablet: Boolean) {
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("kinday_telugu_prefs", Context.MODE_PRIVATE) }
    val audioTrainer = remember { AudioTrainer(context) }

    DisposableEffect(Unit) {
        onDispose { audioTrainer.release() }
    }

    var ageMode by remember {
        mutableStateOf(AgeMode.valueOf(prefs.getString("age_mode", AgeMode.ALL.name) ?: AgeMode.ALL.name))
    }
    var slowSpeech by remember { mutableStateOf(prefs.getBoolean("slow_speech", true)) }
    var childVoice by remember { mutableStateOf(prefs.getBoolean("child_voice", true)) }
    var chimesEnabled by remember { mutableStateOf(prefs.getBoolean("chimes", true)) }
    var showPhonetics by remember { mutableStateOf(prefs.getBoolean("phonetics", true)) }
    val dailyLimitMinutes by remember { mutableIntStateOf(prefs.getInt("limit_min", 15)) }
    val parentPin by remember { mutableStateOf(prefs.getString("pin", "1234") ?: "1234") }

    var wordsHeard by remember { mutableIntStateOf(0) }
    var gamesWon by remember { mutableIntStateOf(0) }
    var secondsPlayed by remember { mutableIntStateOf(0) }

    var activeSection by remember {
        mutableStateOf(if (ageMode == AgeMode.KIDS_3_6) "games" else "audio")
    }
    var selectedPack by remember { mutableStateOf("జంతువులు") }
    var activeCardId by remember { mutableStateOf<String?>(null) }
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
                        Text("kinDay తెలుగు Kids", fontSize = 20.sp, fontWeight = FontWeight.Black, color = Color(0xFF1C1917))
                        Text(
                            text = when (ageMode) {
                                AgeMode.TODDLER_1_2 -> "1–2 ఏళ్ల తెలుగు మాటల శిక్షణ"
                                AgeMode.KIDS_3_6 -> "తెలుగు ఆటలు & అంకెలు"
                                AgeMode.ALL -> "1–2 ఏళ్ల మాటలు • పిల్లల ఆటలు"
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
                            label = { Text("మాటలు", fontWeight = FontWeight.Bold) }
                        )
                        FilterChip(
                            selected = activeSection == "peek",
                            onClick = { activeSection = "peek" },
                            label = { Text("దాగుడు", fontWeight = FontWeight.Bold) }
                        )
                        FilterChip(
                            selected = activeSection == "games",
                            onClick = { activeSection = "games" },
                            label = { Text("ఆటలు", fontWeight = FontWeight.Bold) }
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
                    Text("విశ్రాంతి సమయం!", fontSize = 24.sp, fontWeight = FontWeight.Black)
                    Text("ఈరోజు $dailyLimitMinutes నిమిషాలు ఆడావు.", color = Color(0xFF78716C))
                    Spacer(Modifier.height(16.dp))
                    Button(onClick = {
                        supervisionUnlocked = false
                        showSupervisionGate = true
                    }) {
                        Text("పెద్దల అన్‌లాక్")
                    }
                }
            } else if (activeSection == "audio") {
                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("జంతువులు", "మాటలు", "శరీరం", "తిండి", "శబ్దాలు", "అచ్చులు", "రంగులు").forEach { pack ->
                            FilterChip(
                                selected = selectedPack == pack,
                                onClick = { selectedPack = pack },
                                label = { Text(pack, fontWeight = FontWeight.Bold) }
                            )
                        }
                    }

                    val cards = TELUGU_CARDS.filter { it.pack == selectedPack }
                    LazyVerticalGrid(
                        columns = if (isTablet) GridCells.Fixed(4) else GridCells.Fixed(2),
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        items(cards, key = { it.id }) { card ->
                            val isBouncing = activeCardId == card.id
                            val scale by animateFloatAsState(
                                targetValue = if (isBouncing) 1.07f else 1f,
                                animationSpec = spring(dampingRatio = Spring.DampingRatioMediumBouncy),
                                label = "cardScale"
                            )
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(176.dp)
                                    .scale(scale)
                                    .clickable {
                                        activeCardId = card.id
                                        audioTrainer.playTapChime(chimesEnabled)
                                        audioTrainer.speakTeluguTrain(
                                            card.teluguLabel,
                                            card.spokenTelugu,
                                            card.phoneticLabel,
                                            card.spokenPhonetic,
                                            slowSpeech,
                                            childVoice
                                        )
                                        wordsHeard += 1
                                    },
                                shape = RoundedCornerShape(26.dp),
                                colors = CardDefaults.cardColors(containerColor = card.bgColor),
                                elevation = CardDefaults.cardElevation(defaultElevation = if (isBouncing) 6.dp else 2.dp)
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize().padding(14.dp),
                                    verticalArrangement = Arrangement.Center,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(
                                        text = card.emoji,
                                        fontSize = 52.sp,
                                        fontWeight = FontWeight.Black,
                                        color = Color(0xFFC2410C)
                                    )
                                    Spacer(Modifier.height(6.dp))
                                    Text(card.teluguLabel, fontSize = 19.sp, fontWeight = FontWeight.Black, color = Color(0xFF1C1917))
                                    if (showPhonetics) {
                                        Text(card.phoneticLabel, fontSize = 11.sp, color = Color(0xFF78716C), fontWeight = FontWeight.Bold)
                                    }
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Icon(Icons.Default.VolumeUp, contentDescription = null, modifier = Modifier.size(13.dp), tint = Color(0xFF78716C))
                                        Text("నొక్కండి", fontSize = 10.sp, color = Color(0xFF78716C))
                                    }
                                }
                            }
                        }
                    }
                }
            } else if (activeSection == "peek") {
                // Interactive Peek-a-Boo (దాగుడుమూతలు)
                var seed by remember { mutableIntStateOf(0) }
                val peekList = remember(seed) { TELUGU_CARDS.shuffled().take(4) }
                val opened = remember(seed) { mutableStateListOf(false, false, false, false) }
                val hiders = listOf("🌳", "☁️", "🎁", "🧺")

                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("దాగుడుమూతలు! ఎవరు దాక్కున్నారు?", fontSize = 17.sp, fontWeight = FontWeight.Black)
                        FilledTonalButton(onClick = { seed += 1 }) {
                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("మళ్ళీ దాచు")
                        }
                    }
                    LazyVerticalGrid(
                        columns = GridCells.Fixed(2),
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        items((0..3).toList()) { idx ->
                            val isOpen = opened[idx]
                            val card = peekList[idx]
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(200.dp)
                                    .clickable {
                                        if (!isOpen) {
                                            opened[idx] = true
                                            audioTrainer.playSuccessChime(chimesEnabled)
                                        } else {
                                            audioTrainer.playTapChime(chimesEnabled)
                                        }
                                        audioTrainer.speakTelugu("హాయ్! ${card.spokenTelugu}", "Peek a boo! ${card.spokenPhonetic}", slowSpeech)
                                        wordsHeard += 1
                                    },
                                shape = RoundedCornerShape(28.dp),
                                colors = CardDefaults.cardColors(containerColor = if (isOpen) card.bgColor else Color(0xFFFEF3C7))
                            ) {
                                Column(
                                    modifier = Modifier.fillMaxSize().padding(16.dp),
                                    verticalArrangement = Arrangement.Center,
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(if (isOpen) card.emoji else hiders[idx], fontSize = 62.sp)
                                    Spacer(Modifier.height(8.dp))
                                    Text(
                                        text = if (isOpen) card.teluguLabel else "ఎవరున్నారు? నొక్కు!",
                                        fontSize = 18.sp,
                                        fontWeight = FontWeight.Black
                                    )
                                }
                            }
                        }
                    }
                }
            } else {
                var counted by remember { mutableIntStateOf(0) }
                Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (counted == 10) "🌟 శభాష్! పది వరకు లెక్కించావు!" else "వరుసగా నొక్కండి ($counted / 10)",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )
                        FilledTonalButton(onClick = { counted = 0 }) {
                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("మళ్ళీ")
                        }
                    }

                    LazyVerticalGrid(
                        columns = if (isTablet) GridCells.Fixed(5) else GridCells.Fixed(2),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(TELUGU_NUMBERS, key = { it.num }) { item ->
                            val isDone = item.num <= counted
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(130.dp)
                                    .border(
                                        width = 2.dp,
                                        color = if (isDone) Color(0xFF10B981) else Color(0xFFFDE68A),
                                        shape = RoundedCornerShape(24.dp)
                                    )
                                    .clickable {
                                        if (item.num == counted + 1) {
                                            counted = item.num
                                            audioTrainer.playTapChime(chimesEnabled)
                                            audioTrainer.speakTelugu(item.telugu, item.phonetic, slowSpeech)
                                            if (item.num == 10) {
                                                audioTrainer.playSuccessChime(chimesEnabled)
                                                audioTrainer.speakTelugu("శభాష్! పది!", "Shabash! Padi!", slowSpeech)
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
                                    Text(if (isDone) "🌟" else "⭐", fontSize = 26.sp)
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.Bottom) {
                                        Text("${item.num}", fontSize = 24.sp, fontWeight = FontWeight.Black)
                                        Text(item.glyph, fontSize = 20.sp, fontWeight = FontWeight.Black, color = Color(0xFFEA580C))
                                    }
                                    Text(item.telugu, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showSupervisionGate) {
        var pinInput by remember { mutableStateOf("") }
        var pinError by remember { mutableStateOf(false) }

        AlertDialog(
            onDismissRequest = { showSupervisionGate = false },
            title = { Text(if (supervisionUnlocked) "పెద్దల పర్యవేక్షణ (Supervision)" else "Grown-Up PIN") },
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
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Today: $wordsHeard Telugu words • $gamesWon games • ${secondsPlayed / 60}m", fontWeight = FontWeight.Bold)
                        Text(
                            text = if (audioTrainer.hasNativeTeluguVoice) "Native Telugu TTS (te-IN) active ✓" else "Phonetic Telugu fallback active",
                            fontSize = 12.sp,
                            color = Color(0xFF78716C)
                        )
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
                            Text("Child-like cheerful voice")
                            Switch(checked = childVoice, onCheckedChange = {
                                childVoice = it
                                prefs.edit().putBoolean("child_voice", it).apply()
                            })
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Slow toddler voice")
                            Switch(checked = slowSpeech, onCheckedChange = {
                                slowSpeech = it
                                prefs.edit().putBoolean("slow_speech", it).apply()
                            })
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                            Text("Show phonetic hints")
                            Switch(checked = showPhonetics, onCheckedChange = {
                                showPhonetics = it
                                prefs.edit().putBoolean("phonetics", it).apply()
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
