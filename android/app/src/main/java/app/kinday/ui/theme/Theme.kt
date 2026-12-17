package app.kinday.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val KinDayLightColors = lightColorScheme(
    primary = Color(0xFFEA580C),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFEF3C7),
    onPrimaryContainer = Color(0xFF78350F),
    secondary = Color(0xFF0284C7),
    background = Color(0xFFFFFBF2),
    surface = Color.White,
    onBackground = Color(0xFF1C1917),
    onSurface = Color(0xFF1C1917)
)

@Composable
fun KinDayTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = KinDayLightColors,
        content = content
    )
}
