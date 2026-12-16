package app.kinday.data.sync

import android.content.Context
import androidx.work.*
import app.kinday.data.local.KinDayDatabase
import app.kinday.data.remote.ApiHttpException
import app.kinday.data.remote.KinDayApiClient
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit

class RoutineSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val database = KinDayDatabase.getDatabase(applicationContext)
        val routineDao = database.routineDao()

        val unsyncedList = routineDao.getUnsyncedCompletions()
        if (unsyncedList.isEmpty()) {
            return@withContext Result.success()
        }

        val prefs = applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val deviceToken = prefs.getString(KEY_DEVICE_TOKEN, null)
        val bearerToken = prefs.getString(KEY_BEARER_TOKEN, null)

        if (deviceToken.isNullOrBlank() && bearerToken.isNullOrBlank()) {
            return@withContext Result.failure()
        }

        try {
            for (item in unsyncedList) {
                KinDayApiClient.completeKidRoutine(
                    childId = item.childId,
                    routineId = item.routineId,
                    completionDate = item.completionDate,
                    idempotencyKey = item.idempotencyKey,
                    deviceToken = deviceToken,
                    bearerToken = bearerToken
                )
                routineDao.markSynced(item.idempotencyKey)
            }
            Result.success()
        } catch (e: ApiHttpException) {
            if (e.statusCode == 401) {
                // Pairing was revoked by parent: clear device token
                prefs.edit().remove(KEY_DEVICE_TOKEN).remove(KEY_CHILD_ID).apply()
                Result.failure()
            } else if (runAttemptCount < 5) {
                Result.retry()
            } else {
                Result.failure()
            }
        } catch (e: Exception) {
            if (runAttemptCount < 5) {
                Result.retry()
            } else {
                Result.failure()
            }
        }
    }

    companion object {
        const val PREFS_NAME = "kinday_prefs"
        const val KEY_DEVICE_TOKEN = "device_token"
        const val KEY_CHILD_ID = "child_id"
        const val KEY_BEARER_TOKEN = "parent_bearer_token"

        fun enqueueSync(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val syncRequest = OneTimeWorkRequestBuilder<RoutineSyncWorker>()
                .setConstraints(constraints)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 15, TimeUnit.SECONDS)
                .build()

            WorkManager.getInstance(context).enqueueUniqueWork(
                "RoutineSyncWork",
                ExistingWorkPolicy.APPEND_OR_REPLACE,
                syncRequest
            )
        }
    }
}
