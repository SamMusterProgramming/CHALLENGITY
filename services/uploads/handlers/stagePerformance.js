
import { joinStageOrQueue } from "../../../apiCalls/stages";

import {
  getUploadImageUrl,
  getUploadVideoUrl,
} from "../../../uploadFileToBlackBlaze";

import { startNativeUpload } from "../uploadNative";

import {
  getUploadJob,
  updateUploadJob,
  deleteUploadFile,
} from "../uploadStorage";

import {
  UPLOAD_STATUS,
  UPLOAD_TYPE,
} from "../uploadTypes";

const isConnectionAbortError = (error) => {
  const message = error?.message?.toLowerCase() || "";

  return (
    message.includes("software caused connection abort") ||
    message.includes("connection aborted") ||
    message.includes("network request failed") ||
    message.includes("network connection lost") ||
    message.includes("connection reset") ||
    message.includes("connection closed")
  );
};

export const processStagePerformanceUpload = async (jobId) => {
  let job = await getUploadJob(jobId);

  if (!job) {
    throw new Error(`Upload job ${jobId} not found`);
  }

  if (job.type !== UPLOAD_TYPE.STAGE_PERFORMANCE) {
    throw new Error(`Unsupported upload type: ${job.type}`);
  }

  try {
    let payload = job.payload || {};

    const {
      stageId,
      channel,
      ownerId,
      ownerEmail,
    } = payload;

    // VIDEO
    let videoUploadResult = payload.videoUploadResult || null;

    if (!videoUploadResult) {
      if (!payload.videoUri) {
        throw new Error("Video file is no longer available.");
      }

      await updateUploadJob(jobId, {
        status: UPLOAD_STATUS.UPLOADING_VIDEO,
        // attempts: (job.attempts || 0) + 1,
        error: null,
      });

      const videoUploadData = await getUploadVideoUrl(
        ownerId,
        ownerEmail,
        "talent"
      );

      videoUploadResult = await startNativeUpload({
        nativeJobId: `${jobId}_video`,
        uploadUrl: videoUploadData.uploadUrl,
        authorizationToken: videoUploadData.authorizationToken,
        fileUri: payload.videoUri,
        fileName: videoUploadData.fileName,
        contentType: "video/mp4",
      });

      payload = {
        ...payload,
        videoUploadResult,
        video: {
          fileId: videoUploadResult.fileId,
          fileName: videoUploadResult.fileName,
        },
      };

      await updateUploadJob(jobId, {
        payload,
        status: UPLOAD_STATUS.UPLOADING_THUMBNAIL,
        error: null,
      });

      const deleted = await deleteUploadFile(payload.videoUri);

      if (deleted) {
        payload = {
          ...payload,
          videoUri: null,
        };

        await updateUploadJob(jobId, { payload });
      }
    }

    // Reload persisted state
    job = await getUploadJob(jobId);

    if (!job) {
      throw new Error(`Upload job ${jobId} no longer exists`);
    }

    payload = job.payload || {};

    // THUMBNAIL
    let thumbnailUploadResult = payload.thumbnailUploadResult || null;

    if (!thumbnailUploadResult) {
      if (!payload.thumbnailUri) {
        throw new Error("Thumbnail file is no longer available.");
      }

      await updateUploadJob(jobId, {
        status: UPLOAD_STATUS.UPLOADING_THUMBNAIL,
        error: null,
      });

      const thumbnailUploadData = await getUploadImageUrl(
        ownerId,
        ownerEmail,
        "thumbnail"
      );

      thumbnailUploadResult = await startNativeUpload({
        nativeJobId: `${jobId}_thumbnail`,
        uploadUrl: thumbnailUploadData.uploadUrl,
        authorizationToken: thumbnailUploadData.authorizationToken,
        fileUri: payload.thumbnailUri,
        fileName: thumbnailUploadData.fileName,
        contentType: "image/jpeg",
      });

      payload = {
        ...payload,
        thumbnailUploadResult,
        thumbnail: {
          fileId: thumbnailUploadResult.fileId,
          fileName: thumbnailUploadResult.fileName,
        },
      };

      await updateUploadJob(jobId, {
        payload,
        status: UPLOAD_STATUS.ADDING_PERFORMANCE,
        error: null,
      });

      const deleted = await deleteUploadFile(payload.thumbnailUri);

      if (deleted) {
        payload = {
          ...payload,
          thumbnailUri: null,
        };

        await updateUploadJob(jobId, { payload });
      }
    }

    // Reload final persisted state
    job = await getUploadJob(jobId);

    if (!job) {
      throw new Error(`Upload job ${jobId} no longer exists`);
    }

    payload = job.payload || {};

    videoUploadResult = payload.videoUploadResult;
    thumbnailUploadResult = payload.thumbnailUploadResult;

    if (!videoUploadResult || !thumbnailUploadResult) {
      throw new Error("Video or thumbnail upload result is missing");
    }

    // Avoid creating the same performance twice.
    if (job.result) {
      return job.result;
    }

    await updateUploadJob(jobId, {
      status: UPLOAD_STATUS.ADDING_PERFORMANCE,
      error: null,
    });

    // Flat API body
    const body = {
      user_id: payload.user_id,
      name: payload.name,
      email: payload.email,
      city: payload.city,
      country: payload.country,
      stage_id: stageId,
      channel,
      videoFileName: videoUploadResult.fileName,
      videoFileId: videoUploadResult.fileId,
      thumbnailFileName: thumbnailUploadResult.fileName,
      thumbnailFileId: thumbnailUploadResult.fileId,
    };

    // Backend returns the stage object directly.
    const updatedStage = await joinStageOrQueue(stageId, body);

    if (!updatedStage || !updatedStage._id) {
      throw new Error(
        "Stage submission succeeded without returning a valid stage object."
      );
    }

    // Persist the complete updated stage.
    await updateUploadJob(jobId, {
      status: UPLOAD_STATUS.COMPLETED,
      result: updatedStage,
      error: null,
    });

    return updatedStage;

  } catch (error) {
    console.error(
      `Stage performance upload ${jobId} failed:`,
      error
    );

    if (isConnectionAbortError(error)) {
      await updateUploadJob(jobId, {
        status: UPLOAD_STATUS.PENDING,
        error: error?.message || "Connection interrupted",
      });

      throw error;
    }

    await updateUploadJob(jobId, {
      status: UPLOAD_STATUS.FAILED,
      error: error?.message || "Upload failed",
    });

    throw error;
  }
};
