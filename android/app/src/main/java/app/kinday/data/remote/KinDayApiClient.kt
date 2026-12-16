package app.kinday.data.remote

import app.kinday.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

data class PairedChildSession(
    val deviceToken: String,
    val childId: String,
    val nickname: String,
    val avatarPreset: String,
    val ageBand: String,
    val timezone: String
)

data class RemoteKidRoutine(
    val id: String,
    val title: String,
    val iconPreset: String,
    val timeOfDay: String,
    val starValue: Int,
    val needsApproval: Boolean,
    val status: String
)

data class RemoteKidsToday(
    val todayDate: String,
    val starBalance: Int,
    val childNickname: String,
    val childAvatar: String,
    val rewardGoalTitle: String?,
    val rewardGoalCost: Int?,
    val routines: List<RemoteKidRoutine>
)

class ApiHttpException(val statusCode: Int, message: String) : Exception(message)

object KinDayApiClient {
    private val baseUrl = BuildConfig.API_BASE_URL

    private fun requestJson(
        path: String,
        method: String = "GET",
        body: JSONObject? = null,
        bearerToken: String? = null,
        deviceToken: String? = null
    ): JSONObject {
        val url = URL("$baseUrl$path")
        val conn = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15_000
            readTimeout = 20_000
            setRequestProperty("Accept", "application/json")
            if (body != null) {
                setRequestProperty("Content-Type", "application/json")
                doOutput = true
            }
            if (!bearerToken.isNullOrBlank()) {
                setRequestProperty("Authorization", "Bearer $bearerToken")
            }
            if (!deviceToken.isNullOrBlank()) {
                setRequestProperty("X-Device-Token", deviceToken)
            }
        }

        try {
            if (body != null) {
                OutputStreamWriter(conn.outputStream, Charsets.UTF_8).use { writer ->
                    writer.write(body.toString())
                    writer.flush()
                }
            }

            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.use {
                BufferedReader(InputStreamReader(it, Charsets.UTF_8)).readText()
            } ?: "{}"

            val parsed = runCatching { JSONObject(text) }.getOrElse { JSONObject() }
            if (code !in 200..299) {
                val detail = parsed.optString("detail").ifBlank { "HTTP $code" }
                throw ApiHttpException(code, detail)
            }
            return parsed
        } finally {
            conn.disconnect()
        }
    }

    suspend fun redeemPairingCode(code: String, deviceName: String): PairedChildSession =
        withContext(Dispatchers.IO) {
            val payload = JSONObject()
                .put("pairing_code", code.trim().uppercase())
                .put("device_name", deviceName)
            val res = requestJson("/pairing/redeem", method = "POST", body = payload)
            PairedChildSession(
                deviceToken = res.getString("device_token"),
                childId = res.getString("child_id"),
                nickname = res.getString("child_nickname"),
                avatarPreset = res.getString("child_avatar_preset"),
                ageBand = res.optString("child_age_band", "kid_4_to_6"),
                timezone = res.optString("family_timezone", "UTC")
            )
        }

    suspend fun fetchKidsToday(childId: String, deviceToken: String): RemoteKidsToday =
        withContext(Dispatchers.IO) {
            val res = requestJson("/kids/$childId/today", method = "GET", deviceToken = deviceToken)
            val childObj = res.getJSONObject("child")
            val routinesArr = res.getJSONArray("routines")
            val routines = buildList {
                for (i in 0 until routinesArr.length()) {
                    val item = routinesArr.getJSONObject(i)
                    add(
                        RemoteKidRoutine(
                            id = item.getString("id"),
                            title = item.getString("title"),
                            iconPreset = item.optString("icon_preset", "sparkles"),
                            timeOfDay = item.optString("time_of_day", "anytime"),
                            starValue = item.optInt("star_value", 1),
                            needsApproval = item.optBoolean("needs_approval", true),
                            status = item.optString("status", "to_do")
                        )
                    )
                }
            }

            val rewardsArr = res.optJSONArray("rewards")
            val firstReward = if (rewardsArr != null && rewardsArr.length() > 0) {
                rewardsArr.getJSONObject(0)
            } else null

            RemoteKidsToday(
                todayDate = res.getString("today_date"),
                starBalance = res.optInt("star_balance", 0),
                childNickname = childObj.getString("nickname"),
                childAvatar = childObj.optString("avatar_preset", "🦁"),
                rewardGoalTitle = firstReward?.optString("title"),
                rewardGoalCost = firstReward?.optInt("star_cost"),
                routines = routines
            )
        }

    suspend fun completeKidRoutine(
        childId: String,
        routineId: String,
        completionDate: String,
        idempotencyKey: String,
        deviceToken: String?,
        bearerToken: String? = null
    ): Int = withContext(Dispatchers.IO) {
        val payload = JSONObject()
            .put("routine_id", routineId)
            .put("completion_date", completionDate)
            .put("client_idempotency_key", idempotencyKey)
        val res = requestJson(
            "/kids/$childId/complete",
            method = "POST",
            body = payload,
            bearerToken = bearerToken,
            deviceToken = deviceToken
        )
        res.optInt("star_balance", 0)
    }

    suspend fun verifyParentPin(bearerToken: String, pin: String): Boolean =
        withContext(Dispatchers.IO) {
            val payload = JSONObject().put("pin", pin)
            val res = requestJson("/pairing/verify-pin", method = "POST", body = payload, bearerToken = bearerToken)
            res.optBoolean("valid", false)
        }

    suspend fun fetchCalendarEvents(bearerToken: String): List<RemoteCalendarEvent> =
        withContext(Dispatchers.IO) {
            val res = requestJson("/calendar/events", method = "GET", bearerToken = bearerToken)
            val arr = res.optJSONArray("events") ?: return@withContext emptyList()
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    add(
                        RemoteCalendarEvent(
                            id = obj.getString("id"),
                            title = obj.getString("title"),
                            startTime = obj.getString("start_time"),
                            kind = obj.optString("kind", "school"),
                            source = obj.optString("source", "manual")
                        )
                    )
                }
            }
        }
}

data class RemoteCalendarEvent(
    val id: String,
    val title: String,
    val startTime: String,
    val kind: String,
    val source: String
)
